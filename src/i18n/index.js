// Idiomas: español (España) e inglés (EE. UU.) (RF-90 a RF-96, DT-08)
import { createI18n } from 'vue-i18n'
import es from './es.js'
import en from './en.js'
import es02 from './es-v02.js'
import en02 from './en-v02.js'
import { mensajesCatalogo } from '../data/catalogo.js'

const GUARDADO = 'app-presents-idioma'

function idiomaInicial() {
  const guardado = localStorage.getItem(GUARDADO) // RF-94
  if (guardado === 'es' || guardado === 'en') return guardado
  return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'es' // RF-93
}

// Combina los textos de la 0.2 con los anteriores: lo que se repite sustituye a lo viejo
function unir(base, extra) {
  const salida = { ...base }
  for (const [k, v] of Object.entries(extra)) {
    salida[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' ? unir(base[k], v) : v
  }
  return salida
}

export const i18n = createI18n({
  legacy: false,
  locale: idiomaInicial(),
  fallbackLocale: 'es',
  messages: {
    es: { ...unir(es, es02), ...mensajesCatalogo('es') },
    en: { ...unir(en, en02), ...mensajesCatalogo('en') },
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
export const nombreGrupo = (g) => (g.clave ? t(`grp.${g.clave}`) : g.nombre)
export const nombreOcasion = (r) => (r.ocasion === 'otro' && r.ocasion_texto ? r.ocasion_texto : r.ocasion ? t(`oca.${r.ocasion}`) : '')

/** Fecha «2027-01-06» → «06/01/2027» (o «01/06/2027» en inglés). */
export function formatoFecha(iso) {
  if (!iso) return ''
  const [a, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(a, m - 1, d))
}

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
