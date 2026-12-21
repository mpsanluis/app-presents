<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { estado } from '../../lib/estado.js'
import { descifrar } from '../../lib/cripto.js'
import { cargarFamilia } from '../../db/repositorio.js'
import { mensajeError } from '../../i18n/index.js'
import FAMILIAS from '../../data/familias.json'

const { t } = useI18n()
const palabra = ref('')
const error = ref('')
const exito = ref('')
const ocupado = ref(false)

// RF-70 a RF-73: la palabra clave descifra los datos de su familia
async function cargar() {
  error.value = ''
  exito.value = ''
  ocupado.value = true
  try {
    let familia = null
    for (const paquete of FAMILIAS) {
      familia = await descifrar(palabra.value, paquete)
      if (familia) break
    }
    if (!familia) { error.value = t('ajustes.familiaIncorrecta'); return }
    const r = await cargarFamilia(familia)
    exito.value = t('ajustes.familiaCargada', r)
    palabra.value = ''
  } catch (e) {
    error.value = mensajeError(e)
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <h1>{{ t('ajustes.familiaTitulo') }}</h1>
  <p class="secundario">{{ t('ajustes.familiaExplicacion') }}</p>
  <p v-if="!estado.escritura" class="aviso">{{ t('ajustes.soloEscritura') }}</p>
  <form class="pila" @submit.prevent="cargar">
    <label class="campo">
      <span>{{ t('ajustes.palabraClave') }}</span>
      <input v-model="palabra" class="entrada" type="password" autocomplete="off" :disabled="!estado.escritura" required />
    </label>
    <button class="boton principal ancho" :disabled="!estado.escritura || ocupado">{{ ocupado ? t('ajustes.cargando') : t('ajustes.cargar') }}</button>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
  <p v-if="exito" class="exito" role="status">{{ exito }}</p>
</template>
