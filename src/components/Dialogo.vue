<script setup>
import { useI18n } from 'vue-i18n'
import { dialogo, cerrarDialogo } from '../lib/dialogo.js'
const { t } = useI18n()
</script>

<template>
  <div v-if="dialogo.abierto" class="velo" @click.self="cerrarDialogo(false)">
    <div class="caja tarjeta" role="dialog" aria-modal="true">
      <p>{{ dialogo.texto }}</p>
      <ul v-if="dialogo.detalle.length" class="secundario">
        <li v-for="(d, i) in dialogo.detalle" :key="i">{{ d }}</li>
      </ul>
      <div class="botones">
        <button v-if="dialogo.confirmar" class="boton" @click="cerrarDialogo(false)">{{ t('comun.cancelar') }}</button>
        <button class="boton principal" @click="cerrarDialogo(true)">{{ t('comun.aceptar') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.velo { position: fixed; inset: 0; background: rgba(0, 0, 0, .6); display: grid; place-items: center; padding: 20px; z-index: 20; }
.caja { width: 100%; max-width: 380px; }
.caja p { margin: 0 0 12px; line-height: 1.4; }
.botones { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
</style>
