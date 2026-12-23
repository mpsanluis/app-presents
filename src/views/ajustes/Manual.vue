<script setup>
import { useI18n } from 'vue-i18n'
import { MANUAL } from '../../data/manual.js'
const { t, locale } = useI18n()
</script>

<template>
  <h1>{{ t('ajustes.manualTitulo') }}</h1>
  <section v-for="c in MANUAL[locale] ?? MANUAL.es" :key="c.titulo" class="tarjeta capitulo">
    <h2>{{ c.icono }} {{ c.titulo }}</h2>
    <p v-for="(p, i) in c.texto" :key="i">{{ p }}</p>
  </section>
</template>

<style scoped>
.capitulo { margin-bottom: 12px; }
.capitulo h2 { margin-top: 0; color: var(--dorado); font-size: 1.1rem; }
.capitulo p { margin: 8px 0; line-height: 1.45; }
</style>
