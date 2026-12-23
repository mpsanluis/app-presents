// «Mantener sesión iniciada» (RF-108). Solo se recuerda el nombre del usuario
// en este navegador; la contraseña no se guarda nunca.
const CLAVE = 'app-presents-sesion'

export const recordarSesion = (nombre) => localStorage.setItem(CLAVE, nombre)
export const olvidarSesion = () => localStorage.removeItem(CLAVE)
export const sesionRecordada = () => localStorage.getItem(CLAVE)
