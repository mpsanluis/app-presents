// Estado de la sesión, compartido por todas las pantallas.
// No se guarda: al cerrar o recargar la web hay que volver a entrar (RF-01).
import { reactive } from 'vue'

export const estado = reactive({
  usuarioId: null,
  usuarioNombre: '',
  escritura: false, // la app empieza siempre en modo lectura (RF-11)
})

export const LIMITE = 50 // RV-02: todos los máximos son 50

export class ErrorApp extends Error {
  constructor(codigo, datos = {}) {
    super(codigo)
    this.codigo = codigo
    this.datos = datos
  }
}
