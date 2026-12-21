<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconoBandera from '../components/IconoBandera.vue'
import { resumenCredenciales } from '../lib/cripto.js'
import { estado } from '../lib/estado.js'
import { entrarUsuario } from '../db/repositorio.js'
import { cambiarIdioma } from '../i18n/index.js'
import USUARIOS from '../data/usuarios.json'

const { t, locale } = useI18n()
const router = useRouter()
const usuario = ref('')
const contrasena = ref('')
const error = ref(false)
const ocupado = ref(false)

async function entrar() {
  error.value = false
  ocupado.value = true
  try {
    const resumen = await resumenCredenciales(usuario.value, contrasena.value)
    if (!USUARIOS.includes(resumen)) {
      error.value = true // RF-04: se puede reintentar sin límite
      return
    }
    estado.usuarioId = await entrarUsuario(usuario.value)
    estado.usuarioNombre = usuario.value.trim()
    estado.escritura = false // RF-11
    router.replace('/')
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <div class="login">
    <button class="bandera" :aria-label="t('barra.cambiarIdioma')" @click="cambiarIdioma"><IconoBandera :idioma="locale" /></button>
    <div class="logo">🎁</div>
    <h1>{{ t('app.titulo') }}</h1>
    <form class="tarjeta pila" @submit.prevent="entrar">
      <label class="campo">
        <span>{{ t('login.usuario') }}</span>
        <input v-model="usuario" class="entrada" autocomplete="username" autocapitalize="none" spellcheck="false" required />
      </label>
      <label class="campo">
        <span>{{ t('login.contrasena') }}</span>
        <input v-model="contrasena" class="entrada" type="password" autocomplete="current-password" required />
      </label>
      <p v-if="error" class="error" role="alert">{{ t('login.error') }}</p>
      <button class="boton principal ancho" :disabled="ocupado">{{ ocupado ? t('login.comprobando') : t('login.entrar') }}</button>
    </form>
  </div>
</template>

<style scoped>
.login { padding-top: 8vh; text-align: center; position: relative; }
.logo { font-size: 64px; }
h1 { color: var(--dorado); margin: 8px 0 24px; font-size: 2rem; }
form { text-align: left; }
.bandera { position: absolute; top: 0; right: 0; background: none; border: 1px solid var(--borde); border-radius: 10px; padding: 8px; cursor: pointer; display: flex; }
</style>
