// Ventanas de confirmación y aviso propias (con el estilo de la app).
import { reactive } from 'vue'

export const dialogo = reactive({ abierto: false, texto: '', detalle: [], confirmar: false, resolver: null })

function abrir(texto, confirmar, detalle = []) {
  return new Promise((resolver) => Object.assign(dialogo, { abierto: true, texto, detalle, confirmar, resolver }))
}

export const confirmar = (texto, detalle) => abrir(texto, true, detalle)
export const avisar = (texto, detalle) => abrir(texto, false, detalle)

export function cerrarDialogo(respuesta) {
  dialogo.abierto = false
  dialogo.resolver?.(respuesta)
}
