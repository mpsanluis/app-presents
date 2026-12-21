<script setup>
// Formulario de regalo (RI-05). Los campos salen de src/regalo/campos.js (RNF-10).
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CAMPOS_REGALO } from '../regalo/campos.js'
import { estado } from '../lib/estado.js'
import { confirmar } from '../lib/dialogo.js'
import * as repo from '../db/repositorio.js'
import {
  nombrePersona, nombreCategoria, nombreObjeto, nombreEstatus, ordenar,
  formatoPrecio, leerPrecio, parte, mensajeError,
} from '../i18n/index.js'

const props = defineProps({ id: { type: Number, default: null }, personaId: { type: Number, default: null } })
const { t, locale } = useI18n()
const router = useRouter()

const existente = props.id ? repo.regalo(props.id) : null
const personas = repo.personas()
const categorias = repo.categorias()
const estatus = repo.estatus()
const yo = personas.find((p) => p.es_yo)

// Valores del formulario: una entrada por campo de la lista
const v = reactive({})
for (const c of CAMPOS_REGALO) v[c.clave] = existente?.[c.clave] ?? null
if (existente) {
  v.objeto = nombreObjeto(existente)
  v.precio_centimos = existente.precio_centimos != null ? (existente.precio_centimos / 100).toFixed(2) : ''
  v.asignados = existente.asignados.map((a) => a.id)
} else {
  v.persona_id = props.personaId
  v.asignados = yo ? [yo.id] : [] // RF-30: «Yo» por defecto
}
const error = ref('')

// «Yo» primero y el resto por orden alfabético
const listaPersonas = computed(() => (locale.value, [...personas.filter((p) => p.es_yo), ...ordenar(personas.filter((p) => !p.es_yo), nombrePersona)]))
const listaCategorias = computed(() => (locale.value, ordenar(categorias, nombreCategoria)))
const categoria = computed(() => categorias.find((c) => c.id === v.categoria_id) ?? null)
// RF-21: Objeto y Tienda muestran solo los de la categoría elegida
const objetosCategoria = computed(() => {
  locale.value
  if (!categoria.value) return []
  return ordenar(repo.objetos(categoria.value.id).map((o) => ({ ...o, texto: nombreObjeto({ objeto_clave: o.clave }) })), (o) => o.texto)
})
const tiendasCategoria = computed(() => (categoria.value ? repo.tiendas(categoria.value.lista_tiendas_id) : []))

// Reparto del precio (RF-31 a RF-33)
const precio = computed(() => leerPrecio(v.precio_centimos))
const reparto = computed(() => {
  const p = Number.isNaN(precio.value) ? null : parte(precio.value, v.asignados.length)
  return listaPersonas.value
    .filter((x) => v.asignados.includes(x.id))
    .map((x) => nombrePersona(x) + (p != null ? ` (${formatoPrecio(p)})` : ''))
    .join(', ')
})

async function guardar() {
  error.value = ''
  if (Number.isNaN(precio.value)) { error.value = t('regalo.precioNoValido'); return }
  const datos = {}
  for (const c of CAMPOS_REGALO) if (c.tipo !== 'asignados') datos[c.clave] = v[c.clave]
  datos.precio_centimos = precio.value
  // Si el objeto es uno de la lista, se guarda su clave para traducirlo (RF-96)
  const elegido = objetosCategoria.value.find((o) => o.texto.toLowerCase() === (v.objeto ?? '').trim().toLowerCase())
  const sinCambios = existente?.objeto_clave && (v.objeto ?? '').trim() === nombreObjeto(existente)
  datos.objeto = elegido ? elegido.nombre : sinCambios ? existente.objeto : v.objeto
  datos.objeto_clave = elegido ? elegido.clave : sinCambios ? existente.objeto_clave : null
  try {
    await repo.guardarRegalo(props.id, datos, v.asignados, categoria.value?.lista_tiendas_id)
    router.replace(`/persona/${v.persona_id}`)
  } catch (e) {
    error.value = mensajeError(e)
  }
}

async function borrar() {
  if (!(await confirmar(t('regalo.confirmarBorrar', { objeto: nombreObjeto(existente) })))) return // RF-28
  await repo.borrarRegalo(props.id)
  router.replace(`/persona/${existente.persona_id}`)
}
</script>

<template>
  <h1>{{ existente ? t('regalo.editar') : t('regalo.nuevo') }}</h1>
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

        <select v-else-if="c.tipo === 'categoria'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada">
          <option :value="null">{{ t('comun.sinCategoria') }}</option>
          <option v-for="k in listaCategorias" :key="k.id" :value="k.id">{{ nombreCategoria(k) }}</option>
        </select>

        <template v-else-if="c.tipo === 'objeto'">
          <input :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" list="lista-objetos" autocomplete="off" required />
          <datalist id="lista-objetos"><option v-for="o in objetosCategoria" :key="o.id" :value="o.texto" /></datalist>
          <p class="ayuda">{{ t('regalo.ayudas.objeto') }}</p>
        </template>

        <template v-else-if="c.tipo === 'tienda'">
          <input :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" list="lista-tiendas" autocomplete="off" />
          <datalist id="lista-tiendas"><option v-for="ti in tiendasCategoria" :key="ti.id" :value="ti.nombre" /></datalist>
          <p class="ayuda">{{ t('regalo.ayudas.tienda') }}</p>
        </template>

        <select v-else-if="c.tipo === 'estatus'" :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada">
          <option :value="null">{{ t('regalo.sinEstatus') }}</option>
          <option v-for="e in estatus" :key="e.id" :value="e.id">{{ nombreEstatus(e.clave) }}</option>
        </select>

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

        <!-- Cualquier campo nuevo de tipo texto (p. ej., un enlace) se dibuja así -->
        <input v-else :id="`campo-${c.clave}`" v-model="v[c.clave]" class="entrada" />
      </div>
    </fieldset>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button class="boton principal ancho" :disabled="!estado.escritura">{{ t('comun.guardar') }}</button>
    <button v-if="existente" type="button" class="boton peligro ancho" :disabled="!estado.escritura" @click="borrar">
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
</style>
