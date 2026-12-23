// Panel de novedades: sale la primera vez que se carga una versión nueva (RF-113).
import { avisar } from './dialogo.js'
import { i18n } from '../i18n/index.js'
import { NOVEDADES } from '../data/novedades.js'

const CLAVE = 'app-presents-novedades'
const version = __APP_VERSION__

export async function mostrarNovedades(forzar = false) {
  const novedades = NOVEDADES[version]
  if (!novedades) return
  if (!forzar && localStorage.getItem(CLAVE) === version) return
  const idioma = i18n.global.locale.value
  localStorage.setItem(CLAVE, version)
  await avisar(i18n.global.t('ajustes.novedadesTitulo', { v: version }), novedades[idioma] ?? novedades.es)
}
