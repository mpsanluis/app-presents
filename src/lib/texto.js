// Nombres con guion: cada palabra empieza por mayúscula (RD-77).
// «Manga-cómic» → «Manga-Cómic». Se aplica a las categorías.
export function mayusculasGuion(texto) {
  return String(texto)
    .trim()
    .split('-')
    .map((parte) => {
      const t = parte.trim()
      return t ? t.charAt(0).toLocaleUpperCase() + t.slice(1) : t
    })
    .join('-')
}
