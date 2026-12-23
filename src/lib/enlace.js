// Compartir un regalo por enlace (RF-117). Todo el regalo viaja dentro de la dirección, detrás
// del «#»: no pasa por ningún servidor.
const aBase64Url = (texto) => {
  const bytes = new TextEncoder().encode(texto)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const deBase64Url = (codigo) => {
  const bin = atob(codigo.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export const codificar = (datos) => aBase64Url(JSON.stringify(datos))

export function decodificar(codigo) {
  try {
    const datos = JSON.parse(deBase64Url(String(codigo)))
    if (datos?.v !== 1 || !datos.objeto) return null
    return datos
  } catch {
    return null
  }
}

export const enlaceDe = (datos) => `${location.origin}${location.pathname}#/recibir?d=${codificar(datos)}`
