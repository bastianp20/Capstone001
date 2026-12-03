import { useState, type FormEvent } from "react";
import { crearMascota } from "../Api/postInfo";
import { TEXTOS_REGISTRAR_MASCOTA as T } from "../constants";
import type { EspecieMascota } from "../interfaces";
import { useAccion } from "./useAccion";
import { useFotoElegida } from "./useFotoElegida";

// "Registrar mascota": los campos, la foto (opcional) y el envío.
// Al guardar bien llama a onCreada (la pantalla recarga la lista y cierra el modal).
export const useFormularioMascota = (duenoId: string, onCreada: () => void) => {
  const [nombre, setNombre] = useState("");
  const [especie, setEspecie] = useState<EspecieMascota | null>(null);
  const [sexo, setSexo] = useState<"macho" | "hembra" | null>(null);
  const [raza, setRaza] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [pesoKg, setPesoKg] = useState("");
  const [esterilizado, setEsterilizado] = useState(false);
  const [faltanDatos, setFaltanDatos] = useState(false);
  const foto = useFotoElegida();
  const { ejecutar, ocupado, error } = useAccion();

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !especie || !sexo) {
      setFaltanDatos(true);
      return;
    }
    setFaltanDatos(false);
    const ok = await ejecutar(
      () => crearMascota(duenoId, { nombre, especie, sexo, raza, fechaNacimiento, pesoKg, esterilizado }, foto.archivo),
      T.error,
    );
    if (ok) onCreada();
  };

  return {
    campos: { nombre, especie, sexo, raza, fechaNacimiento, pesoKg, esterilizado },
    setNombre,
    setEspecie,
    setSexo,
    setRaza,
    setFechaNacimiento,
    setPesoKg,
    setEsterilizado,
    foto,
    enviar,
    guardando: ocupado,
    error: faltanDatos ? T.faltanDatos : error,
  };
};
