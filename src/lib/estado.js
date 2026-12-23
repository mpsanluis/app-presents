// Estado de la sesión, compartido por todas las pantallas.
// No se guarda: al cerrar o recargar la web hay que volver a entrar (RF-01).
import { reactive } from 'vue'

export const estado = reactive({
  usuarioId: null,
  usuarioNombre: '',
  escritura: true, // la app se abre en modo escritura (RF-100)
  sucio: false, // hay un formulario con cambios sin guardar (RF-115)
  pendiente: null, // ruta a la que ir después de entrar (p. ej., un regalo recibido)
  versionNueva: false, // hay una versión nueva por instalar (RF-113)
  actualizar: null, // función que instala la versión nueva
})

export const LIMITE = 50 // RV-02: todos los máximos son 50

export class ErrorApp extends Error {
  constructor(codigo, datos = {}) {
    super(codigo)
    this.codigo = codigo
    this.datos = datos
  }
}
