<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado } from '../lib/estado.js'
import { confirmar } from '../lib/dialogo.js'
import { borrarTodosMisDatos, restablecerListas } from '../db/repositorio.js'

const { t } = useI18n()
const mensaje = ref('')

// Menú de Ajustes (RI-06)
const enlaces = [
  ['circulo', '/ajustes/circulo', '👥'],
  ['personas', '/ajustes/personas', '🧑'],
  ['grupos', '/ajustes/grupos', '🗂️'],
  ['categorias', '/ajustes/categorias', '🏷️'],
  ['tiendas', '/ajustes/tiendas', '🏬'],
]

async function borrarDatos() {
  if (!(await confirmar(t('ajustes.confirmarBorrarDatos')))) return // RF-80
  await borrarTodosMisDatos()
  mensaje.value = t('ajustes.datosBorrados')
}
async function restablecer() {
  if (!(await confirmar(t('ajustes.confirmarRestablecer')))) return // RF-64
  await restablecerListas()
  mensaje.value = t('ajustes.listasRestablecidas')
}
</script>

<template>
  <h1>{{ t('ajustes.titulo') }}</h1>
  <p class="aviso aviso-datos">{{ t('ajustes.avisoDatos') }}</p>

  <ul class="lista">
    <li v-for="[clave, ruta, icono] in enlaces" :key="clave">
      <RouterLink :to="ruta" class="fila"><span>{{ icono }}&nbsp; {{ t(`ajustes.${clave}`) }}</span><span class="secundario">›</span></RouterLink>
    </li>
    <li>
      <button class="fila-boton" :disabled="!estado.escritura" @click="borrarDatos">🗑️&nbsp; {{ t('ajustes.borrarDatos') }}</button>
    </li>
    <li>
      <button class="fila-boton" :disabled="!estado.escritura" @click="restablecer">↺&nbsp; {{ t('ajustes.restablecer') }}</button>
    </li>
    <li>
      <RouterLink to="/ajustes/cuenta" class="fila"><span>👤&nbsp; {{ t('ajustes.cuenta') }}</span><span class="secundario">›</span></RouterLink>
    </li>
    <li>
      <RouterLink to="/ajustes/manual" class="fila"><span>📖&nbsp; {{ t('ajustes.manual') }}</span><span class="secundario">›</span></RouterLink>
    </li>
    <li>
      <RouterLink to="/ajustes/acerca" class="fila"><span>ℹ️&nbsp; {{ t('ajustes.acerca') }}</span><span class="secundario">›</span></RouterLink>
    </li>
  </ul>
  <p v-if="!estado.escritura" class="secundario nota">{{ t('ajustes.soloEscritura') }}</p>
  <p v-if="mensaje" class="exito nota" role="status">{{ mensaje }}</p>
</template>

<style scoped>
.aviso-datos { margin: 14px 0; }
.fila-boton { background: none; border: none; text-align: left; width: 100%; padding: 0; cursor: pointer; min-height: 32px; }
.fila-boton:disabled { opacity: .45; cursor: not-allowed; }
.nota { margin-top: 10px; }
</style>
