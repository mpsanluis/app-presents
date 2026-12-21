<script setup>
// Banderas dibujadas en SVG (Windows no muestra las banderas emoji)
defineProps({ idioma: { type: String, required: true } })
</script>

<template>
  <svg v-if="idioma === 'es'" viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">
    <rect width="30" height="20" fill="#AA151B" />
    <rect y="5" width="30" height="10" fill="#F1BF00" />
  </svg>
  <svg v-else viewBox="0 0 38 20" width="30" height="20" aria-hidden="true">
    <rect width="38" height="20" fill="#fff" />
    <g fill="#B22234">
      <rect v-for="i in 7" :key="i" :y="(i - 1) * 3.077" width="38" height="1.538" />
    </g>
    <rect width="15.2" height="10.77" fill="#3C3B6E" />
  </svg>
</template>
