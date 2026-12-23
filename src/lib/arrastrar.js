// Arrastrar manteniendo pulsado (RF-107 y RF-116): funciona igual con el dedo y con el ratón.
// Uso: const arr = useArrastre({ resolver, alSoltar }); en cada elemento
//   @pointerdown="arr.bajar($event, datos, etiqueta)" @click.capture="arr.bloquearClick"
import { reactive } from 'vue'

const TIEMPO = 450 // milisegundos pulsado antes de empezar a arrastrar
const MARGEN = 10 // píxeles que se puede mover el dedo antes de que cuente como desplazamiento normal

export function useArrastre({ resolver, alSoltar }) {
  const est = reactive({ activo: false, x: 0, y: 0, etiqueta: '', datos: null, destino: null, reciente: false })
  let temporizador = null
  let inicio = null

  const impedirDesplazamiento = (e) => { if (est.activo) e.preventDefault() }

  function limpiar() {
    clearTimeout(temporizador)
    window.removeEventListener('pointermove', mover)
    window.removeEventListener('pointerup', soltar)
    window.removeEventListener('pointercancel', cancelar)
    window.removeEventListener('touchmove', impedirDesplazamiento)
  }

  function cancelar() {
    limpiar()
    est.activo = false
    est.destino = null
  }

  function bajar(e, datos, etiqueta = '') {
    if (e.button > 0 || e.target.closest('button, input, select, textarea, a[data-sin-arrastre]')) return
    cancelar()
    inicio = { x: e.clientX, y: e.clientY }
    est.datos = datos
    est.etiqueta = etiqueta
    est.x = e.clientX
    est.y = e.clientY
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', cancelar)
    window.addEventListener('touchmove', impedirDesplazamiento, { passive: false })
    temporizador = setTimeout(() => {
      est.activo = true
      navigator.vibrate?.(25)
    }, TIEMPO)
  }

  function mover(e) {
    if (!est.activo) {
      // Si el dedo se desplaza antes de tiempo, es un desplazamiento normal de la pantalla
      if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > MARGEN) cancelar()
      return
    }
    est.x = e.clientX
    est.y = e.clientY
    const bajo = document.elementFromPoint(e.clientX, e.clientY)
    est.destino = resolver(bajo, e, est.datos)
  }

  async function soltar() {
    const eraActivo = est.activo
    const destino = est.destino
    const datos = est.datos
    limpiar()
    est.activo = false
    est.destino = null
    if (eraActivo) {
      est.reciente = true
      setTimeout(() => (est.reciente = false), 400)
      if (destino) await alSoltar(datos, destino)
    }
  }

  /** Después de arrastrar, el «clic» que genera el navegador no debe abrir nada. */
  function bloquearClick(e) {
    if (est.reciente || est.activo) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  return { est, bajar, bloquearClick, cancelar }
}
