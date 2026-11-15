-- =====================================================================
-- AuraPet — 57: Pedir hora eligiendo entre horas libres (etapa 4)
--
-- Hasta ahora el dueño escribía el día y la hora a mano. Desde la 53 los
-- veterinarios tienen horario de atención, así que ya se puede saber qué
-- horas tienen libres. Aquí:
--   · horas_disponibles(): las horas libres de un veterinario (o de todos los
--     de un centro, si se pide "sin preferencia") en los próximos días. Quita
--     las pasadas, las que chocan con otra cita o con un bloqueo y las que
--     caen fuera del horario o en la colación del centro.
--     Si ningún veterinario de ese lugar configuró su horario, responde
--     con_horario = false y el dueño sigue escribiendo la hora a mano.
--   · solicitar_cita(): si el veterinario tiene horario en ese lugar, la hora
--     debe caer dentro de él y no puede chocar con otra cita suya (antes solo
--     se revisaba la hora exacta). La cita sigue quedando "pendiente".
--   · profesionales_para_cita(): suma urgencias_24_7 (sello) y tiene_horario.
--     Los centros ya exponen urgencias_24_7, tiene_uci y estado_uci_centros
--     (migración 54) a quien puede verlos.
-- =====================================================================


-- ---------- Duración de las citas de un veterinario en un lugar ----------
-- La de su horario en ese lugar; si no tiene, 30 minutos.
create function public.duracion_cita_veterinario(p_veterinario_id bigint, p_centro_id bigint)
returns interval
language sql stable
security definer set search_path = ''
as $$
  select make_interval(mins => coalesce(
    (select min(duracion_cita_min) from public.horarios_veterinario
     where veterinario_id = p_veterinario_id and centro_id is not distinct from p_centro_id),
    30));
$$;

revoke execute on function public.duracion_cita_veterinario from public, anon, authenticated;


-- ---------- ¿El veterinario ya tiene una cita activa que choca con esa hora? ----------
-- Una cita ocupa [fecha_hora, fecha_hora + duración). p_excluir: la cita que se mueve.
create function public.choca_con_otra_cita(
  p_veterinario_id bigint,
  p_inicio         timestamptz,
  p_duracion       interval,
  p_excluir        bigint default null
)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.citas c
    where c.veterinario_id = p_veterinario_id
      and c.estado in ('pendiente', 'confirmada', 'en_curso')
      and c.id is distinct from p_excluir
      and c.fecha_hora < p_inicio + p_duracion
      and c.fecha_hora + p_duracion > p_inicio
  );
$$;

revoke execute on function public.choca_con_otra_cita from public, anon, authenticated;


-- ---------- Horas libres para pedir hora ----------
-- p_centro_id null = atención independiente (p_veterinario_id obligatorio).
-- p_veterinario_id null = cualquier veterinario del centro ("sin preferencia").
-- Devuelve: { con_horario: boolean, horas: ["2026-11-16T12:00:00+00:00", ...] }
create function public.horas_disponibles(
  p_centro_id      bigint,
  p_veterinario_id bigint default null,
  p_dias           integer default 14
)
returns jsonb
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_hoy   date := (now() at time zone 'America/Santiago')::date;
  v_dias  integer := least(greatest(coalesce(p_dias, 14), 1), 31);
  v_vets  bigint[];
  v_horas jsonb;
begin
  if p_centro_id is null and p_veterinario_id is null then
    raise exception 'Elige el veterinario independiente que te atenderá';
  end if;

  if p_centro_id is not null and not exists (
    select 1 from public.centros
    where id = p_centro_id and estado_verificacion = 'aprobado' and desactivado_en is null
      and es_prueba = public.es_cuenta_de_prueba()
  ) then
    raise exception 'El centro no está disponible';
  end if;

  -- Veterinarios que atienden en ese lugar, aprobados y del mismo "mundo" que la cuenta
  select coalesce(array_agg(v.id), '{}') into v_vets
  from public.veterinarios v
  join public.perfiles p on p.id = v.perfil_id
  where v.estado_verificacion = 'aprobado'
    and p.desactivado_en is null
    and p.es_prueba = public.es_cuenta_de_prueba()
    and (p_veterinario_id is null or v.id = p_veterinario_id)
    and case when p_centro_id is null
          then public.es_veterinario_independiente(v.id)
          else exists (select 1 from public.veterinario_centros vc
                       where vc.veterinario_id = v.id and vc.centro_id = p_centro_id)
        end;

  if p_veterinario_id is not null and cardinality(v_vets) = 0 then
    raise exception 'Ese veterinario no está disponible en este lugar';
  end if;

  -- Sin horario configurado en ese lugar: el dueño escribe la hora a mano
  if not exists (
    select 1 from public.horarios_veterinario h
    where h.veterinario_id = any (v_vets) and h.centro_id is not distinct from p_centro_id
  ) then
    return jsonb_build_object('con_horario', false, 'horas', '[]'::jsonb);
  end if;

  with dias as (
    select v_hoy + i as fecha from generate_series(0, v_dias - 1) as i
  ),
  turnos as (
    select h.veterinario_id,
           make_interval(mins => h.duracion_cita_min) as duracion,
           (s.local at time zone 'America/Santiago') as inicio,
           s.local::time as hora_local,
           extract(isodow from d.fecha)::smallint as dia
    from public.horarios_veterinario h
    join dias d on extract(isodow from d.fecha) = h.dia_semana
    cross join lateral generate_series(
      d.fecha + h.desde,
      d.fecha + h.hasta - make_interval(mins => h.duracion_cita_min),
      make_interval(mins => h.duracion_cita_min)
    ) as s(local)
    where h.veterinario_id = any (v_vets)
      and h.centro_id is not distinct from p_centro_id
  ),
  libres as (
    select distinct t.inicio
    from turnos t
    where t.inicio > now()
      and not public.choca_con_otra_cita(t.veterinario_id, t.inicio, t.duracion)
      and not exists (
        select 1 from public.bloqueos_veterinario b
        where b.veterinario_id = t.veterinario_id
          and b.desde < t.inicio + t.duracion and b.hasta > t.inicio
      )
      -- Dentro del horario del centro (si lo registró) y fuera de su colación
      and (p_centro_id is null
           or not exists (select 1 from public.horarios_centro where centro_id = p_centro_id)
           or exists (
             select 1 from public.horarios_centro hc
             where hc.centro_id = p_centro_id and hc.dia_semana = t.dia
               and t.hora_local >= hc.abre and t.hora_local < hc.cierra
               and not (hc.inicio_colacion is not null
                        and t.hora_local >= hc.inicio_colacion and t.hora_local < hc.fin_colacion)
           ))
  )
  select coalesce(jsonb_agg(to_jsonb(inicio) order by inicio), '[]'::jsonb) into v_horas
  from (select inicio from libres order by inicio limit 300) as primeras;

  return jsonb_build_object('con_horario', true, 'horas', v_horas);
end;
$$;

revoke execute on function public.horas_disponibles from public, anon;
grant  execute on function public.horas_disponibles to authenticated;


-- ---------- solicitar_cita (migración 35): respeta el horario del veterinario ----------
-- Misma firma y mismas reglas de antes, más:
--   · si el veterinario tiene horario en ese lugar, la hora debe caer dentro de él;
--   · no puede chocar con otra cita activa suya (según la duración de sus citas).
create or replace function public.solicitar_cita(
  p_mascota_id      bigint,
  p_centro_id       bigint,
  p_fecha_hora      timestamptz,
  p_motivo          text,
  p_sintomas        text[] default '{}',
  p_veterinario_id  bigint default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local   timestamp := p_fecha_hora at time zone 'America/Santiago'; -- hora de Chile
  v_dia     smallint  := extract(isodow from v_local);                  -- 1 = lunes ... 7 = domingo
  v_hora    time      := v_local::time;
  v_cita_id bigint;
begin
  if not public.es_mi_mascota(p_mascota_id) then
    raise exception 'La mascota no es tuya';
  end if;

  if coalesce(trim(p_motivo), '') = '' then
    raise exception 'Cuéntanos el motivo de la consulta';
  end if;

  if p_fecha_hora <= now() then
    raise exception 'Elige una fecha y hora futura';
  end if;

  if p_centro_id is null then
    -- Atención independiente: el veterinario es obligatorio, aprobado, sin
    -- centro y del mismo "mundo" (real / prueba) que la cuenta
    if p_veterinario_id is null then
      raise exception 'Elige el veterinario independiente que te atenderá';
    end if;
    if not exists (select 1 from public.veterinarios_independientes() vi where vi.id = p_veterinario_id) then
      raise exception 'Ese veterinario no está disponible para atención independiente';
    end if;
  else
    -- El centro debe estar aprobado y ser del mismo "mundo" que la cuenta
    if not exists (
      select 1 from public.centros
      where id = p_centro_id and estado_verificacion = 'aprobado'
        and es_prueba = public.es_cuenta_de_prueba()
    ) then
      raise exception 'El centro no está disponible';
    end if;

    -- Horario y colación del centro (migración 52)
    perform public.revisar_horario_centro(p_centro_id, p_fecha_hora);

    if p_veterinario_id is not null and not exists (
      select 1 from public.veterinario_centros vc
      join public.veterinarios v on v.id = vc.veterinario_id
      where vc.centro_id = p_centro_id and vc.veterinario_id = p_veterinario_id
        and v.estado_verificacion = 'aprobado'
    ) then
      raise exception 'Ese veterinario no atiende en este centro';
    end if;
  end if;

  if p_veterinario_id is not null then
    -- Con horario en ese lugar, la hora tiene que caer dentro de él
    if exists (
      select 1 from public.horarios_veterinario
      where veterinario_id = p_veterinario_id and centro_id is not distinct from p_centro_id
    ) and not exists (
      select 1 from public.horarios_veterinario
      where veterinario_id = p_veterinario_id and centro_id is not distinct from p_centro_id
        and dia_semana = v_dia and v_hora >= desde and v_hora < hasta
    ) then
      raise exception 'Esa hora está fuera del horario de atención del veterinario. Elige una de las horas libres.';
    end if;

    if public.choca_con_otra_cita(p_veterinario_id, p_fecha_hora,
                                  public.duracion_cita_veterinario(p_veterinario_id, p_centro_id)) then
      raise exception 'Esa hora ya no está libre. Elige otra de las horas disponibles.';
    end if;
  end if;

  begin
    insert into public.citas (mascota_id, centro_id, veterinario_id, fecha_hora, motivo, sintomas_reportados)
    values (p_mascota_id, p_centro_id, p_veterinario_id, p_fecha_hora, trim(p_motivo),
            coalesce(p_sintomas, '{}'))
    returning id into v_cita_id;
  exception when unique_violation then
    -- índice citas_sin_choque_horario: el veterinario ya tiene una cita a esa hora
    raise exception 'Esa hora ya no está libre. Elige otra de las horas disponibles.';
  end;

  return v_cita_id;
end;
$$;


-- ---------- Profesionales para pedir hora: sello 24/7 y si tiene horario ----------
-- Cambia lo que devuelve: se borra y se vuelve a crear (igual que la 49).
drop function public.profesionales_para_cita();

create function public.profesionales_para_cita()
returns table (
  veterinario_id   bigint,
  nombre           text,
  centro_id        bigint,
  especialidad_ids bigint[],
  especialidades   text,
  avatar_url       text,
  urgencias_24_7   boolean,
  tiene_horario    boolean
)
language sql stable security definer set search_path = ''
as $$
  with vets as (
    select v.id, p.nombre, p.avatar_url, v.urgencias_24_7,
           coalesce((select array_agg(ve.especialidad_id) from public.veterinario_especialidades ve
                     where ve.veterinario_id = v.id), '{}') as ids
    from public.veterinarios v
    join public.perfiles p on p.id = v.perfil_id
    where v.estado_verificacion = 'aprobado'
      and p.desactivado_en is null
      and p.es_prueba = public.es_cuenta_de_prueba()
  )
  select x.id, x.nombre, vc.centro_id, x.ids, public.especialidad_de_veterinario(x.id), x.avatar_url,
         x.urgencias_24_7,
         exists (select 1 from public.horarios_veterinario h where h.veterinario_id = x.id and h.centro_id = vc.centro_id)
  from vets x
  join public.veterinario_centros vc on vc.veterinario_id = x.id
  join public.centros c on c.id = vc.centro_id
  where c.estado_verificacion = 'aprobado' and c.desactivado_en is null
    and c.es_prueba = public.es_cuenta_de_prueba()
  union all
  select x.id, x.nombre, null, x.ids, public.especialidad_de_veterinario(x.id), x.avatar_url,
         x.urgencias_24_7,
         exists (select 1 from public.horarios_veterinario h where h.veterinario_id = x.id and h.centro_id is null)
  from vets x
  where not exists (select 1 from public.veterinario_centros vc where vc.veterinario_id = x.id)
  order by 2;
$$;

revoke execute on function public.profesionales_para_cita from public;
grant  execute on function public.profesionales_para_cita to anon, authenticated;
