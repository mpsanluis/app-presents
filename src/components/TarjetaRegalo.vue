<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { nombreObjeto, nombreCategoria, nombreEstatus, nombrePersona, nombreOcasion, formatoPrecio, formatoFecha, parte } from '../i18n/index.js'

const props = defineProps({ regalo: { type: Object, required: true } })
const { t } = useI18n()
const r = computed(() => props.regalo)
const reparto = computed(() => {
  const p = parte(r.value.precio_centimos, r.value.asignados.length)
  return r.value.asignados.map((a) => nombrePersona(a) + (p != null ? ` (${formatoPrecio(p)})` : '')).join(', ')
})
const categoria = computed(() => (r.value.categoria_id ? nombreCategoria({ clave: r.value.categoria_clave, nombre: r.value.categoria_nombre }) : null))
// La ocasión se ve en la tarjeta si está rellena (RF-102)
const ocasion = computed(() => (r.value.ocasion ? `${nombreOcasion(r.value)} ${r.value.ocasion_anio ?? ''}`.trim() : ''))
const llegada = computed(() => (r.value.estatus_clave === 'reparto' && r.value.fecha_llegada ? formatoFecha(r.value.fecha_llegada) : ''))
const devolucion = computed(() => (r.value.devolucion_n ? t('regalo.devolucionTarjeta', { n: r.value.devolucion_n, unidad: t(`uni.${r.value.devolucion_unidad || 'dias'}`) }) : ''))
</script>

<template>
  <article class="tarjeta regalo">
    <div class="cabecera">
      <h3>{{ nombreObjeto(r) }}</h3>
      <span v-if="r.precio_centimos != null" class="precio">{{ formatoPrecio(r.precio_centimos) }}</span>
    </div>
    <div class="etiquetas">
      <span v-if="r.estatus_clave" class="etiqueta estatus" :class="r.estatus_clave">{{ nombreEstatus(r.estatus_clave) }}</span>
      <span v-if="ocasion" class="etiqueta">🎉 {{ ocasion }}</span>
      <span v-if="categoria" class="etiqueta">{{ categoria }}</span>
      <span v-if="r.tienda" class="etiqueta">🏬 {{ r.tienda }}</span>
    </div>
    <p v-if="r.fecha_entrega" class="secundario">📅 {{ t('regalo.entrega') }}: {{ formatoFecha(r.fecha_entrega) }}</p>
    <p v-if="llegada" class="secundario">🚚 {{ t('regalo.llegada') }}: {{ llegada }}</p>
    <p v-if="devolucion" class="secundario">↩ {{ devolucion }}</p>
    <p v-if="r.descripcion" class="secundario">{{ r.descripcion }}</p>
    <p v-if="r.asignados.length" class="secundario">{{ t('regalo.campos.asignados') }}: {{ reparto }}</p>
  </article>
</template>

<style scoped>
.regalo { display: flex; flex-direction: column; gap: 8px; }
.cabecera { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; padding-right: 76px; }
h3 { font-size: 1.05rem; overflow-wrap: anywhere; }
.precio { color: var(--dorado); font-weight: 600; white-space: nowrap; }
p { margin: 0; }
.estatus.sugerencia { border-color: #6b7f78; }
.estatus.reparto { border-color: #d9a25a; color: #f0c98d; }
.estatus.destino { border-color: #c98ad9; color: #e3b8ee; }
.estatus.comprado { border-color: #6fbf87; color: #9be0b0; }
</style>
