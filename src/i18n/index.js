// Idiomas: español (España) e inglés (EE. UU.) (RF-90 a RF-96, DT-08)
import { createI18n } from 'vue-i18n'
import es from './es.js'
import en from './en.js'
import { mensajesCatalogo } from '../data/catalogo.js'

const GUARDADO = 'app-presents-idioma'

function idiomaInicial() {
  const guardado = localStorage.getItem(GUARDADO) // RF-94
  if (guardado === 'es' || guardado === 'en') return guardado
  return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'es' // RF-93
}

export const i18n = createI18n({
  legacy: false,
  locale: idiomaInicial(),
  fallbackLocale: 'es',
  messages: {
    es: { ...es, ...mensajesCatalogo('es') },
    en: { ...en, ...mensajesCatalogo('en') },
  },
})

export function cambiarIdioma() {
  const nuevo = i18n.global.locale.value === 'es' ? 'en' : 'es'
  i18n.global.locale.value = nuevo
  localStorage.setItem(GUARDADO, nuevo)
  document.documentElement.lang = nuevo
}
document.documentElement.lang = i18n.global.locale.value

const t = (...a) => i18n.global.t(...a)
const locale = () => (i18n.global.locale.value === 'en' ? 'en-US' : 'es-ES')

// Nombres que se muestran: lo prefijado se traduce, lo escrito por el usuario no
export const nombrePersona = (p) => (p.es_yo ? t('yo') : p.nombre)
export const nombreCategoria = (c) => (c.clave ? t(`cat.${c.clave}`) : c.nombre)
export const nombreObjeto = (r) => (r.objeto_clave ? t(`obj.${r.objeto_clave}`) : r.objeto)
export const nombreEstatus = (clave) => t(`est.${clave}`)

export const ordenar = (lista, fnNombre) =>
  [...lista].sort((a, b) => fnNombre(a).localeCompare(fnNombre(b), locale(), { sensitivity: 'base' }))

export function formatoPrecio(centimos) {
  if (centimos === null || centimos === undefined) return ''
  return new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR' }).format(centimos / 100)
}

/** Convierte lo escrito («12,5», «12.50») a céntimos. Devuelve null si está vacío y NaN si no es válido. */
export function leerPrecio(texto) {
  const limpio = String(texto ?? '').trim().replace(/\s|€/g, '')
  if (!limpio) return null
  // «1.234,56» → «1234.56»; «12,5» → «12.5»
  const normal = limpio.includes(',') ? limpio.replace(/\./g, '').replace(',', '.') : limpio
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(normal)) return NaN
  return Math.round(parseFloat(normal) * 100)
}

/** Parte de cada persona, redondeada a céntimos (RF-31 a RF-33). */
export const parte = (centimos, personas) => (personas > 0 && centimos != null ? Math.round(centimos / personas) : null)

export function mensajeError(e) {
  if (e?.codigo) return t(`errores.${e.codigo}`, e.datos)
  console.error(e)
  return t('errores.desconocido')
}
