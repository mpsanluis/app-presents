<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado, LIMITE } from '../../lib/estado.js'
import { confirmar } from '../../lib/dialogo.js'
import * as repo from '../../db/repositorio.js'
import { nombrePersona, mensajeError } from '../../i18n/index.js'

const { t } = useI18n()
const lista = ref(repo.personas())
const nuevo = ref('')
const error = ref('')
const editando = ref(null)
const nombreEditado = ref('')
const recargar = () => (lista.value = repo.personas())

async function intentar(fn) {
  error.value = ''
  try { await fn(); recargar(); return true } catch (e) { error.value = mensajeError(e); return false }
}
async function anadir() {
  if (await intentar(() => repo.crearPersona(nuevo.value))) nuevo.value = ''
}
function empezarRenombrar(p) { editando.value = p.id; nombreEditado.value = p.nombre }
async function renombrar(p) {
  if (await intentar(() => repo.renombrarPersona(p.id, nombreEditado.value))) editando.value = null
}
async function borrar(p) {
  const e = repo.efectosBorrarPersona(p.id) // RF-51
  const texto = e.regalos || e.gustos || e.asignaciones
    ? t('ajustes.confirmarBorrarPersonaDatos', { nombre: p.nombre, ...e })
    : t('ajustes.confirmarBorrarPersona', { nombre: p.nombre })
  if (await confirmar(texto)) await intentar(() => repo.borrarPersona(p.id))
}
</script>

<template>
  <h1>{{ t('ajustes.personasTitulo') }} <span class="secundario">{{ t('ajustes.capacidad', { n: lista.length, max: LIMITE }) }}</span></h1>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>

  <form v-if="estado.escritura" class="fila-formulario nuevo" @submit.prevent="anadir">
    <input v-model="nuevo" class="entrada" :placeholder="t('ajustes.nuevaPersona')" maxlength="40" />
    <button class="boton principal" :disabled="lista.length >= LIMITE">{{ t('comun.anadir') }}</button>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>

  <ul class="lista">
    <li v-for="p in lista" :key="p.id">
      <template v-if="editando === p.id">
        <input v-model="nombreEditado" class="entrada crece" maxlength="40" @keyup.enter="renombrar(p)" />
        <button class="boton pequeno principal" @click="renombrar(p)">{{ t('comun.guardar') }}</button>
        <button class="boton pequeno" @click="editando = null">✕</button>
      </template>
      <template v-else>
        <span class="crece">{{ nombrePersona(p) }}</span>
        <template v-if="estado.escritura && !p.es_yo">
          <button class="boton pequeno" @click="empezarRenombrar(p)">{{ t('comun.renombrar') }}</button>
          <button class="boton pequeno peligro" @click="borrar(p)">{{ t('comun.borrar') }}</button>
        </template>
      </template>
    </li>
  </ul>
</template>

<style scoped>
.nuevo { margin: 14px 0 8px; }
.lista { margin-top: 12px; }
</style>
