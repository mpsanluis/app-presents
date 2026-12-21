<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado, LIMITE } from '../../lib/estado.js'
import { confirmar, avisar } from '../../lib/dialogo.js'
import * as repo from '../../db/repositorio.js'
import { CATEGORIAS } from '../../data/catalogo.js'
import { nombreCategoria, nombreObjeto, nombrePersona, ordenar, mensajeError } from '../../i18n/index.js'

const { t, locale } = useI18n()
const lista = ref(repo.categorias())
const ordenada = computed(() => (locale.value, ordenar(lista.value, nombreCategoria)))
const nuevo = ref('')
const error = ref('')

async function anadir() {
  error.value = ''
  // No puede repetir el nombre de ninguna otra categoría, en ningún idioma
  const ocupados = [...lista.value.filter((c) => c.propia).map((c) => c.nombre), ...CATEGORIAS.flatMap((c) => [c.es, c.en])]
  try {
    await repo.crearCategoria(nuevo.value, ocupados)
    nuevo.value = ''
    lista.value = repo.categorias()
  } catch (e) { error.value = mensajeError(e) }
}
async function borrar(c) {
  error.value = ''
  const usos = repo.usosCategoria(c.id)
  if (usos.regalos.length || usos.gustos.length) { // RF-62
    const detalle = [
      ...usos.regalos.map((r) => `🎁 ${nombreObjeto(r)} → ${nombrePersona({ nombre: r.persona, es_yo: r.es_yo })}`),
      ...usos.gustos.map((g) => `♥ ${nombrePersona({ nombre: g.persona, es_yo: g.es_yo })}`),
    ]
    await avisar(t('errores.categoriaEnUso'), detalle)
    return
  }
  if (!(await confirmar(t('ajustes.confirmarBorrarCategoria', { nombre: c.nombre })))) return
  try { await repo.borrarCategoria(c.id); lista.value = repo.categorias() } catch (e) { error.value = mensajeError(e) }
}
</script>

<template>
  <h1>{{ t('ajustes.categoriasTitulo') }} <span class="secundario">{{ t('ajustes.capacidad', { n: lista.length, max: LIMITE }) }}</span></h1>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>

  <form v-if="estado.escritura" class="fila-formulario nuevo" @submit.prevent="anadir">
    <input v-model="nuevo" class="entrada" :placeholder="t('ajustes.nuevaCategoria')" maxlength="40" />
    <button class="boton principal" :disabled="lista.length >= LIMITE">{{ t('comun.anadir') }}</button>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>

  <ul class="lista">
    <li v-for="c in ordenada" :key="c.id">
      <span class="crece">{{ nombreCategoria(c) }}</span>
      <span v-if="!c.propia" class="secundario">{{ t('ajustes.prefijada') }}</span>
      <button v-else-if="estado.escritura" class="boton pequeno peligro" @click="borrar(c)">{{ t('comun.borrar') }}</button>
    </li>
  </ul>
</template>

<style scoped>
.nuevo { margin: 14px 0 8px; }
.lista { margin-top: 12px; }
</style>
