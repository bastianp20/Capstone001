-- =====================================================================
-- AuraPet — 60: Fotos de las mascotas
--
-- mascotas.foto_url existía desde la migración 01, pero no se usaba. Ahora
-- guarda la RUTA de la foto en el bucket público "mascotas" (carpeta = id del
-- dueño), igual que la foto de perfil (migración 44). Pedido del usuario
-- (02-12): poder subir la foto al registrar la mascota y agregarla o
-- cambiarla después, en la web y en la app.
--
--   · Bucket "mascotas": público, 2 MB, jpg/png/webp.
--   · Cada dueño sube, cambia o borra solo en su carpeta; el superadmin también
--     puede borrar (moderación).
--   · Trigger validar_foto_mascota: foto_url solo puede apuntar a la carpeta del
--     dueño de la mascota (o ser null), así nadie usa la foto de otra persona.
--
-- Las mascotas que ya existen no cambian: quedan con foto_url = null y los
-- clientes siguen mostrando el ícono de la especie.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mascotas', 'mascotas', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "mascotas: subir a la carpeta propia" on storage.objects;
create policy "mascotas: subir a la carpeta propia"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'mascotas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "mascotas: cambiar fotos propias" on storage.objects;
create policy "mascotas: cambiar fotos propias"
  on storage.objects for update to authenticated
  using (bucket_id = 'mascotas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "mascotas: borrar fotos propias" on storage.objects;
create policy "mascotas: borrar fotos propias"
  on storage.objects for delete to authenticated
  using (bucket_id = 'mascotas' and ((storage.foldername(name))[1] = auth.uid()::text or public.es_superadmin()));


-- ---------- La foto debe estar en la carpeta del dueño ----------
create or replace function public.validar_foto_mascota()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.foto_url is not null
     and (tg_op = 'INSERT' or new.foto_url is distinct from old.foto_url)
     and split_part(new.foto_url, '/', 1) is distinct from new.dueno_id::text then
    raise exception 'La foto de la mascota debe estar en la carpeta de su dueño';
  end if;
  return new;
end;
$$;

drop trigger if exists mascotas_validar_foto on mascotas;
create trigger mascotas_validar_foto
  before insert or update of foto_url on mascotas
  for each row execute function public.validar_foto_mascota();
