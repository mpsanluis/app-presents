<script setup>
// Descargar el círculo de personas precargado (RF-70 a RF-73, RF-106).
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado } from '../../lib/estado.js'
import { descifrar } from '../../lib/cripto.js'
import { cargarFamilia } from '../../db/repositorio.js'
import { mensajeError } from '../../i18n/index.js'
import CIRCULOS from '../../data/familias.json'

const { t } = useI18n()
const palabra = ref('')
const error = ref('')
const exito = ref('')
const ocupado = ref(false)
const circulo = ref(null) // contenido ya descifrado, a la espera de saber quién es el usuario
const soy = ref(false)
const quien = ref('')

// Paso 1: la palabra clave descifra los datos de su círculo
async function comprobar() {
  error.value = ''
  exito.value = ''
  ocupado.value = true
  try {
    let encontrado = null
    for (const paquete of CIRCULOS) {
      encontrado = await descifrar(palabra.value, paquete)
      if (encontrado) break
    }
    if (!encontrado) { error.value = t('ajustes.circuloIncorrecta'); return }
    circulo.value = encontrado
    soy.value = false
    quien.value = ''
  } finally {
    ocupado.value = false
  }
}

// Paso 2: ¿es el usuario alguien de este círculo? (RF-106)
async function cargar() {
  error.value = ''
  ocupado.value = true
  try {
    const r = await cargarFamilia(circulo.value, soy.value ? quien.value : null)
    exito.value = t('ajustes.circuloCargado', r)
    circulo.value = null
    palabra.value = ''
  } catch (e) {
    error.value = mensajeError(e)
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <h1>{{ t('ajustes.circuloTitulo') }}</h1>
  <p class="secundario">{{ t('ajustes.circuloExplicacion') }}</p>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>

  <form v-if="!circulo" class="pila" @submit.prevent="comprobar">
    <label class="campo">
      <span>{{ t('ajustes.palabraClave') }}</span>
      <input v-model="palabra" class="entrada" type="password" autocomplete="off" :disabled="!estado.escritura" required />
    </label>
    <button class="boton principal ancho" :disabled="!estado.escritura || ocupado">{{ ocupado ? t('ajustes.cargando') : t('comun.continuar') }}</button>
  </form>

  <form v-else class="pila" @submit.prevent="cargar">
    <h2>{{ t('ajustes.circuloPregunta') }}</h2>
    <label class="etiqueta casilla" :class="{ marcada: !soy }"><input v-model="soy" type="radio" :value="false" /> {{ t('ajustes.circuloNoSoy') }}</label>
    <label class="etiqueta casilla" :class="{ marcada: soy }"><input v-model="soy" type="radio" :value="true" /> {{ t('ajustes.circuloSoy') }}</label>
    <select v-if="soy" v-model="quien" class="entrada" required :aria-label="t('ajustes.elegirQuienEres')">
      <option value="" disabled>{{ t('ajustes.elegirQuienEres') }}</option>
      <option v-for="n in circulo.personas" :key="n" :value="n">{{ n }}</option>
    </select>
    <p v-if="soy" class="ayuda">{{ t('ajustes.circuloAyuda') }}</p>
    <button class="boton principal ancho" :disabled="ocupado">{{ ocupado ? t('ajustes.cargando') : t('ajustes.cargar') }}</button>
  </form>

  <p v-if="error" class="error" role="alert">{{ error }}</p>
  <p v-if="exito" class="exito" role="status">{{ exito }}</p>
</template>

<style scoped>
.casilla { cursor: pointer; min-height: 40px; display: flex; }
.casilla input { accent-color: var(--rojo); margin: 0; }
.casilla.marcada { border-color: var(--rojo); }
</style>
