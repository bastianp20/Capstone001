// Cálculos del tutorial (sin estado).

/** "Pide hora en *segundos*." → [{ texto: 'Pide hora en ' }, { texto: 'segundos', destacado: true }, { texto: '.' }] */
export const partesTitulo = (titulo: string): { texto: string; destacado: boolean }[] =>
  titulo
    .split('*')
    .map((texto, i) => ({ texto, destacado: i % 2 === 1 }))
    .filter((p) => p.texto.length > 0);
