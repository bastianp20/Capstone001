import { TEXTOS_HOJA_FOTO } from '@/constants/constants';
import type { FotoLocal } from '@/interfaces';

// Los bytes de una foto para subirla a Storage. Sin estado.
//
// Antes se leía el archivo con fetch(uri).arrayBuffer(), pero en Android ese fetch a veces no
// encuentra el archivo y devuelve el texto "File not found", que se subía como si fuera la foto
// (pasó con la primera foto de mascota, 02-12). Ahora los bytes salen del base64 que entrega el
// selector de fotos, y se revisa que sean de verdad una imagen antes de subirlos.

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const VALOR = new Map([...ALFABETO].map((letra, i) => [letra, i]));

/** Base64 → bytes (sin depender de atob). Ignora saltos de línea, "=" y cualquier otro carácter. */
export const bytesDesdeBase64 = (base64: string): Uint8Array => {
  const bytes = new Uint8Array(Math.floor((base64.length * 3) / 4));
  let largo = 0;
  let acumulado = 0;
  let bits = 0;
  for (const letra of base64) {
    const valor = VALOR.get(letra);
    if (valor === undefined) continue;
    acumulado = ((acumulado << 6) | valor) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[largo++] = (acumulado >> bits) & 0xff;
    }
  }
  return bytes.subarray(0, largo);
};

const empiezaCon = (bytes: Uint8Array, firma: number[], desde = 0) => firma.every((b, i) => bytes[desde + i] === b);

/** ¿Estos bytes son una imagen JPG, PNG o WebP? (se mira la "firma" del comienzo del archivo) */
export const esImagen = (bytes: Uint8Array): boolean =>
  empiezaCon(bytes, [0xff, 0xd8, 0xff]) || // JPG
  empiezaCon(bytes, [0x89, 0x50, 0x4e, 0x47]) || // PNG
  (empiezaCon(bytes, [0x52, 0x49, 0x46, 0x46]) && empiezaCon(bytes, [0x57, 0x45, 0x42, 0x50], 8)); // WebP: "RIFF....WEBP"

/** Contenido listo para storage.upload(). Lanza un Error con el mensaje para el usuario si no es una imagen. */
export const contenidoFoto = (foto: FotoLocal): ArrayBuffer => {
  const bytes = bytesDesdeBase64(foto.base64);
  if (!esImagen(bytes)) throw new Error(TEXTOS_HOJA_FOTO.fotoIlegible);
  return bytes.slice().buffer;
};
