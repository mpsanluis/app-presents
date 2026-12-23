<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconoBandera from '../components/IconoBandera.vue'
import CampoContrasena from '../components/CampoContrasena.vue'
import { resumenCredenciales, resumenNombre } from '../lib/cripto.js'
import { estado } from '../lib/estado.js'
import { recordarSesion, olvidarSesion } from '../lib/sesion.js'
import { mostrarNovedades } from '../lib/novedades.js'
import { entrarUsuario, crearUsuario, credencialLocalValida } from '../db/repositorio.js'
import { cambiarIdioma, mensajeError } from '../i18n/index.js'
import USUARIOS from '../data/usuarios.json'
import RESERVADOS from '../data/reservados.json'

const { t, locale } = useI18n()
const router = useRouter()
const creando = ref(false)
const usuario = ref('')
const contrasena = ref('')
const repetida = ref('')
const mantener = ref(false) // sale desmarcada (RF-108)
const error = ref('')
const ocupado = ref(false)

function alternar() {
  creando.value = !creando.value
  error.value = ''
  contrasena.value = ''
  repetida.value = ''
}

// Deja la sesión abierta y lleva a la pantalla que toque (RF-100, RF-108)
async function abrirSesion(usuarioId) {
  estado.usuarioId = usuarioId
  estado.usuarioNombre = usuario.value.trim()
  estado.escritura = true
  if (mantener.value) recordarSesion(estado.usuarioNombre)
  else olvidarSesion()
  const destino = estado.pendiente || '/'
  estado.pendiente = null
  await router.replace(destino)
  mostrarNovedades()
}

async function entrar() {
  error.value = ''
  ocupado.value = true
  try {
    const resumen = await resumenCredenciales(usuario.value, contrasena.value)
    // Usuarios de la lista de la app o creados con el registro libre en este navegador
    if (!USUARIOS.includes(resumen) && !credencialLocalValida(usuario.value, resumen)) {
      error.value = t('login.error') // RF-04: se puede reintentar sin límite
      return
    }
    await abrirSesion(await entrarUsuario(usuario.value))
  } finally {
    ocupado.value = false
  }
}

// Registro libre (RF-110)
async function crear() {
  error.value = ''
  if (contrasena.value.length < 4) { error.value = t('login.contrasenaCorta'); return }
  if (contrasena.value !== repetida.value) { error.value = t('login.noCoinciden'); return }
  ocupado.value = true
  try {
    // Los nombres de la lista de la app están reservados
    if (RESERVADOS.includes(await resumenNombre(usuario.value))) {
      error.value = mensajeError({ codigo: 'usuarioRepetido', datos: { nombre: usuario.value.trim() } })
      return
    }
    const resumen = await resumenCredenciales(usuario.value, contrasena.value)
    await abrirSesion(await crearUsuario(usuario.value, resumen))
  } catch (e) {
    error.value = mensajeError(e)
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
    <form class="tarjeta pila" @submit.prevent="creando ? crear() : entrar()">
      <h2 v-if="creando" class="subtitulo">{{ t('login.crearTitulo') }}</h2>
      <label class="campo">
        <span>{{ t('login.usuario') }}</span>
        <input v-model="usuario" class="entrada" name="usuario" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" required />
      </label>
      <label class="campo">
        <span>{{ t('login.contrasena') }}</span>
        <CampoContrasena v-model="contrasena" :autocomplete="creando ? 'new-password' : 'current-password'" />
      </label>
      <label v-if="creando" class="campo">
        <span>{{ t('login.repetir') }}</span>
        <CampoContrasena v-model="repetida" autocomplete="new-password" />
      </label>
      <label class="mantener">
        <input v-model="mantener" type="checkbox" /> {{ t('login.mantener') }}
      </label>
      <p v-if="creando" class="ayuda">{{ t('login.crearAyuda') }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="boton principal ancho" :disabled="ocupado">
        {{ ocupado ? t('login.comprobando') : creando ? t('login.crear') : t('login.entrar') }}
      </button>
      <button type="button" class="boton ancho" @click="alternar">{{ creando ? t('login.yaTengoUsuario') : t('login.crearUsuario') }}</button>
    </form>
  </div>
</template>

<style scoped>
.login { padding-top: 8vh; text-align: center; position: relative; }
.logo { font-size: 64px; }
h1 { color: var(--dorado); margin: 8px 0 24px; font-size: 2rem; }
.subtitulo { margin: 0; }
form { text-align: left; }
.mantener { display: flex; align-items: center; gap: 8px; font-size: .95rem; min-height: 32px; cursor: pointer; }
.mantener input { accent-color: var(--rojo); width: 18px; height: 18px; margin: 0; }
.bandera { position: absolute; top: 0; right: 0; background: none; border: 1px solid var(--borde); border-radius: 10px; padding: 8px; cursor: pointer; display: flex; }
</style>
