-- =====================================================================
-- AuraPet — 58: Calificar al veterinario con un código QR
--
-- Al terminar una atención, el veterinario muestra un QR en su pantalla. El
-- dueño lo escanea, entra con su cuenta y califica la atención (1 a 5
-- estrellas y un comentario opcional). Decisiones del usuario (15-11):
--   · Califica solo el dueño de la mascota atendida, con su cuenta (una
--     calificación por cita: así no hay calificaciones falsas).
--   · El QR se genera al terminar la atención y vence a los 30 minutos (el
--     veterinario puede generar uno nuevo si venció).
--   · Público: solo el promedio y la cantidad (se ven al pedir hora). Los
--     comentarios los ve solo el veterinario calificado (y el superadmin).
--
--   · calificaciones: una por cita, escrita solo con calificar_atencion().
--   · codigos_calificacion: el código del QR de cada cita (uno vigente por cita).
--   · generar_qr_calificacion(cita): el veterinario de la cita, ya completada
--     y de los últimos 7 días, sin calificar todavía.
--   · datos_calificacion(código) y calificar_atencion(código, ...): para la
--     página /calificar/<código>; revisan que la mascota sea de quien entra.
--   · mis_calificaciones(): promedio, cantidad y los últimos comentarios (vet).
--   · profesionales_para_cita() suma calificacion_promedio y calificaciones.
-- =====================================================================


-- ---------- Calificaciones ----------
create table calificaciones (
  id              bigint generated always as identity primary key,
  cita_id         bigint not null unique references citas (id) on delete cascade,
  veterinario_id  bigint not null references veterinarios (id) on delete cascade,
  dueno_id        uuid references perfiles (id) on delete set null,
  estrellas       smallint not null check (estrellas between 1 and 5),
  comentario      text check (comentario is null or length(comentario) <= 500),
  creada_en       timestamptz not null default now()
);

create index calificaciones_por_veterinario on calificaciones (veterinario_id);

alter table calificaciones enable row level security;

create policy "calificaciones: las ve el veterinario, quien calificó y el superadmin"
  on calificaciones for select to authenticated
  using (veterinario_id = public.mi_veterinario_id() or dueno_id = auth.uid() or public.es_superadmin());
-- Se escriben solo con calificar_atencion().


-- ---------- Códigos de los QR ----------
create table codigos_calificacion (
  token      uuid primary key default gen_random_uuid(),
  cita_id    bigint not null unique references citas (id) on delete cascade,
  vence_en   timestamptz not null,
  creado_en  timestamptz not null default now()
);

alter table codigos_calificacion enable row level security;
-- Sin políticas: nadie los lee directo, solo las funciones de abajo.


-- ---------- Ayudante: el texto del QR → su fila (o error claro) ----------
create function public.codigo_calificacion(p_token text)
returns public.codigos_calificacion
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_token  uuid;
  v_codigo public.codigos_calificacion%rowtype;
begin
  begin
    v_token := p_token::uuid;
  exception when others then
    raise exception 'Este código para calificar no existe.';
  end;

  select * into v_codigo from public.codigos_calificacion where token = v_token;
  if not found then
    raise exception 'Este código para calificar no existe.';
  end if;
  return v_codigo;
end;
$$;

revoke execute on function public.codigo_calificacion from public, anon, authenticated;


-- ---------- Generar el QR (veterinario) ----------
-- Devuelve: { token, vence_en }
create function public.generar_qr_calificacion(p_cita_id bigint)
returns jsonb
language plpgsql
security definer set search_path = ''
as $$
declare
  v_cita   public.citas%rowtype;
  v_codigo public.codigos_calificacion%rowtype;
begin
  select * into v_cita from public.citas
  where id = p_cita_id and veterinario_id = public.mi_veterinario_id();
  if not found then
    raise exception 'Esta cita no es tuya';
  end if;
  if v_cita.estado <> 'completada' then
    raise exception 'Primero termina la atención para mostrar el QR';
  end if;
  if v_cita.fecha_hora < now() - interval '7 days' then
    raise exception 'Esta atención es de hace más de 7 días';
  end if;
  if exists (select 1 from public.calificaciones where cita_id = p_cita_id) then
    raise exception 'Esta atención ya fue calificada';
  end if;

  -- Un código vigente por cita: si ya había uno, se cambia por otro nuevo
  insert into public.codigos_calificacion (cita_id, vence_en)
  values (p_cita_id, now() + interval '30 minutes')
  on conflict (cita_id) do update
    set token = gen_random_uuid(), vence_en = now() + interval '30 minutes', creado_en = now()
  returning * into v_codigo;

  return jsonb_build_object('token', v_codigo.token, 'vence_en', v_codigo.vence_en);
end;
$$;

revoke execute on function public.generar_qr_calificacion from public, anon;
grant  execute on function public.generar_qr_calificacion to authenticated;


-- ---------- Datos para la página de calificar (dueño) ----------
-- Devuelve: { estado: 'pendiente' | 'vencido' | 'calificada', veterinario,
--             avatar_url, mascota, fecha_hora, centro, vence_en }
create function public.datos_calificacion(p_token text)
returns jsonb
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_codigo public.codigos_calificacion%rowtype := public.codigo_calificacion(p_token);
  v_datos  jsonb;
begin
  if not exists (
    select 1 from public.citas c join public.mascotas m on m.id = c.mascota_id
    where c.id = v_codigo.cita_id and m.dueno_id = auth.uid()
  ) then
    raise exception 'Esta atención es de otra cuenta. Entra con la cuenta que pidió la hora.';
  end if;

  select jsonb_build_object(
           'estado', case when exists (select 1 from public.calificaciones k where k.cita_id = c.id) then 'calificada'
                          when v_codigo.vence_en < now() then 'vencido'
                          else 'pendiente' end,
           'veterinario', p.nombre,
           'avatar_url', p.avatar_url,
           'mascota', m.nombre,
           'fecha_hora', c.fecha_hora,
           'centro', ce.nombre,
           'vence_en', v_codigo.vence_en)
    into v_datos
  from public.citas c
  join public.mascotas m on m.id = c.mascota_id
  join public.veterinarios v on v.id = c.veterinario_id
  join public.perfiles p on p.id = v.perfil_id
  left join public.centros ce on ce.id = c.centro_id
  where c.id = v_codigo.cita_id;

  return v_datos;
end;
$$;

revoke execute on function public.datos_calificacion from public, anon;
grant  execute on function public.datos_calificacion to authenticated;


-- ---------- Calificar (dueño) ----------
create function public.calificar_atencion(p_token text, p_estrellas smallint, p_comentario text default null)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_codigo public.codigos_calificacion%rowtype := public.codigo_calificacion(p_token);
  v_cita   public.citas%rowtype;
begin
  select c.* into v_cita
  from public.citas c join public.mascotas m on m.id = c.mascota_id
  where c.id = v_codigo.cita_id and m.dueno_id = auth.uid();
  if not found then
    raise exception 'Esta atención es de otra cuenta. Entra con la cuenta que pidió la hora.';
  end if;
  if exists (select 1 from public.calificaciones where cita_id = v_cita.id) then
    raise exception 'Esta atención ya fue calificada. ¡Gracias!';
  end if;
  if v_codigo.vence_en < now() then
    raise exception 'Este QR venció. Pide al veterinario que te muestre uno nuevo.';
  end if;
  if p_estrellas is null or p_estrellas not between 1 and 5 then
    raise exception 'Elige de 1 a 5 estrellas';
  end if;

  insert into public.calificaciones (cita_id, veterinario_id, dueno_id, estrellas, comentario)
  values (v_cita.id, v_cita.veterinario_id, auth.uid(), p_estrellas,
          nullif(left(trim(coalesce(p_comentario, '')), 500), ''));
end;
$$;

revoke execute on function public.calificar_atencion from public, anon;
grant  execute on function public.calificar_atencion to authenticated;


-- ---------- Mis calificaciones (veterinario) ----------
-- Devuelve: { promedio, cantidad, ultimas: [{ estrellas, comentario, mascota, creada_en }] }
create function public.mis_calificaciones()
returns jsonb
language sql stable
security definer set search_path = ''
as $$
  select jsonb_build_object(
    'promedio', (select round(avg(estrellas), 1) from public.calificaciones where veterinario_id = public.mi_veterinario_id()),
    'cantidad', (select count(*) from public.calificaciones where veterinario_id = public.mi_veterinario_id()),
    'ultimas', coalesce((
      select jsonb_agg(jsonb_build_object('estrellas', x.estrellas, 'comentario', x.comentario,
                                          'mascota', x.mascota, 'creada_en', x.creada_en) order by x.creada_en desc)
      from (
        select k.estrellas, k.comentario, m.nombre as mascota, k.creada_en
        from public.calificaciones k
        join public.citas c on c.id = k.cita_id
        join public.mascotas m on m.id = c.mascota_id
        where k.veterinario_id = public.mi_veterinario_id()
        order by k.creada_en desc
        limit 10
      ) x), '[]'::jsonb)
  );
$$;

revoke execute on function public.mis_calificaciones from public, anon;
grant  execute on function public.mis_calificaciones to authenticated;


-- ---------- Profesionales para pedir hora: con su calificación ----------
-- Cambia lo que devuelve: se borra y se vuelve a crear (igual que la 57).
drop function public.profesionales_para_cita();

create function public.profesionales_para_cita()
returns table (
  veterinario_id         bigint,
  nombre                 text,
  centro_id              bigint,
  especialidad_ids       bigint[],
  especialidades         text,
  avatar_url             text,
  urgencias_24_7         boolean,
  tiene_horario          boolean,
  calificacion_promedio  numeric,
  calificaciones         integer
)
language sql stable security definer set search_path = ''
as $$
  with vets as (
    select v.id, p.nombre, p.avatar_url, v.urgencias_24_7,
           coalesce((select array_agg(ve.especialidad_id) from public.veterinario_especialidades ve
                     where ve.veterinario_id = v.id), '{}') as ids,
           (select round(avg(k.estrellas), 1) from public.calificaciones k where k.veterinario_id = v.id) as promedio,
           (select count(*)::integer from public.calificaciones k where k.veterinario_id = v.id) as cantidad
    from public.veterinarios v
    join public.perfiles p on p.id = v.perfil_id
    where v.estado_verificacion = 'aprobado'
      and p.desactivado_en is null
      and p.es_prueba = public.es_cuenta_de_prueba()
  )
  select x.id, x.nombre, vc.centro_id, x.ids, public.especialidad_de_veterinario(x.id), x.avatar_url,
         x.urgencias_24_7,
         exists (select 1 from public.horarios_veterinario h where h.veterinario_id = x.id and h.centro_id = vc.centro_id),
         x.promedio, x.cantidad
  from vets x
  join public.veterinario_centros vc on vc.veterinario_id = x.id
  join public.centros c on c.id = vc.centro_id
  where c.estado_verificacion = 'aprobado' and c.desactivado_en is null
    and c.es_prueba = public.es_cuenta_de_prueba()
  union all
  select x.id, x.nombre, null, x.ids, public.especialidad_de_veterinario(x.id), x.avatar_url,
         x.urgencias_24_7,
         exists (select 1 from public.horarios_veterinario h where h.veterinario_id = x.id and h.centro_id is null),
         x.promedio, x.cantidad
  from vets x
  where not exists (select 1 from public.veterinario_centros vc where vc.veterinario_id = x.id)
  order by 2;
$$;

revoke execute on function public.profesionales_para_cita from public;
grant  execute on function public.profesionales_para_cita to anon, authenticated;
