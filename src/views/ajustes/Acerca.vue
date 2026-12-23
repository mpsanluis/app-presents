<script setup>
import { useI18n } from 'vue-i18n'
import { mostrarNovedades } from '../../lib/novedades.js'
const { t } = useI18n()
const version = __APP_VERSION__ // RF-81
</script>

<template>
  <h1>{{ t('ajustes.acercaTitulo') }}</h1>
  <div class="tarjeta acerca">
    <div class="logo">🎁</div>
    <strong>{{ t('app.titulo') }}</strong>
    <span class="secundario">{{ t('ajustes.version', { v: version }) }}</span>
    <p>{{ t('ajustes.acercaTexto') }}</p>
    <button class="boton" @click="mostrarNovedades(true)">{{ t('ajustes.verNovedades') }}</button>
    <a href="https://github.com/mpsanluis/app-presents" target="_blank" rel="noopener">github.com/mpsanluis/app-presents</a>
  </div>
</template>

<style scoped>
.acerca { margin-top: 14px; text-align: center; display: flex; flex-direction: column; gap: 6px; align-items: center; }
.logo { font-size: 48px; }
</style>
