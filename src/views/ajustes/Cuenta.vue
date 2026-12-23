<script setup>
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { estado } from '../../lib/estado.js'
import { olvidarSesion } from '../../lib/sesion.js'

const { t } = useI18n()
const router = useRouter()
function salir() { // RF-03
  olvidarSesion()
  Object.assign(estado, { usuarioId: null, usuarioNombre: '', escritura: false })
  router.replace('/login')
}
</script>

<template>
  <h1>{{ t('ajustes.cuentaTitulo') }}</h1>
  <div class="tarjeta cuenta">
    <span class="secundario">{{ t('ajustes.usuarioActual') }}</span>
    <strong>{{ estado.usuarioNombre }}</strong>
  </div>
  <button class="boton peligro ancho" @click="salir">{{ t('ajustes.cerrarSesion') }}</button>
</template>

<style scoped>
.cuenta { display: flex; flex-direction: column; gap: 4px; margin: 14px 0; }
</style>
