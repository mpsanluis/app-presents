<script setup>
// Etiqueta que sigue al dedo mientras se arrastra un perfil o un regalo.
defineProps({ estado: { type: Object, required: true } })
</script>

<template>
  <div v-if="estado.activo" class="fantasma" :style="{ left: estado.x + 'px', top: estado.y + 'px' }">{{ estado.etiqueta }}</div>
</template>

<style scoped>
.fantasma {
  position: fixed; z-index: 30; pointer-events: none; transform: translate(-50%, -120%);
  background: var(--dorado); color: #1b1608; font-weight: 600; padding: 8px 14px; border-radius: 999px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, .5); max-width: 70vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
</style>
