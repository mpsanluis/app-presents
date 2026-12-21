import { createApp } from 'vue'
import '@fontsource/outfit/400.css'
import '@fontsource/outfit/600.css'
import '@fontsource/outfit/700.css'
import './style.css'
import App from './App.vue'
import { router } from './router.js'
import { i18n } from './i18n/index.js'
import { abrirBaseDatos } from './db/index.js'

await abrirBaseDatos()
createApp(App).use(router).use(i18n).mount('#app')
