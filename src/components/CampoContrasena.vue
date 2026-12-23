<script setup>
// Campo de contraseña con un ojo que la muestra durante 2 segundos (RF-109).
import { ref, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: { type: String, default: '' },
  autocomplete: { type: String, default: 'current-password' },
  required: { type: Boolean, default: true },
})
const emit = defineEmits(['update:modelValue'])
const { t } = useI18n()
const visible = ref(false)
let temporizador = null

function mostrar() {
  visible.value = true
  clearTimeout(temporizador)
  temporizador = setTimeout(() => (visible.value = false), 2000)
}
onBeforeUnmount(() => clearTimeout(temporizador))
</script>

<template>
  <div class="contrasena">
    <input
      :value="modelValue" class="entrada" :type="visible ? 'text' : 'password'" :autocomplete="autocomplete" :required="required"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <button type="button" class="ojo" :title="t('comun.mostrarContrasena')" :aria-label="t('comun.mostrarContrasena')" @click="mostrar">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
        <path v-if="!visible" d="M4 4l16 16" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.contrasena { position: relative; }
.contrasena .entrada { padding-right: 48px; }
.ojo { position: absolute; right: 0; top: 0; width: 46px; height: 100%; background: none; border: none; color: var(--texto-secundario); cursor: pointer; display: grid; place-items: center; }
.ojo:hover { color: var(--dorado); }
</style>
