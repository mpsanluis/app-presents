// Cifrado con la Web Crypto API (incluida en navegadores y en Node).
// Se usa para no dejar legibles en el código público ni las contraseñas
// ni las familias precargadas (decisión DT-06).

const enc = new TextEncoder()
const dec = new TextDecoder()

export const SAL_USUARIOS = 'app-presents/usuarios/v1'
export const SAL_NOMBRES = 'app-presents/nombres/v1'
export const ITERACIONES_USUARIOS = 150000
export const ITERACIONES_FAMILIAS = 200000

const aHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const deHex = (hex) => new Uint8Array(hex.match(/.{2}/g).map((h) => parseInt(h, 16)))

async function material(secreto) {
  return crypto.subtle.importKey('raw', enc.encode(secreto), 'PBKDF2', false, ['deriveBits', 'deriveKey'])
}

/** Resumen (hash) de usuario + contraseña. El usuario no distingue mayúsculas. */
export async function resumenCredenciales(usuario, contrasena) {
  const clave = await material(`${usuario.trim().toLowerCase()}\n${contrasena}`)
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(SAL_USUARIOS), iterations: ITERACIONES_USUARIOS, hash: 'SHA-256' },
    clave,
    256,
  )
  return aHex(bits)
}

/** Resumen (hash) solo del nombre de usuario: sirve para saber si un nombre está reservado sin dejarlo legible (RF-110). */
export async function resumenNombre(usuario) {
  const clave = await material(usuario.trim().toLowerCase())
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(SAL_NOMBRES), iterations: ITERACIONES_USUARIOS, hash: 'SHA-256' },
    clave,
    256,
  )
  return aHex(bits)
}

async function claveAes(palabra, sal) {
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sal, iterations: ITERACIONES_FAMILIAS, hash: 'SHA-256' },
    await material(palabra.trim().toLowerCase()),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function cifrar(palabra, datos) {
  const sal = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await claveAes(palabra, sal), enc.encode(JSON.stringify(datos)))
  return { sal: aHex(sal), iv: aHex(iv), datos: aHex(cifrado) }
}

/** Devuelve los datos si la palabra es correcta, o null si no lo es. */
export async function descifrar(palabra, paquete) {
  try {
    const clave = await claveAes(palabra, deHex(paquete.sal))
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deHex(paquete.iv) }, clave, deHex(paquete.datos))
    return JSON.parse(dec.decode(plano))
  } catch {
    return null
  }
}
