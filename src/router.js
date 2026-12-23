import { createRouter, createWebHashHistory } from 'vue-router'
import { estado } from './lib/estado.js'
import { confirmar } from './lib/dialogo.js'
import { i18n } from './i18n/index.js'
import Login from './views/Login.vue'
import Inicio from './views/Inicio.vue'
import Persona from './views/Persona.vue'
import RegaloForm from './views/RegaloForm.vue'
import Ajustes from './views/Ajustes.vue'
import AjPersonas from './views/ajustes/Personas.vue'
import AjCategorias from './views/ajustes/Categorias.vue'
import AjTiendas from './views/ajustes/Tiendas.vue'
import AjCirculo from './views/ajustes/Circulo.vue'
import AjGrupos from './views/ajustes/Grupos.vue'
import AjManual from './views/ajustes/Manual.vue'
import Recibir from './views/Recibir.vue'
import AjCuenta from './views/ajustes/Cuenta.vue'
import AjAcerca from './views/ajustes/Acerca.vue'

export const router = createRouter({
  // Con «#» en la dirección, GitHub Pages sirve siempre la misma página
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: Login, meta: { publica: true } },
    { path: '/', component: Inicio },
    { path: '/persona/:id', component: Persona, props: (r) => ({ id: Number(r.params.id) }) },
    { path: '/regalo/nuevo', component: RegaloForm, props: (r) => ({ personaId: Number(r.query.persona) || null, clonarId: Number(r.query.clonar) || null }) },
    { path: '/regalo/:id', component: RegaloForm, props: (r) => ({ id: Number(r.params.id) }) },
    { path: '/ajustes', component: Ajustes, meta: { volver: '/' } },
    { path: '/ajustes/personas', component: AjPersonas, meta: { volver: '/ajustes' } },
    { path: '/ajustes/categorias', component: AjCategorias, meta: { volver: '/ajustes' } },
    { path: '/ajustes/tiendas', component: AjTiendas, meta: { volver: '/ajustes' } },
    { path: '/ajustes/circulo', component: AjCirculo, meta: { volver: '/ajustes' } },
    { path: '/ajustes/grupos', component: AjGrupos, meta: { volver: '/ajustes' } },
    { path: '/ajustes/manual', component: AjManual, meta: { volver: '/ajustes' } },
    { path: '/recibir', component: Recibir, props: (r) => ({ codigo: String(r.query.d ?? '') }), meta: { volver: '/' } },
    { path: '/ajustes/cuenta', component: AjCuenta, meta: { volver: '/ajustes' } },
    { path: '/ajustes/acerca', component: AjAcerca, meta: { volver: '/ajustes' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Sin sesión, a la pantalla de entrada (RF-01). Si venía a recibir un regalo, se recuerda para después de entrar.
router.beforeEach(async (to, from) => {
  if (!to.meta.publica && !estado.usuarioId) {
    if (to.path === '/recibir') estado.pendiente = to.fullPath
    return '/login'
  }
  if (to.path === '/login' && estado.usuarioId) return '/'
  // Formulario con cambios sin guardar: se pregunta antes de salir (RF-115)
  if (estado.sucio && to.path !== from.path) {
    if (!(await confirmar(i18n.global.t('regalo.cambiosSinGuardar')))) return false
    estado.sucio = false
  }
})
