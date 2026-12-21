<script setup>
import { useRoute } from 'vue-router'
import BarraSuperior from './components/BarraSuperior.vue'
import Dialogo from './components/Dialogo.vue'
import { estado } from './lib/estado.js'

const route = useRoute()
</script>

<template>
  <div class="marco">
    <BarraSuperior v-if="estado.usuarioId && !route.meta.publica" />
    <main class="contenido">
      <RouterView :key="route.fullPath" />
    </main>
    <Dialogo />
  </div>
</template>
