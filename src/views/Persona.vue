<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import TarjetaRegalo from '../components/TarjetaRegalo.vue'
import Fantasma from '../components/Fantasma.vue'
import { estado, LIMITE } from '../lib/estado.js'
import { avisar } from '../lib/dialogo.js'
import { useArrastre } from '../lib/arrastrar.js'
import { enlaceDe } from '../lib/enlace.js'
import { OCASIONES, CATEGORIAS } from '../data/catalogo.js'
import { ordenFinal, totalGastadoPorYo } from '../regalo/orden.js'
import * as repo from '../db/repositorio.js'
import {
  nombrePersona, nombreCategoria, nombreObjeto, nombreEstatus, ordenar, formatoPrecio, parte, mensajeError,
} from '../i18n/index.js'

const props = defineProps({ id: { type: Number, required: true } })
const { t, locale } = useI18n()
const router = useRouter()
const p = repo.persona(props.id)
const gustos = ref(p ? repo.gustosDe(p.id) : [])
const regalos = ref(p ? repo.regalosDe(p.id) : [])
const estatusLista = repo.estatus()
const recargar = () => (regalos.value = repo.regalosDe(p.id))

// ---------- Filtros y búsqueda (RF-111) ----------
const filtro = ref({ ocasion: '', anio: '', estatus: '', texto: '' })
const hayFiltro = computed(() => Object.values(filtro.value).some((x) => x !== ''))
const aniosDisponibles = computed(() => [...new Set(regalos.value.map((r) => r.ocasion_anio).filter(Boolean))].sort((a, b) => b - a))

// Orden: el manual si existe; si no, por fecha de entrega (RF-116)
const ordenados = computed(() => (locale.value, ordenFinal(regalos.value, nombreObjeto)))
const visibles = computed(() => {
  const f = filtro.value
  const texto = f.texto.trim().toLowerCase()
  return ordenados.value.filter((r) =>
    (f.ocasion === '' || (f.ocasion === 'sin' ? !r.ocasion : r.ocasion === f.ocasion)) &&
    (f.anio === '' || r.ocasion_anio === Number(f.anio)) &&
    (f.estatus === '' || r.estatus_id === Number(f.estatus)) &&
    (!texto || nombreObjeto(r).toLowerCase().includes(texto) || (r.tienda ?? '').toLowerCase().includes(texto)))
})

// Total que «Yo» ha gastado en esta persona en la ocasión elegida (RF-112)
const totalYo = computed(() => {
  const f = filtro.value
  if (!f.ocasion || f.ocasion === 'sin') return null
  const delGrupo = regalos.value.filter((r) => r.ocasion === f.ocasion && (f.anio === '' || r.ocasion_anio === Number(f.anio)))
  return totalGastadoPorYo(delGrupo, parte)
})
const etiquetaOcasion = computed(() => `${t(`oca.${filtro.value.ocasion}`)}${filtro.value.anio ? ' ' + filtro.value.anio : ''}`)

// ---------- Orden a mano: mantener pulsada la tarjeta (RF-116) ----------
const arr = useArrastre({
  resolver(el, e) {
    const tarjeta = el?.closest('[data-regalo]')
    if (!tarjeta) return null
    const caja = tarjeta.getBoundingClientRect()
    return { id: Number(tarjeta.dataset.regalo), despues: e.clientY > caja.top + caja.height / 2 }
  },
  async alSoltar(origen, destino) {
    if (origen.id === destino.id) return
    const ids = ordenados.value.map((r) => r.id).filter((id) => id !== origen.id)
    const i = ids.indexOf(destino.id)
    ids.splice(destino.despues ? i + 1 : i, 0, origen.id)
    await repo.guardarOrden(ids)
    recargar()
  },
})
const puedeOrdenar = computed(() => estado.escritura && !hayFiltro.value && regalos.value.length > 1)
function empezar(e, r) {
  if (puedeOrdenar.value) arr.bajar(e, { id: r.id }, nombreObjeto(r))
}
const claseDestino = (r) => {
  const d = arr.est.destino
  if (!arr.est.activo || !d || d.id !== r.id || arr.est.datos?.id === r.id) return ''
  return d.despues ? 'destino-despues' : 'destino-antes'
}

// ---------- Clonar y compartir ----------
const clonar = (r) => router.push(`/regalo/nuevo?clonar=${r.id}`)
const refPersona = (x) => (x.es_yo ? { yo: true } : { n: x.nombre })
async function compartir(r) {
  const catPropia = r.categoria_id && !r.categoria_clave ? r.categoria_nombre : null
  const datos = {
    v: 1, de: estado.usuarioNombre,
    objeto: r.objeto, objeto_clave: r.objeto_clave, descripcion: r.descripcion, tienda: r.tienda,
    categoria: r.categoria_id ? { clave: r.categoria_clave, nombre: catPropia } : null,
    estatus: r.estatus_clave, precio_centimos: r.precio_centimos,
    ocasion: r.ocasion, ocasion_anio: r.ocasion_anio, ocasion_texto: r.ocasion_texto, fecha_entrega: r.fecha_entrega,
    ticket: r.ticket, devolucion_n: r.devolucion_n, devolucion_unidad: r.devolucion_unidad, fecha_llegada: r.fecha_llegada,
    para: refPersona(p), pagan: r.asignados.map(refPersona),
  }
  const url = enlaceDe(datos)
  const texto = t('compartir.mensaje', { objeto: nombreObjeto(r) })
  try {
    if (navigator.share) { await navigator.share({ title: nombreObjeto(r), text: texto, url }); return }
  } catch (e) { if (e?.name === 'AbortError') return }
  try {
    await navigator.clipboard.writeText(`${texto}\n${url}`)
    await avisar(t('compartir.copiado'))
  } catch {
    await avisar(t('compartir.copiaManual'), [url])
  }
}

// ---------- Gustos (RF-40, RF-41) ----------
const gustosOrdenados = computed(() => (locale.value, ordenar(gustos.value, nombreCategoria)))
const categoriasLibres = computed(() => {
  locale.value
  const ya = new Set(gustos.value.map((g) => g.id))
  return ordenar(repo.categorias().filter((c) => !ya.has(c.id)), nombreCategoria)
})
const nuevoGusto = ref('')
const creando = ref(false)
const nombreNueva = ref('')
const error = ref('')

async function anadir() {
  if (!nuevoGusto.value) return
  await repo.anadirGusto(p.id, nuevoGusto.value)
  gustos.value = repo.gustosDe(p.id)
  nuevoGusto.value = ''
}
async function quitar(c) {
  await repo.quitarGusto(p.id, c.id)
  gustos.value = repo.gustosDe(p.id)
}
// Categoría nueva desde los gustos (RF-101): queda disponible para todas las personas
async function crearYAnadir() {
  error.value = ''
  const ocupados = [...repo.categorias().filter((c) => c.propia).map((c) => c.nombre), ...CATEGORIAS.flatMap((c) => [c.es, c.en])]
  try {
    const id = await repo.crearCategoria(nombreNueva.value, ocupados)
    await repo.anadirGusto(p.id, id)
    gustos.value = repo.gustosDe(p.id)
    nombreNueva.value = ''
    creando.value = false
  } catch (e) { error.value = mensajeError(e) }
}
</script>

<template>
  <p v-if="!p" class="aviso">{{ t('persona.noEncontrada') }}</p>
  <template v-else>
    <h1>{{ nombrePersona(p) }}</h1>

    <h2>{{ t('persona.gustos') }}</h2>
    <div class="etiquetas">
      <span v-for="g in gustosOrdenados" :key="g.id" class="etiqueta">
        {{ nombreCategoria(g) }}
        <button v-if="estado.escritura" :aria-label="t('comun.borrar')" @click="quitar(g)">×</button>
      </span>
      <span v-if="!gustos.length" class="secundario">{{ t('persona.sinGustos') }}</span>
    </div>
    <select v-if="estado.escritura && categoriasLibres.length" v-model="nuevoGusto" class="entrada anadir-gusto" @change="anadir">
      <option value="" disabled>{{ t('persona.anadirGusto') }}</option>
      <option v-for="c in categoriasLibres" :key="c.id" :value="c.id">{{ nombreCategoria(c) }}</option>
    </select>
    <template v-if="estado.escritura">
      <button v-if="!creando" class="boton pequeno anadir-gusto" @click="creando = true">+ {{ t('persona.nuevaCategoria') }}</button>
      <form v-else class="fila-formulario anadir-gusto" @submit.prevent="crearYAnadir">
        <input v-model="nombreNueva" class="entrada" :placeholder="t('persona.nombreCategoria')" maxlength="40" />
        <button class="boton principal pequeno">{{ t('comun.anadir') }}</button>
        <button type="button" class="boton pequeno" @click="creando = false">✕</button>
      </form>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </template>

    <h2>{{ t('persona.regalos') }} <span class="secundario">({{ regalos.length }} / {{ LIMITE }})</span></h2>
    <RouterLink v-if="estado.escritura && regalos.length < LIMITE" :to="`/regalo/nuevo?persona=${p.id}`" class="boton principal ancho anadir">
      + {{ t('persona.anadirRegalo') }}
    </RouterLink>
    <p v-if="estado.escritura && regalos.length >= LIMITE" class="error">{{ t('errores.limiteRegalos') }}</p>

    <!-- Filtros y búsqueda (RF-111) -->
    <div v-if="regalos.length > 1" class="filtros tarjeta">
      <input v-model="filtro.texto" class="entrada" type="search" :placeholder="t('persona.buscar')" :aria-label="t('persona.buscar')" />
      <div class="fila-filtros">
        <select v-model="filtro.ocasion" class="entrada" :aria-label="t('persona.ocasion')">
          <option value="">{{ t('persona.ocasion') }}: {{ t('persona.todas') }}</option>
          <option v-for="o in OCASIONES" :key="o" :value="o">{{ t(`oca.${o}`) }}</option>
          <option value="sin">{{ t('persona.sinOcasion') }}</option>
        </select>
        <select v-model="filtro.anio" class="entrada" :aria-label="t('persona.anio')">
          <option value="">{{ t('persona.anio') }}: {{ t('persona.todos') }}</option>
          <option v-for="a in aniosDisponibles" :key="a" :value="a">{{ a }}</option>
        </select>
        <select v-model="filtro.estatus" class="entrada" :aria-label="t('persona.estatus')">
          <option value="">{{ t('persona.estatus') }}: {{ t('persona.todos') }}</option>
          <option v-for="e in estatusLista" :key="e.id" :value="e.id">{{ nombreEstatus(e.clave) }}</option>
        </select>
      </div>
      <button v-if="hayFiltro" class="boton pequeno" @click="filtro = { ocasion: '', anio: '', estatus: '', texto: '' }">{{ t('persona.limpiar') }}</button>
    </div>
    <p v-if="totalYo !== null" class="total tarjeta">
      {{ t('persona.totalYo', { nombre: nombrePersona(p), ocasion: etiquetaOcasion, importe: formatoPrecio(totalYo) }) }}
    </p>

    <p v-if="!regalos.length" class="secundario">{{ t('persona.sinRegalos') }}</p>
    <p v-else-if="!visibles.length" class="secundario">{{ t('persona.sinResultados') }}</p>
    <p v-if="puedeOrdenar" class="secundario ayuda-orden">{{ t('persona.ordenAviso') }}</p>

    <div class="pila">
      <div
        v-for="r in visibles" :key="r.id" class="item" :class="[claseDestino(r), { arrastrando: arr.est.activo && arr.est.datos?.id === r.id }]"
        :data-regalo="r.id" @pointerdown="empezar($event, r)" @click.capture="arr.bloquearClick" @contextmenu.prevent
      >
        <RouterLink v-if="estado.escritura" :to="`/regalo/${r.id}`" class="enlace-regalo" draggable="false"><TarjetaRegalo :regalo="r" /></RouterLink>
        <TarjetaRegalo v-else :regalo="r" />
        <div class="acciones">
          <button v-if="estado.escritura" class="icono-mini" :title="t('persona.clonarRegalo')" :aria-label="t('persona.clonarRegalo')" @click.stop="clonar(r)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
          </button>
          <button class="icono-mini" :title="t('persona.compartirRegalo')" :aria-label="t('persona.compartirRegalo')" @click.stop="compartir(r)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>
          </button>
        </div>
      </div>
    </div>
    <Fantasma :estado="arr.est" />
  </template>
</template>

<style scoped>
.anadir-gusto { margin-top: 10px; }
.anadir { margin-bottom: 12px; }
.filtros { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
.fila-filtros { display: flex; flex-wrap: wrap; gap: 6px; }
.fila-filtros .entrada { flex: 1 1 130px; min-width: 0; }
.total { color: var(--dorado); font-weight: 600; margin: 0 0 10px; }
.ayuda-orden { font-size: .82rem; margin: 0 0 8px; }
.item { position: relative; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; border-radius: var(--radio); }
.item.arrastrando { opacity: .45; }
.item.destino-antes { box-shadow: 0 -3px 0 var(--dorado); }
.item.destino-despues { box-shadow: 0 3px 0 var(--dorado); }
.enlace-regalo { display: block; text-decoration: none; color: inherit; }
.enlace-regalo:hover :deep(.tarjeta) { border-color: var(--dorado); }
.acciones { position: absolute; top: 6px; right: 6px; display: flex; gap: 2px; }
.icono-mini { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; background: none; border: none; color: var(--texto-secundario); border-radius: 8px; cursor: pointer; }
.icono-mini:hover { color: var(--dorado); background: var(--superficie-2); }
</style>
