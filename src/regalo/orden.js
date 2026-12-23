// Orden de los regalos de una persona (RF-116, RD-75) y total gastado (RF-112).
import { ORDEN_OCASION_SIN_FECHA } from '../data/catalogo.js'

/** Fecha de entrega, real o supuesta: Reyes → 6 de enero y Papá Noel → 25 de diciembre del año elegido. */
export function fechaEfectiva(r) {
  if (r.fecha_entrega) return r.fecha_entrega
  if (r.ocasion === 'reyes' && r.ocasion_anio) return `${r.ocasion_anio}-01-06`
  if (r.ocasion === 'papanoel' && r.ocasion_anio) return `${r.ocasion_anio}-12-25`
  return null
}

const anioDe = (r) => {
  const f = fechaEfectiva(r)
  return f ? Number(f.slice(0, 4)) : (r.ocasion_anio ?? null)
}

/** Orden automático: del futuro al pasado; sin fecha, al final de su año; sin ocasión, al final de todo. */
export function ordenAutomatico(regalos, nombreObjeto) {
  const cmp = (a, b) => {
    const aa = anioDe(a)
    const ab = anioDe(b)
    if (aa == null && ab != null) return 1
    if (aa != null && ab == null) return -1
    if (aa != null && aa !== ab) return ab - aa
    const fa = fechaEfectiva(a)
    const fb = fechaEfectiva(b)
    if (fa && fb && fa !== fb) return fa < fb ? 1 : -1
    if (fa && !fb) return -1
    if (!fa && fb) return 1
    if (!fa && !fb && aa != null) {
      const oa = ORDEN_OCASION_SIN_FECHA.indexOf(a.ocasion)
      const ob = ORDEN_OCASION_SIN_FECHA.indexOf(b.ocasion)
      if (oa !== ob) return oa - ob
    }
    return (a.estatus_orden ?? 99) - (b.estatus_orden ?? 99) ||
      nombreObjeto(a).localeCompare(nombreObjeto(b), undefined, { sensitivity: 'base' })
  }
  return [...regalos].sort(cmp)
}

/**
 * Orden que se ve: el manual manda (RF-116). Un regalo sin posición manual entra
 * según el orden automático, antes del primer regalo colocado a mano que le toca después.
 */
export function ordenFinal(regalos, nombreObjeto) {
  const auto = ordenAutomatico(regalos, nombreObjeto)
  const manuales = regalos.filter((r) => r.orden_manual != null).sort((a, b) => a.orden_manual - b.orden_manual)
  if (!manuales.length) return auto
  const pos = new Map(auto.map((r, i) => [r.id, i]))
  const salida = [...manuales]
  for (const r of auto) {
    if (r.orden_manual != null) continue
    const i = salida.findIndex((m) => pos.get(m.id) > pos.get(r.id))
    if (i < 0) salida.push(r)
    else salida.splice(i, 0, r)
  }
  return salida
}

/** Lo que «Yo» ha gastado: su parte del reparto, sin contar «Sugerencia» ni los regalos sin precio (RF-112). */
export function totalGastadoPorYo(regalos, parte) {
  let total = 0
  for (const r of regalos) {
    if (r.estatus_clave === 'sugerencia' || r.precio_centimos == null) continue
    if (!r.asignados.some((a) => a.es_yo)) continue
    total += parte(r.precio_centimos, r.asignados.length) ?? 0
  }
  return total
}
