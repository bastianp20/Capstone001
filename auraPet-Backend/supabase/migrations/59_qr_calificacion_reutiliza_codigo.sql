-- =====================================================================
-- 59 · El QR para calificar reutiliza el código vigente
-- ---------------------------------------------------------------------
-- Antes, cada llamada a generar_qr_calificacion cambiaba el código. Si el QR se
-- pedía dos veces casi al mismo tiempo (al abrir la ventana del QR en la web con
-- React en modo desarrollo, o al volver a mostrarlo), la pantalla podía quedarse
-- con un código que la base ya había reemplazado: "Este código para calificar no existe".
-- Ahora: si la cita tiene un código que no ha vencido, se devuelve ese mismo;
-- solo se crea uno nuevo cuando no hay o ya venció (30 minutos).
-- =====================================================================

create or replace function public.generar_qr_calificacion(p_cita_id bigint)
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

  -- Un código por cita: se crea si no hay y se cambia solo si ya venció.
  -- Si dos llamadas llegan juntas, la segunda espera a la primera y no cumple el "where",
  -- así que las dos terminan devolviendo el mismo código.
  insert into public.codigos_calificacion (cita_id, vence_en)
  values (p_cita_id, now() + interval '30 minutes')
  on conflict (cita_id) do update
    set token = gen_random_uuid(), vence_en = now() + interval '30 minutes', creado_en = now()
    where public.codigos_calificacion.vence_en <= now();

  select * into v_codigo from public.codigos_calificacion where cita_id = p_cita_id;
  return jsonb_build_object('token', v_codigo.token, 'vence_en', v_codigo.vence_en);
end;
$$;
revoke execute on function public.generar_qr_calificacion from public, anon;
grant  execute on function public.generar_qr_calificacion to authenticated;
