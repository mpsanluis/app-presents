<script setup>
import { useRoute } from 'vue-router'
import BarraSuperior from './components/BarraSuperior.vue'
import Dialogo from './components/Dialogo.vue'
import { estado } from './lib/estado.js'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const route = useRoute()
</script>

<template>
  <div class="marco">
    <BarraSuperior v-if="estado.usuarioId && !route.meta.publica" />
    <main class="contenido">
      <RouterView :key="route.fullPath" />
    </main>
    <Dialogo />
    <!-- Aviso de versión nueva (RF-113) -->
    <div v-if="estado.versionNueva" class="version-nueva" role="status">
      <span>{{ t('version.nueva') }}</span>
      <button class="boton principal pequeno" @click="estado.actualizar?.()">{{ t('version.actualizar') }}</button>
    </div>
  </div>
</template>

<style scoped>
.version-nueva {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 25; max-width: 480px; margin: 0 auto; display: flex; gap: 10px;
  align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--superficie-2);
  border-top: 2px solid var(--dorado);
}
</style>
