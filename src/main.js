import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/outfit/400.css'
import '@fontsource/outfit/600.css'
import '@fontsource/outfit/700.css'
import './style.css'
import App from './App.vue'
import { router } from './router.js'
import { i18n } from './i18n/index.js'
import { abrirBaseDatos } from './db/index.js'
import { estado } from './lib/estado.js'
import { sesionRecordada, olvidarSesion } from './lib/sesion.js'
import { mostrarNovedades } from './lib/novedades.js'
import { usuarioPorNombre } from './db/repositorio.js'

await abrirBaseDatos()

// «Mantener sesión iniciada»: si el usuario la marcó, entra sin pedir nada (RF-108)
const recordado = sesionRecordada()
const usuario = recordado ? usuarioPorNombre(recordado) : null
if (usuario) {
  estado.usuarioId = usuario.id
  estado.usuarioNombre = recordado
  estado.escritura = true
} else if (recordado) olvidarSesion()

// Aviso cuando hay una versión nueva (RF-113)
const instalar = registerSW({ onNeedRefresh: () => { estado.versionNueva = true } })
estado.actualizar = () => instalar(true)

createApp(App).use(router).use(i18n).mount('#app')
if (usuario) router.isReady().then(() => mostrarNovedades())
