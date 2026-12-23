<script setup>
// Grupos de personas: los de serie y los propios (RF-107, RD-72).
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado, LIMITE } from '../../lib/estado.js'
import { confirmar } from '../../lib/dialogo.js'
import * as repo from '../../db/repositorio.js'
import { nombreGrupo, mensajeError } from '../../i18n/index.js'

const { t, locale } = useI18n()
const lista = ref(repo.grupos())
const nuevo = ref('')
const editando = ref(null)
const nombreEditado = ref('')
const error = ref('')
const conteo = (g) => repo.personasDelGrupo(g.id)
const ocupados = (salvo = null) => computed(() => lista.value.filter((g) => g.id !== salvo).flatMap((g) => (g.clave ? [t('grp.' + g.clave)] : [g.nombre])))
const refrescar = () => { lista.value = repo.grupos() }

async function anadir() {
  error.value = ''
  try {
    await repo.crearGrupo(nuevo.value, [...ocupados().value, 'Family', 'Familia', 'Friends', 'Amistades', 'Coworkers', 'Compañeros de trabajo'])
    nuevo.value = ''
    refrescar()
  } catch (e) { error.value = mensajeError(e) }
}
function editar(g) { editando.value = g.id; nombreEditado.value = g.nombre }
async function guardar(g) {
  error.value = ''
  try {
    await repo.renombrarGrupo(g.id, nombreEditado.value, ocupados(g.id).value)
    editando.value = null
    refrescar()
  } catch (e) { error.value = mensajeError(e) }
}
async function borrar(g) {
  error.value = ''
  const n = conteo(g)
  const aviso = n ? t('ajustes.confirmarBorrarGrupo', { nombre: g.nombre, n }) : t('ajustes.confirmarBorrarGrupo', { nombre: g.nombre, n: 0 })
  if (!(await confirmar(aviso))) return
  await repo.borrarGrupo(g.id)
  refrescar()
}
</script>

<template>
  <h1>{{ t('ajustes.gruposTitulo') }}</h1>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>
  <form v-if="estado.escritura" class="fila-formulario nuevo" @submit.prevent="anadir">
    <input v-model="nuevo" class="entrada" :placeholder="t('ajustes.nuevoGrupo')" maxlength="40" />
    <button class="boton principal" :disabled="lista.length >= LIMITE">{{ t('comun.anadir') }}</button>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
  <ul class="lista">
    <li v-for="g in lista" :key="g.id" :data-locale="locale">
      <template v-if="editando === g.id">
        <input v-model="nombreEditado" class="entrada crece" maxlength="40" @keyup.enter="guardar(g)" />
        <button class="boton pequeno principal" @click="guardar(g)">{{ t('comun.guardar') }}</button>
      </template>
      <template v-else>
        <span class="crece">{{ nombreGrupo(g) }} <span class="secundario">· {{ t('ajustes.personasEnGrupo', { n: conteo(g) }) }}</span></span>
        <span v-if="!g.propio" class="secundario">{{ t('ajustes.gruposDeSerie') }}</span>
        <template v-else-if="estado.escritura">
          <button class="boton pequeno" @click="editar(g)">{{ t('comun.editar') }}</button>
          <button class="boton pequeno peligro" @click="borrar(g)">{{ t('comun.borrar') }}</button>
        </template>
      </template>
    </li>
  </ul>
</template>
