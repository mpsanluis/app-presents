<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconoBandera from './IconoBandera.vue'
import { estado } from '../lib/estado.js'
import { cambiarIdioma } from '../i18n/index.js'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const enInicio = computed(() => route.path === '/')

function volver() {
  if (router.options.history.state.back) router.back()
  else router.push(route.meta.volver || '/')
}
</script>

<template>
  <header class="barra">
    <button v-if="!enInicio" class="icono" :aria-label="t('comun.volver')" @click="volver">
      <svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </button>
    <span v-else class="titulo">🎁 {{ t('app.titulo') }}</span>

    <!-- Interruptor de modo (RF-10 a RF-12) -->
    <button class="modo" :class="{ escritura: estado.escritura }" role="switch" :aria-checked="estado.escritura"
      @click="estado.escritura = !estado.escritura">
      <span class="pista"><span class="bola" /></span>
      {{ estado.escritura ? t('barra.escritura') : t('barra.lectura') }}
    </button>

    <div class="derecha">
      <!-- La casa lleva siempre al Menú Inicio (RF-115) -->
      <RouterLink v-if="!enInicio" to="/" class="icono" :aria-label="t('barra.inicio')" :title="t('barra.inicio')">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>
      </RouterLink>
      <span v-else class="icono desactivado" aria-disabled="true" :title="t('barra.inicio')">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>
      </span>
      <!-- Bandera del idioma actual (RF-91, RF-95) -->
      <button class="icono" :aria-label="t('barra.cambiarIdioma')" :title="t('barra.cambiarIdioma')" @click="cambiarIdioma">
        <IconoBandera :idioma="locale" />
      </button>
      <RouterLink to="/ajustes" class="icono" :aria-label="t('barra.ajustes')" :title="t('barra.ajustes')">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      </RouterLink>
    </div>
  </header>
</template>

<style scoped>
.barra {
  position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; background: rgba(15, 26, 23, .94); backdrop-filter: blur(6px); border-bottom: 1px solid var(--borde);
}
.titulo { font-weight: 700; font-size: 1.15rem; color: var(--dorado); white-space: nowrap; }
.derecha { margin-left: auto; display: flex; gap: 4px; }
.icono {
  display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px;
  border-radius: 10px; border: none; background: none; color: var(--texto); cursor: pointer;
}
.icono:hover { background: var(--superficie); }
.icono.desactivado { opacity: .35; cursor: default; }
.icono.desactivado:hover { background: none; }
.modo {
  display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--borde); background: var(--superficie);
  border-radius: 999px; padding: 6px 12px 6px 6px; cursor: pointer; font-size: .92rem; min-height: 40px;
}
.pista { width: 36px; height: 22px; border-radius: 999px; background: var(--borde); position: relative; transition: background .2s; }
.bola { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--texto-secundario); transition: transform .2s, background .2s; }
.modo.escritura { border-color: var(--rojo); }
.modo.escritura .pista { background: var(--rojo); }
.modo.escritura .bola { transform: translateX(14px); background: #fff; }
</style>
