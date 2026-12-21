import { createRouter, createWebHashHistory } from 'vue-router'
import { estado } from './lib/estado.js'
import Login from './views/Login.vue'
import Inicio from './views/Inicio.vue'
import Persona from './views/Persona.vue'
import RegaloForm from './views/RegaloForm.vue'
import Ajustes from './views/Ajustes.vue'
import AjPersonas from './views/ajustes/Personas.vue'
import AjCategorias from './views/ajustes/Categorias.vue'
import AjTiendas from './views/ajustes/Tiendas.vue'
import AjFamilia from './views/ajustes/Familia.vue'
import AjCuenta from './views/ajustes/Cuenta.vue'
import AjAcerca from './views/ajustes/Acerca.vue'

export const router = createRouter({
  // Con «#» en la dirección, GitHub Pages sirve siempre la misma página
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: Login, meta: { publica: true } },
    { path: '/', component: Inicio },
    { path: '/persona/:id', component: Persona, props: (r) => ({ id: Number(r.params.id) }) },
    { path: '/regalo/nuevo', component: RegaloForm, props: (r) => ({ personaId: Number(r.query.persona) || null }) },
    { path: '/regalo/:id', component: RegaloForm, props: (r) => ({ id: Number(r.params.id) }) },
    { path: '/ajustes', component: Ajustes, meta: { volver: '/' } },
    { path: '/ajustes/personas', component: AjPersonas, meta: { volver: '/ajustes' } },
    { path: '/ajustes/categorias', component: AjCategorias, meta: { volver: '/ajustes' } },
    { path: '/ajustes/tiendas', component: AjTiendas, meta: { volver: '/ajustes' } },
    { path: '/ajustes/familia', component: AjFamilia, meta: { volver: '/ajustes' } },
    { path: '/ajustes/cuenta', component: AjCuenta, meta: { volver: '/ajustes' } },
    { path: '/ajustes/acerca', component: AjAcerca, meta: { volver: '/ajustes' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Sin sesión, siempre a la pantalla de entrada (RF-01)
router.beforeEach((to) => {
  if (!to.meta.publica && !estado.usuarioId) return '/login'
  if (to.path === '/login' && estado.usuarioId) return '/'
})
