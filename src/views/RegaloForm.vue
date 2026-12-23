<script setup>
// Formulario de regalo (RI-05, RI-10). Los campos salen de src/regalo/campos.js (RNF-10).
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CAMPOS_REGALO, COLUMNAS_REGALO } from '../regalo/campos.js'
import { OCASIONES, ANIOS, ANIO_POR_DEFECTO, TICKETS, UNIDADES_DEVOLUCION, DEVOLUCION_MAX, CATEGORIAS } from '../data/catalogo.js'
import { estado } from '../lib/estado.js'
import { confirmar } from '../lib/dialogo.js'
import * as repo from '../db/repositorio.js'
import {
  nombrePersona, nombreCategoria, nombreObjeto, nombreEstatus, ordenar,
  formatoPrecio, leerPrecio, parte, mensajeError,
} from '../i18n/index.js'

const props = defineProps({
  id: { type: Number, default: null },
  personaId: { type: Number, default: null },
  clonarId: { type: Number, default: null },
})
const { t, locale } = useI18n()
const router = useRouter()

// Con «clonarId» el formulario se abre con los datos de otro regalo, pero se guarda como uno nuevo (RF-105)
const existente = props.id ? repo.regalo(props.id) : props.clonarId ? repo.regalo(props.clonarId) : null
const personas = repo.personas()
const categorias = ref(repo.categorias())
const estatus = repo.estatus()
const yo = personas.find((p) => p.es_yo)

// Valores del formulario: una entrada por columna
const v = reactive({})
for (const col of COLUMNAS_REGALO) v[col] = existente?.[col] ?? null
if (existente) {
  v.objeto = nombreObjeto(existente)
  v.precio_centimos = existente.precio_centimos != null ? (existente.precio_centimos / 100).toFixed(2) : ''
  v.asignados = existente.asignados.map((a) => a.id)
} else {
  v.persona_id = props.personaId
  v.asignados = yo ? [yo.id] : [] // RF-30: «Yo» por defecto
}
v.ocasion_anio ??= ANIO_POR_DEFECTO
v.devolucion_unidad ??= 'dias'
v.devolucion_n = v.devolucion_n ?? ''
v.ocasion_texto ??= ''
v.fecha_llegada ??= ''
v.quiereEvento = !!v.fecha_entrega
v.fecha_entrega ??= ''
const error = ref('')

// Aviso de cambios sin guardar (RF-115)
const inicial = JSON.stringify(v)
watch(v, () => { estado.sucio = JSON.stringify(v) !== inicial }, { deep: true })
onBeforeUnmount(() => { estado.sucio = false })

// «Yo» primero y el resto por orden alfabético
const listaPersonas = computed(() => (locale.value, [...personas.filter((p) => p.es_yo), ...ordenar(personas.filter((p) => !p.es_yo), nombrePersona)]))
const listaCategorias = computed(() => (locale.value, ordenar(categorias.value, nombreCategoria)))
const categoria = computed(() => categorias.value.find((c) => c.id === v.categoria_id) ?? null)

// RI-10: las sugerencias de objeto muestran todos los objetos; si el elegido existe en una sola
// categoría, la categoría se rellena sola
const objetosTodos = computed(() => {
  locale.value
  const porTexto = new Map()
  for (const o of repo.objetosTodos()) {
    const texto = nombreObjeto({ objeto_clave: o.clave })
    const claveTexto = texto.toLowerCase()
    if (!porTexto.has(claveTexto)) porTexto.set(claveTexto, { texto, categorias: new Set() })
    porTexto.get(claveTexto).categorias.add(o.categoria_id)
  }
  return [...porTexto.values()].sort((a, b) => a.texto.localeCompare(b.texto, undefined, { sensitivity: 'base' }))
})
let categoriaAutomatica = null // categoría puesta por la app; si el usuario la cambia, ya no se toca
watch(() => v.objeto, (nuevo) => {
  const hallado = objetosTodos.value.find((o) => o.texto.toLowerCase() === (nuevo ?? '').trim().toLowerCase())
  if (hallado && hallado.categorias.size === 1 && (v.categoria_id == null || v.categoria_id === categoriaAutomatica)) {
    v.categoria_id = categoriaAutomatica = [...hallado.categorias][0]
  }
})

// Categoría nueva desde el formulario (RF-101)
const creandoCategoria = ref(false)
const nombreCategoriaNueva = ref('')
async function crearCategoria() {
  error.value = ''
  const ocupados = [...categorias.value.filter((c) => c.propia).map((c) => c.nombre), ...CATEGORIAS.flatMap((c) => [c.es, c.en])]
  try {
    const nuevoId = await repo.crearCategoria(nombreCategoriaNueva.value, ocupados)
    categorias.value = repo.categorias()
    v.categoria_id = nuevoId
    creandoCategoria.value = false
    nombreCategoriaNueva.value = ''
  } catch (e) { error.value = mensajeError(e) }
}

// Tienda: sugerencias del teclado y desplegable con el triángulo (RF-103)
const tiendasLista = computed(() => {
  if (categoria.value) return repo.tiendas(categoria.value.lista_tiendas_id).map((ti) => ti.nombre)
  return repo.todasTiendas().map((ti) => ti.nombre)
})
const verTiendas = ref(false)
function elegirTienda(nombre) { v.tienda = nombre; verTiendas.value = false }

const estatusActual = computed(() => estatus.find((e) => e.id === v.estatus_id) ?? null)

// Ocasión (RD-70, RF-102)
const alCambiarOcasion = () => {
  if (!v.ocasion) { v.quiereEvento = false; v.fecha_entrega = ''; return }
  v.ocasion_anio ??= ANIO_POR_DEFECTO
}
function alElegirEvento(si) {
  v.quiereEvento = si
  if (!si) { v.fecha_entrega = ''; return }
  if (!v.fecha_entrega) {
    if (v.ocasion === 'reyes') v.fecha_entrega = `${v.ocasion_anio}-01-06`
    else if (v.ocasion === 'papanoel') v.fecha_entrega = `${v.ocasion_anio}-12-25`
  }
}

// Reparto del precio (RF-31 a RF-33)
const precio = computed(() => leerPrecio(v.precio_centimos))
const reparto = computed(() => {
  const p = Number.isNaN(precio.value) ? null : parte(precio.value, v.asignados.length)
  return listaPersonas.value
    .filter((x) => v.asignados.includes(x.id))
    .map((x) => nombrePersona(x) + (p != null ? ` (${formatoPrecio(p)})` : ''))
    .join(', ')
})

function leerDevolucion() {
  const texto = String(v.devolucion_n ?? '').trim()
  if (!texto) return { n: null, unidad: null }
  const n = Number(texto)
  if (!Number.isInteger(n) || n < 1 || n > DEVOLUCION_MAX) return { n: NaN }
  return { n, unidad: v.devolucion_unidad || 'dias' }
}

async function guardar() {
  error.value = ''
  if (Number.isNaN(precio.value)) { error.value = t('regalo.precioNoValido'); return }
  const dev = leerDevolucion()
  if (Number.isNaN(dev.n)) { error.value = t('regalo.devolucionNoValida'); return }
  const datos = {}
  for (const col of COLUMNAS_REGALO) datos[col] = v[col]
  datos.precio_centimos = precio.value
  datos.devolucion_n = dev.n
  datos.devolucion_unidad = dev.unidad
  // Lo que depende de la ocasión se limpia si ya no aplica
  if (!v.ocasion) Object.assign(datos, { ocasion: null, ocasion_anio: null, ocasion_texto: null, fecha_entrega: null })
  else {
    datos.ocasion_texto = v.ocasion === 'otro' ? v.ocasion_texto : null
    datos.fecha_entrega = v.quiereEvento ? v.fecha_entrega || null : null
  }
  datos.fecha_llegada = v.fecha_llegada || null // se conserva aunque el estatus cambie (RD-73)
  // Si el objeto es uno de la lista, se guarda su clave para traducirlo (RF-96)
  const elegido = objetosTodos.value.find((o) => o.texto.toLowerCase() === (v.objeto ?? '').trim().toLowerCase())
  const sinCambios = existente?.objeto_clave && (v.objeto ?? '').trim() === nombreObjeto(existente)
  if (elegido) {
    const coinciden = repo.objetosTodos().filter((o) => nombreObjeto({ objeto_clave: o.clave }).toLowerCase() === elegido.texto.toLowerCase())
    const hallado = coinciden.find((o) => o.categoria_id === v.categoria_id) ?? coinciden[0]
    datos.objeto = hallado.nombre
    datos.objeto_clave = hallado.clave
  } else if (sinCambios) {
    datos.objeto = existente.objeto
    datos.objeto_clave = existente.objeto_clave
  } else {
    datos.objeto_clave = null
  }
  try {
    await repo.guardarRegalo(props.id, datos, v.asignados, categoria.value?.lista_tiendas_id)
    estado.sucio = false
    router.replace(`/persona/${v.persona_id}`)
  } catch (e) {
    error.value = mensajeError(e)
  }
}

async function borrar() {
  if (!(await confirmar(t('regalo.confirmarBorrar', { objeto: nombreObjeto(existente) })))) return // RF-28
  await repo.borrarRegalo(props.id)
  estado.sucio = false
  router.replace(`/persona/${existente.persona_id}`)
}
</script>

<template>
  <h1>{{ props.id ? t('regalo.editar') : props.clonarId ? t('regalo.copia') : t('regalo.nuevo') }}</h1>
  <p v-if="props.clonarId" class="aviso">{{ t('regalo.copiaDe') }}</p>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>

  <form class="pila formulario" @submit.prevent="guardar">
    <fieldset :disabled="!estado.escritura">
      <div v-for="c in CAMPOS_REGALO" :key="c.clave" class="campo">
        <label :for="`campo-${c.clave}`">
          <span>{{ t(`regalo.campos.${c.clave}`) }} <em v-if="c.obligatorio" class="obligatorio">*</em></span>
        </label>

        <select v-if="c.tipo === 'persona'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" required>
          <option v-for="p in listaPersonas" :key="p.id" :value="p.id">{{ nombrePersona(p) }}</option>
        </select>

        <template v-else-if="c.tipo === 'categoria'">
          <select :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada">
            <option :value="null">{{ t('comun.sinCategoria') }}</option>
            <option v-for="k in listaCategorias" :key="k.id" :value="k.id">{{ nombreCategoria(k) }}</option>
          </select>
          <button v-if="!creandoCategoria" type="button" class="boton pequeno nueva-cat" @click="creandoCategoria = true">+ {{ t('regalo.nuevaCategoria') }}</button>
          <div v-else class="fila-formulario nueva-cat">
            <input v-model="nombreCategoriaNueva" class="entrada" :placeholder="t('persona.nombreCategoria')" maxlength="40" @keydown.enter.prevent="crearCategoria" />
            <button type="button" class="boton principal pequeno" @click="crearCategoria">{{ t('comun.anadir') }}</button>
            <button type="button" class="boton pequeno" @click="creandoCategoria = false">✕</button>
          </div>
        </template>

        <template v-else-if="c.tipo === 'objeto'">
          <input :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" list="lista-objetos" autocomplete="off" required />
          <datalist id="lista-objetos"><option v-for="o in objetosTodos" :key="o.texto" :value="o.texto" /></datalist>
          <p class="ayuda">{{ t('regalo.ayudas.objeto') }}</p>
        </template>

        <template v-else-if="c.tipo === 'tienda'">
          <div class="combo">
            <input :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada sin-flecha" list="lista-tiendas" autocomplete="off" />
            <button type="button" class="triangulo" :aria-label="t('regalo.verTiendas')" :title="t('regalo.verTiendas')" @click="verTiendas = !verTiendas">▾</button>
          </div>
          <datalist id="lista-tiendas"><option v-for="ti in tiendasLista" :key="ti" :value="ti" /></datalist>
          <ul v-if="verTiendas" class="desplegable" role="listbox">
            <li v-for="ti in tiendasLista" :key="ti" role="option"><button type="button" @click="elegirTienda(ti)">{{ ti }}</button></li>
            <li v-if="!tiendasLista.length" class="secundario vacio">{{ t('ajustes.sinTiendas') }}</li>
          </ul>
          <p class="ayuda">{{ t('regalo.ayudas.tienda') }}</p>
        </template>

        <template v-else-if="c.tipo === 'estatus'">
          <select :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada">
            <option :value="null">{{ t('regalo.sinEstatus') }}</option>
            <option v-for="e in estatus" :key="e.id" :value="e.id">{{ nombreEstatus(e.clave) }}</option>
          </select>
          <!-- RD-73: la fecha prevista de llegada solo sale con «Encargado (en reparto)» -->
          <div v-if="estatusActual?.clave === 'reparto'" class="subcampo">
            <label for="campo-fecha_llegada"><span class="secundario">{{ t('regalo.campos.fecha_llegada') }}</span></label>
            <input id="campo-fecha_llegada" v-model="v.fecha_llegada" type="date" class="entrada" />
          </div>
        </template>

        <input v-else-if="c.tipo === 'precio'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada"
          inputmode="decimal" autocomplete="off" placeholder="0,00" />

        <template v-else-if="c.tipo === 'asignados'">
          <div class="asignados">
            <label v-for="p in listaPersonas" :key="p.id" class="etiqueta casilla" :class="{ marcada: v.asignados.includes(p.id) }">
              <input v-model="v.asignados" type="checkbox" :value="p.id" /> {{ nombrePersona(p) }}
            </label>
          </div>
          <p class="ayuda">{{ t('regalo.reparto') }}: {{ reparto || t('regalo.nadieAsignado') }}</p>
        </template>

        <textarea v-else-if="c.tipo === 'textoLargo'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada"
          :placeholder="t(`regalo.ayudas.${c.clave}`)" />

        <!-- Ocasión 1 + Ocasión 2 (año) y, si se quiere, la fecha de entrega (RD-70, RF-102) -->
        <template v-else-if="c.tipo === 'ocasion'">
          <div class="doble">
            <select :id="`campo-${c.clave}`" v-model="v.ocasion" class="entrada" @change="alCambiarOcasion">
              <option :value="null">{{ t('regalo.sinOcasion') }}</option>
              <option v-for="o in OCASIONES" :key="o" :value="o">{{ t(`oca.${o}`) }}</option>
            </select>
            <select v-if="v.ocasion" v-model.number="v.ocasion_anio" class="entrada anio" :aria-label="t('regalo.anio')">
              <option v-for="a in ANIOS" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
          <input v-if="v.ocasion === 'otro'" v-model="v.ocasion_texto" class="entrada" maxlength="60"
            :placeholder="t('regalo.ocasionTexto')" :aria-label="t('regalo.ocasionTexto')" />
          <p v-if="v.ocasion === 'otro'" class="ayuda">{{ t('regalo.ocasionTextoEjemplo') }}</p>
          <div v-if="v.ocasion" class="subcampo">
            <p class="pregunta">{{ t('regalo.preguntaEvento') }}</p>
            <div class="si-no">
              <label class="etiqueta casilla" :class="{ marcada: v.quiereEvento }"><input type="radio" name="evento" :checked="v.quiereEvento" @change="alElegirEvento(true)" /> {{ t('comun.si') }}</label>
              <label class="etiqueta casilla" :class="{ marcada: !v.quiereEvento }"><input type="radio" name="evento" :checked="!v.quiereEvento" @change="alElegirEvento(false)" /> {{ t('comun.no') }}</label>
            </div>
            <input v-if="v.quiereEvento" v-model="v.fecha_entrega" type="date" class="entrada" :aria-label="t('regalo.fechaEntrega')" />
          </div>
        </template>

        <select v-else-if="c.tipo === 'ticket'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada">
          <option :value="null">{{ t('regalo.sinTicket') }}</option>
          <option v-for="k in TICKETS" :key="k" :value="k">{{ t(`tic.${k}`) }}</option>
        </select>

        <!-- Plazo de devolución: un número y «día(s)» o «mes(es)» (RD-72) -->
        <template v-else-if="c.tipo === 'devolucion'">
          <div class="doble">
            <input :id="`campo-${c.clave}`" v-model="v.devolucion_n" class="entrada" type="number" inputmode="numeric" min="1" :max="DEVOLUCION_MAX" step="1" :placeholder="t('regalo.plazo')" />
            <select v-model="v.devolucion_unidad" class="entrada" :aria-label="t('regalo.unidad')">
              <option v-for="u in UNIDADES_DEVOLUCION" :key="u" :value="u">{{ t(`uni.${u}`) }}</option>
            </select>
          </div>
          <p class="ayuda">{{ t('regalo.ayudas.devolucion') }}</p>
        </template>

        <!-- Cualquier campo nuevo de tipo texto (p. ej., un enlace) se dibuja así -->
        <input v-else :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" />
      </div>
    </fieldset>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button class="boton principal ancho" :disabled="!estado.escritura">{{ t('comun.guardar') }}</button>
    <button v-if="props.id" type="button" class="boton peligro ancho" :disabled="!estado.escritura" @click="borrar">
      {{ t('regalo.borrar') }}
    </button>
  </form>
</template>

<style scoped>
fieldset { border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
.formulario { margin-top: 14px; }
.obligatorio { font-style: normal; }
.asignados { display: flex; flex-wrap: wrap; gap: 6px; max-height: 220px; overflow-y: auto; }
.casilla { cursor: pointer; min-height: 36px; }
.casilla input { accent-color: var(--rojo); margin: 0; }
.casilla.marcada { border-color: var(--rojo); }
.nueva-cat { margin-top: 6px; }
.combo { position: relative; }
.sin-flecha { padding-right: 44px; }
.sin-flecha::-webkit-calendar-picker-indicator { display: none !important; }
.triangulo { position: absolute; right: 0; top: 0; height: 100%; width: 44px; background: none; border: none; color: var(--dorado); font-size: 1.2rem; cursor: pointer; }
.desplegable { list-style: none; margin: 4px 0 0; padding: 0; max-height: 220px; overflow-y: auto; border: 1px solid var(--borde); border-radius: 10px; background: var(--superficie); }
.desplegable li + li { border-top: 1px solid var(--borde); }
.desplegable button { width: 100%; text-align: left; background: none; border: none; padding: 10px 12px; min-height: 40px; cursor: pointer; }
.desplegable button:hover { background: var(--superficie-2); }
.desplegable .vacio { padding: 10px 12px; }
.subcampo { margin-top: 8px; display: flex; flex-direction: column; gap: 6px; }
.doble { display: flex; gap: 8px; }
.doble .entrada { flex: 1; }
.doble .anio { flex: 0 0 110px; }
.pregunta { margin: 0; font-size: .92rem; }
.si-no { display: flex; gap: 8px; }
fieldset + * { margin-top: 0; }
.campo > .entrada + .entrada, .campo > .doble + .entrada { margin-top: 6px; }
</style>
