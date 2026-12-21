<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado, LIMITE } from '../../lib/estado.js'
import { confirmar } from '../../lib/dialogo.js'
import * as repo from '../../db/repositorio.js'
import { nombreCategoria, ordenar, mensajeError } from '../../i18n/index.js'

const { t, locale } = useI18n()
const categorias = repo.categorias()
const ordenadas = computed(() => (locale.value, ordenar(categorias, nombreCategoria)))
const categoriaId = ref(ordenadas.value[0]?.id)
const categoria = computed(() => categorias.find((c) => c.id === categoriaId.value))
const version = ref(0)
const lista = computed(() => (version.value, categoria.value ? repo.tiendas(categoria.value.lista_tiendas_id) : []))
const compartida = computed(() => categorias.some((c) => c.id !== categoria.value?.id && c.lista_tiendas_id === categoria.value?.lista_tiendas_id))
const nuevo = ref('')
const error = ref('')

async function anadir() {
  error.value = ''
  try {
    await repo.crearTienda(categoria.value.lista_tiendas_id, nuevo.value)
    nuevo.value = ''
    version.value++
  } catch (e) { error.value = mensajeError(e) }
}
async function borrar(ti) {
  if (!(await confirmar(t('ajustes.confirmarBorrarTienda', { nombre: ti.nombre })))) return
  await repo.borrarTienda(ti.id)
  version.value++
}
</script>

<template>
  <h1>{{ t('ajustes.tiendasTitulo') }}</h1>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>

  <label class="campo selector">
    <span>{{ t('ajustes.elegirCategoria') }}</span>
    <select v-model="categoriaId" class="entrada" @change="error = ''">
      <option v-for="c in ordenadas" :key="c.id" :value="c.id">{{ nombreCategoria(c) }}</option>
    </select>
  </label>
  <p v-if="compartida" class="secundario">{{ t('ajustes.tiendasCompartidas') }}</p>

  <form v-if="estado.escritura" class="fila-formulario nuevo" @submit.prevent="anadir">
    <input v-model="nuevo" class="entrada" :placeholder="t('ajustes.nuevaTienda')" maxlength="60" />
    <button class="boton principal" :disabled="lista.length >= LIMITE">{{ t('comun.anadir') }}</button>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>

  <p class="secundario">{{ t('ajustes.capacidad', { n: lista.length, max: LIMITE }) }}</p>
  <p v-if="!lista.length" class="secundario">{{ t('ajustes.sinTiendas') }}</p>
  <ul v-else class="lista">
    <li v-for="ti in lista" :key="ti.id">
      <span class="crece">{{ ti.nombre }}</span>
      <button v-if="estado.escritura" class="boton pequeno peligro" @click="borrar(ti)">{{ t('comun.borrar') }}</button>
    </li>
  </ul>
</template>

<style scoped>
.selector { margin: 14px 0 6px; }
.nuevo { margin: 10px 0 8px; }
</style>
