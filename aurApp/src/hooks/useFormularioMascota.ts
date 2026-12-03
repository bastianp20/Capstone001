import { router } from 'expo-router';
import { useState } from 'react';

import { cambiarFotoMascota, crearMascota, editarMascota, quitarFotoMascota } from '@/Api/postInfo';
import { useAuth } from '@/Auth/AuthContext';
import { DATOS_MASCOTA_VACIOS, TEXTOS_FOTO_MASCOTA, TEXTOS_MASCOTA } from '@/constants/constants';
import { useDatosDueno } from '@/context/DatosDuenoContext';
import type { DatosMascota, FotoLocal, Mascota } from '@/interfaces';
import { formatFechaChilena, parsearFechaChilena } from '@/lib/fechas';
import { pesoParaEditar } from '@/lib/formatos';

import { useAccion } from './useAccion';
import { useHojaFoto } from './useHojaFoto';

/** Mascota de la base → valores del formulario. */
const desdeMascota = (m: Mascota): DatosMascota => ({
  nombre: m.nombre,
  especie: m.especie,
  sexo: m.sexo,
  raza: m.raza ?? '',
  fechaNacimiento: formatFechaChilena(m.fechaNacimiento),
  pesoKg: pesoParaEditar(m.pesoKg),
  esterilizado: m.esterilizado,
  alergias: m.alergias ?? '',
  condicionesCronicas: m.condicionesCronicas ?? '',
  microchip: m.microchip ?? '',
});

const validar = (d: DatosMascota): Partial<Record<keyof DatosMascota, string>> => {
  const errores: Partial<Record<keyof DatosMascota, string>> = {};
  if (!d.nombre.trim()) errores.nombre = TEXTOS_MASCOTA.faltaNombre;
  if (d.fechaNacimiento.trim() && !parsearFechaChilena(d.fechaNacimiento)) errores.fechaNacimiento = TEXTOS_MASCOTA.fechaInvalida;
  const peso = Number(d.pesoKg.replace(',', '.'));
  if (d.pesoKg.trim() && !(peso > 0)) errores.pesoKg = TEXTOS_MASCOTA.pesoInvalido;
  return errores;
};

/** Crear (mascotaId null) o editar una mascota, con su foto (opcional). Al guardar recarga los datos y vuelve atrás.
 *  La foto elegida queda lista y se sube junto con el botón "Guardar". */
export function useFormularioMascota(mascotaId: number | null) {
  const { usuarioActual } = useAuth();
  const { mascotas, recargar } = useDatosDueno();
  const mascota = mascotaId === null ? null : (mascotas.find((m) => m.id === mascotaId) ?? null);

  const [datos, setDatos] = useState<DatosMascota>(mascota ? desdeMascota(mascota) : DATOS_MASCOTA_VACIOS);
  const [errores, setErrores] = useState<Partial<Record<keyof DatosMascota, string>>>({});
  const { ejecutar, ocupado, error } = useAccion();

  // Foto: la nueva (sin subir todavía) o la marca de que se quitó la que tenía
  const [fotoNueva, setFotoNueva] = useState<FotoLocal | null>(null);
  const [fotoQuitada, setFotoQuitada] = useState(false);
  const hojaFoto = useHojaFoto({
    guardar: async (foto) => {
      setFotoNueva(foto);
      setFotoQuitada(false);
    },
    quitar: async () => {
      setFotoNueva(null);
      setFotoQuitada(true);
    },
    mensajeError: TEXTOS_FOTO_MASCOTA.errorGuardar,
  });
  const fotoUrl = fotoNueva?.uri ?? (fotoQuitada ? null : (mascota?.fotoUrl ?? null));

  const cambiar = <K extends keyof DatosMascota>(campo: K, valor: DatosMascota[K]) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const guardar = async () => {
    const nuevosErrores = validar(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0 || !usuarioActual) return;

    const duenoId = usuarioActual.id;
    const editarConFoto = async (m: Mascota) => {
      await editarMascota(m.id, datos);
      if (fotoNueva) await cambiarFotoMascota(duenoId, m.id, fotoNueva, m.fotoRuta);
      else if (fotoQuitada) await quitarFotoMascota(m.id, m.fotoRuta);
    };
    const ok = await ejecutar(
      () => (mascota ? editarConFoto(mascota) : crearMascota(duenoId, datos, fotoNueva)),
      mascota ? TEXTOS_MASCOTA.errorEditar : TEXTOS_MASCOTA.errorCrear,
    );
    if (ok) {
      await recargar();
      router.back();
    }
  };

  return {
    esEdicion: mascotaId !== null,
    noEncontrada: mascotaId !== null && !mascota,
    datos,
    cambiar,
    errores,
    foto: { url: fotoUrl, hoja: hojaFoto },
    guardar,
    guardando: ocupado,
    error,
  };
}
