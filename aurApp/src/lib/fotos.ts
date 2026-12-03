import * as ImagePicker from 'expo-image-picker';

import { CALIDAD_FOTO_PERFIL, TEXTOS_HOJA_FOTO as T } from '@/constants/constants';
import type { FotoLocal, OrigenFoto } from '@/interfaces';

// Tomar o elegir una foto cuadrada (el teléfono la deja cuadrada con su propio recorte). Sin estado.

// base64: la imagen viene incluida en la respuesta, así no hay que volver a leer el archivo (ver lib/bytesFoto.ts)
const OPCIONES: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: CALIDAD_FOTO_PERFIL, base64: true };

/** Pide el permiso y abre la cámara o la galería. Devuelve la foto, o null si la persona canceló.
 *  Lanza un Error con el mensaje para el usuario si no dio el permiso. */
export const tomarFotoCuadrada = async (origen: OrigenFoto): Promise<FotoLocal | null> => {
  const permiso =
    origen === 'camara' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) throw new Error(origen === 'camara' ? T.sinPermisoCamara : T.sinPermisoGaleria);

  const resultado = origen === 'camara' ? await ImagePicker.launchCameraAsync(OPCIONES) : await ImagePicker.launchImageLibraryAsync(OPCIONES);
  if (resultado.canceled) return null;
  const foto = resultado.assets[0];
  if (!foto.base64) throw new Error(T.fotoIlegible);
  return { uri: foto.uri, tipo: foto.mimeType ?? 'image/jpeg', base64: foto.base64 };
};
