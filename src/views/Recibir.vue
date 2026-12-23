<script setup>
// Recibir un regalo compartido por enlace: se pregunta quién es cada persona (RF-117).
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { decodificar } from '../lib/enlace.js'
import { estado } from '../lib/estado.js'
import * as repo from '../db/repositorio.js'
import { nombreObjeto, nombrePersona, nombreCategoria, mensajeError, formatoPrecio } from '../i18n/index.js'
import { CATEGORIAS } from '../data/catalogo.js'

const props = defineProps({ codigo: { type: String, default: '' } })
const { t } = useI18n()
const router = useRouter()
const datos = decodificar(props.codigo)
const error = ref(datos ? '' : t('errores.enlaceNoValido'))
const hecho = ref(null)
const personas = ref(repo.personas())

// Las personas que aparecen en el regalo (la del remitente «Yo» se llama como el remitente)
const claveRef = (r) => (r.yo ? '@yo' : r.n)
const nombreRef = (r) => (r.yo ? datos.de : r.n)
const refs = datos ? [datos.para, ...datos.pagan].filter((r, i, a) => a.findIndex((x) => claveRef(x) === claveRef(r)) === i) : []
// Elección inicial: la persona de tu lista con el mismo nombre, o «crear nueva»
const eleccion = ref(Object.fromEntries(refs.map((r) => {
  const igual = personas.value.find((p) => !p.es_yo && p.nombre.toLowerCase() === nombreRef(r).toLowerCase())
  return [claveRef(r), igual ? igual.id : 'nueva']
})))

const objetoTexto = computed(() => (datos ? nombreObjeto({ objeto: datos.objeto, objeto_clave: datos.objeto_clave }) : ''))

async function resolverPersona(r) {
  const e = eleccion.value[claveRef(r)]
  if (e !== 'nueva') return e
  const nombre = nombreRef(r)
  const ya = repo.personas().find((p) => !p.es_yo && p.nombre.toLowerCase() === nombre.toLowerCase())
  return ya ? ya.id : repo.crearPersona(nombre)
}

async function categoriaId() {
  const c = datos.categoria
  if (!c) return null
  const todas = repo.categorias()
  if (c.clave) return todas.find((x) => x.clave === c.clave)?.id ?? null
  const propia = todas.find((x) => x.propia && x.nombre.toLowerCase() === c.nombre.toLowerCase())
  if (propia) return propia.id
  const ocupados = [...todas.filter((x) => x.propia).map((x) => x.nombre), ...CATEGORIAS.flatMap((x) => [x.es, x.en])]
  return repo.crearCategoria(c.nombre, ocupados)
}

async function anadir() {
  error.value = ''
  try {
    const mapa = {}
    for (const r of refs) mapa[claveRef(r)] = await resolverPersona(r)
    const cat = await categoriaId()
    const est = repo.estatus().find((x) => x.clave === datos.estatus)
    const lista = cat ? repo.categorias().find((x) => x.id === cat)?.lista_tiendas_id : null
    const campos = {
      persona_id: mapa[claveRef(datos.para)], objeto: datos.objeto, objeto_clave: datos.objeto_clave ?? null,
      descripcion: datos.descripcion, tienda: datos.tienda, categoria_id: cat, estatus_id: est?.id ?? repo.estatus()[0].id,
      precio_centimos: datos.precio_centimos, ocasion: datos.ocasion, ocasion_anio: datos.ocasion_anio, ocasion_texto: datos.ocasion_texto,
      fecha_entrega: datos.fecha_entrega, ticket: datos.ticket, devolucion_n: datos.devolucion_n, devolucion_unidad: datos.devolucion_unidad,
      fecha_llegada: datos.fecha_llegada,
    }
    const asignados = [...new Set(datos.pagan.map((r) => mapa[claveRef(r)]))]
    await repo.guardarRegalo(null, campos, asignados, lista)
    hecho.value = campos.persona_id
  } catch (e) { error.value = mensajeError(e) }
}
</script>

<template>
  <h1>{{ t('recibir.titulo') }}</h1>
  <p v-if="error && !datos" class="error" role="alert">{{ error }}</p>
  <template v-else-if="datos">
    <div class="tarjeta pila">
      <p>{{ t('recibir.de', { de: datos.de }) }}</p>
      <strong class="objeto">🎁 {{ objetoTexto }}</strong>
      <span v-if="datos.descripcion" class="secundario">{{ datos.descripcion }}</span>
      <span v-if="datos.precio_centimos != null" class="secundario">{{ t('recibir.precio') }}: {{ formatoPrecio(datos.precio_centimos) }}</span>
    </div>

    <template v-if="!hecho">
      <p v-if="!estado.escritura" class="aviso">{{ t('recibir.soloEscritura') }}</p>
      <div class="pila elecciones">
        <label v-for="r in refs" :key="claveRef(r)" class="campo">
          <span>{{ r.yo ? t('recibir.elYoDe', { nombre: datos.de }) : t('recibir.quienEs', { nombre: r.n }) }}</span>
          <select v-model="eleccion[claveRef(r)]" class="entrada">
            <option v-for="p in personas" :key="p.id" :value="p.id">{{ nombrePersona(p) }}</option>
            <option value="nueva">{{ t('recibir.crearNueva', { nombre: nombreRef(r) }) }}</option>
          </select>
        </label>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="boton principal ancho" :disabled="!estado.escritura" @click="anadir">{{ t('recibir.anadir') }}</button>
    </template>
    <template v-else>
      <p class="exito" role="status">{{ t('recibir.anadido') }}</p>
      <button class="boton principal ancho" @click="router.replace(`/persona/${hecho}`)">{{ t('recibir.verlo') }}</button>
    </template>
  </template>
</template>

<style scoped>
.objeto { font-size: 1.2rem; }
.elecciones { margin: 14px 0; }
</style>
