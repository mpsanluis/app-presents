<script setup>
import { useI18n } from 'vue-i18n'
import { estado } from '../lib/estado.js'
import { personas } from '../db/repositorio.js'
import { nombrePersona } from '../i18n/index.js'

const { t } = useI18n()
const lista = personas()
</script>

<template>
  <!-- Inicio: cuadrícula de personas con su número de regalos (RI-04) -->
  <p v-if="lista.length <= 1" class="aviso">{{ t('inicio.vacio') }}</p>
  <div class="cuadricula">
    <RouterLink v-for="p in lista" :key="p.id" :to="`/persona/${p.id}`" class="persona tarjeta" :class="{ yo: p.es_yo }">
      <span class="inicial">{{ nombrePersona(p).charAt(0).toUpperCase() }}</span>
      <span class="nombre">{{ nombrePersona(p) }}</span>
      <span class="secundario">{{ t('inicio.regalos', { n: p.num_regalos }, p.num_regalos) }}</span>
    </RouterLink>
    <RouterLink v-if="estado.escritura" to="/ajustes/personas" class="persona tarjeta nueva">
      <span class="inicial">+</span>
      <span class="nombre">{{ t('inicio.anadirPersona') }}</span>
    </RouterLink>
  </div>
</template>

<style scoped>
.cuadricula { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; margin-top: 12px; }
.persona { display: flex; flex-direction: column; align-items: center; gap: 4px; text-decoration: none; color: var(--texto); text-align: center; padding: 16px 8px; }
.persona:hover { border-color: var(--dorado); }
.inicial {
  width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 1.3rem;
  background: var(--superficie-2); color: var(--dorado); border: 1px solid var(--borde);
}
.yo .inicial { background: var(--dorado); color: #1b1608; }
.nombre { font-weight: 600; overflow-wrap: anywhere; }
.nueva { border-style: dashed; }
.nueva .inicial { color: var(--rojo); }
</style>
