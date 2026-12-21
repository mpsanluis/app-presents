<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TarjetaRegalo from '../components/TarjetaRegalo.vue'
import { estado, LIMITE } from '../lib/estado.js'
import { persona as leerPersona, regalosDe, gustosDe, categorias, anadirGusto, quitarGusto } from '../db/repositorio.js'
import { nombrePersona, nombreCategoria, nombreObjeto, ordenar } from '../i18n/index.js'

const props = defineProps({ id: { type: Number, required: true } })
const { t, locale } = useI18n()
const p = leerPersona(props.id)
const gustos = ref(p ? gustosDe(p.id) : [])
const regalos = p ? regalosDe(p.id) : []

// Orden: por estatus (RD-54), después por objeto; sin estatus al final (RF-23, RF-26)
const regalosOrdenados = computed(() => {
  locale.value // se reordena al cambiar de idioma
  return [...regalos].sort((a, b) =>
    (a.estatus_orden ?? 99) - (b.estatus_orden ?? 99) ||
    nombreObjeto(a).localeCompare(nombreObjeto(b), undefined, { sensitivity: 'base' }))
})
const gustosOrdenados = computed(() => (locale.value, ordenar(gustos.value, nombreCategoria)))
const categoriasLibres = computed(() => {
  locale.value
  const ya = new Set(gustos.value.map((g) => g.id))
  return ordenar(categorias().filter((c) => !ya.has(c.id)), nombreCategoria)
})
const nuevoGusto = ref('')

async function anadir() {
  if (!nuevoGusto.value) return
  await anadirGusto(p.id, nuevoGusto.value)
  gustos.value = gustosDe(p.id)
  nuevoGusto.value = ''
}
async function quitar(c) {
  await quitarGusto(p.id, c.id)
  gustos.value = gustosDe(p.id)
}
</script>

<template>
  <p v-if="!p" class="aviso">{{ t('persona.noEncontrada') }}</p>
  <template v-else>
    <h1>{{ nombrePersona(p) }}</h1>

    <!-- Gustos (RF-40, RF-41) -->
    <h2>{{ t('persona.gustos') }}</h2>
    <div class="etiquetas">
      <span v-for="g in gustosOrdenados" :key="g.id" class="etiqueta">
        {{ nombreCategoria(g) }}
        <button v-if="estado.escritura" :aria-label="t('comun.borrar')" @click="quitar(g)">×</button>
      </span>
      <span v-if="!gustos.length" class="secundario">{{ t('persona.sinGustos') }}</span>
    </div>
    <select v-if="estado.escritura && categoriasLibres.length" v-model="nuevoGusto" class="entrada anadir-gusto" @change="anadir">
      <option value="" disabled>{{ t('persona.anadirGusto') }}</option>
      <option v-for="c in categoriasLibres" :key="c.id" :value="c.id">{{ nombreCategoria(c) }}</option>
    </select>

    <!-- Regalos -->
    <h2>{{ t('persona.regalos') }} <span class="secundario">({{ regalos.length }} / {{ LIMITE }})</span></h2>
    <RouterLink v-if="estado.escritura && regalos.length < LIMITE" :to="`/regalo/nuevo?persona=${p.id}`" class="boton principal ancho anadir">
      + {{ t('persona.anadirRegalo') }}
    </RouterLink>
    <p v-if="estado.escritura && regalos.length >= LIMITE" class="error">{{ t('errores.limiteRegalos') }}</p>
    <p v-if="!regalos.length" class="secundario">{{ t('persona.sinRegalos') }}</p>
    <div class="pila">
      <template v-for="r in regalosOrdenados" :key="r.id">
        <RouterLink v-if="estado.escritura" :to="`/regalo/${r.id}`" class="enlace-regalo"><TarjetaRegalo :regalo="r" /></RouterLink>
        <TarjetaRegalo v-else :regalo="r" />
      </template>
    </div>
  </template>
</template>

<style scoped>
.anadir-gusto { margin-top: 10px; }
.anadir { margin-bottom: 12px; }
.enlace-regalo { display: block; text-decoration: none; color: inherit; }
.enlace-regalo:hover :deep(.tarjeta) { border-color: var(--dorado); }
</style>
