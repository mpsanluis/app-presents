<script setup>
// Menú Inicio: «Yo» arriba y, debajo, una barra por grupo con sus personas (RI-04, RF-107).
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Fantasma from '../components/Fantasma.vue'
import { estado } from '../lib/estado.js'
import { confirmar } from '../lib/dialogo.js'
import { useArrastre } from '../lib/arrastrar.js'
import * as repo from '../db/repositorio.js'
import { nombrePersona, nombreGrupo, mensajeError } from '../i18n/index.js'

const { t, locale } = useI18n()
const lista = ref(repo.personas())
const grupos = ref(repo.grupos())
const recargar = () => { lista.value = repo.personas(); grupos.value = repo.grupos() }
const yo = computed(() => lista.value.find((p) => p.es_yo))
const idFamilia = computed(() => grupos.value.find((g) => g.clave === 'familia')?.id)
const secciones = computed(() => (locale.value, grupos.value.map((g) => ({
  grupo: g,
  personas: lista.value.filter((p) => !p.es_yo && (p.grupo_id ?? idFamilia.value) === g.id),
}))))
const error = ref('')

// ---------- Añadir persona, dentro de un grupo ----------
const anadiendoEn = ref(null)
const nombreNuevo = ref('')
async function anadir(grupoId) {
  error.value = ''
  try {
    await repo.crearPersona(nombreNuevo.value, grupoId)
    nombreNuevo.value = ''
    anadiendoEn.value = null
    recargar()
  } catch (e) { error.value = mensajeError(e) }
}

// ---------- Renombrar, cambiar de grupo y borrar (RF-104) ----------
const editando = ref(null)
const nombreEditado = ref('')
const grupoEditado = ref(null)
function empezarEdicion(p) {
  editando.value = p.id
  nombreEditado.value = p.nombre
  grupoEditado.value = p.grupo_id ?? idFamilia.value
}
async function guardarEdicion(p) {
  error.value = ''
  try {
    await repo.renombrarPersona(p.id, nombreEditado.value, grupoEditado.value)
    editando.value = null
    recargar()
  } catch (e) { error.value = mensajeError(e) }
}
async function borrar(p) {
  error.value = ''
  const e = repo.efectosBorrarPersona(p.id) // RF-51
  const texto = e.regalos || e.gustos || e.asignaciones
    ? t('ajustes.confirmarBorrarPersonaDatos', { nombre: p.nombre, ...e })
    : t('ajustes.confirmarBorrarPersona', { nombre: p.nombre })
  if (!(await confirmar(texto))) return
  try { await repo.borrarPersona(p.id); recargar() } catch (err) { error.value = mensajeError(err) }
}

// ---------- Mover un perfil a otro grupo manteniéndolo pulsado (RF-107) ----------
const arr = useArrastre({
  resolver: (el) => {
    const zona = el?.closest('[data-grupo]')
    return zona ? { grupoId: Number(zona.dataset.grupo) } : null
  },
  async alSoltar(origen, destino) {
    const actual = lista.value.find((p) => p.id === origen.id)
    if (!actual || (actual.grupo_id ?? idFamilia.value) === destino.grupoId) return
    await repo.moverPersona(origen.id, destino.grupoId)
    recargar()
  },
})
function empezar(e, p) {
  if (estado.escritura && !p.es_yo && editando.value !== p.id) arr.bajar(e, { id: p.id }, nombrePersona(p))
}
</script>

<template>
  <p v-if="lista.length <= 1" class="aviso">{{ t('inicio.vacio') }}</p>

  <!-- «Yo» va aparte, encima de todos los grupos -->
  <div v-if="yo" class="cuadricula yo-fila">
    <RouterLink :to="`/persona/${yo.id}`" class="persona tarjeta yo">
      <span class="inicial">{{ nombrePersona(yo).charAt(0).toUpperCase() }}</span>
      <span class="nombre">{{ nombrePersona(yo) }}</span>
      <span class="secundario">{{ t('inicio.regalos', { n: yo.num_regalos }, yo.num_regalos) }}</span>
    </RouterLink>
  </div>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
  <p v-if="estado.escritura && lista.length > 2" class="secundario aviso-mover">{{ t('inicio.moverAviso') }}</p>

  <section
    v-for="s in secciones" :key="s.grupo.id" class="grupo" :data-grupo="s.grupo.id"
    :class="{ 'soltar-aqui': arr.est.activo && arr.est.destino?.grupoId === s.grupo.id }"
  >
    <h2 class="barra-grupo">{{ nombreGrupo(s.grupo) }} <span class="secundario">({{ s.personas.length }})</span></h2>
    <div class="cuadricula">
      <div
        v-for="p in s.personas" :key="p.id" class="persona tarjeta"
        :class="{ arrastrando: arr.est.activo && arr.est.datos?.id === p.id }"
        @pointerdown="empezar($event, p)" @click.capture="arr.bloquearClick" @contextmenu.prevent
      >
        <template v-if="editando === p.id">
          <input v-model="nombreEditado" class="entrada" maxlength="40" :aria-label="t('ajustes.nuevaPersona')" @keyup.enter="guardarEdicion(p)" />
          <select v-model="grupoEditado" class="entrada" :aria-label="t('inicio.grupo')">
            <option v-for="g in grupos" :key="g.id" :value="g.id">{{ nombreGrupo(g) }}</option>
          </select>
          <div class="botones-edicion">
            <button class="boton principal pequeno" @click="guardarEdicion(p)">{{ t('comun.guardar') }}</button>
            <button class="boton pequeno" @click="editando = null">✕</button>
          </div>
        </template>
        <template v-else>
          <RouterLink :to="`/persona/${p.id}`" class="enlace" draggable="false">
            <span class="inicial">{{ nombrePersona(p).charAt(0).toUpperCase() }}</span>
          </RouterLink>
          <span class="linea-nombre">
            <RouterLink :to="`/persona/${p.id}`" class="nombre" draggable="false">{{ nombrePersona(p) }}</RouterLink>
            <button v-if="estado.escritura" class="icono-mini" :title="t('inicio.renombrar')" :aria-label="t('inicio.renombrar')" @click.stop="empezarEdicion(p)">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>
            </button>
          </span>
          <span class="secundario">{{ t('inicio.regalos', { n: p.num_regalos }, p.num_regalos) }}</span>
          <button v-if="estado.escritura" class="icono-mini papelera" :title="t('inicio.borrarPersona')" :aria-label="t('inicio.borrarPersona')" @click.stop="borrar(p)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
          </button>
        </template>
      </div>

      <!-- «+» para añadir una persona en este grupo -->
      <div v-if="estado.escritura && anadiendoEn === s.grupo.id" class="persona tarjeta nueva">
        <input v-model="nombreNuevo" class="entrada" maxlength="40" :placeholder="t('inicio.nombreNueva')" @keyup.enter="anadir(s.grupo.id)" />
        <div class="botones-edicion">
          <button class="boton principal pequeno" @click="anadir(s.grupo.id)">{{ t('comun.anadir') }}</button>
          <button class="boton pequeno" @click="anadiendoEn = null">✕</button>
        </div>
      </div>
      <button v-else-if="estado.escritura" class="persona tarjeta nueva" @click="anadiendoEn = s.grupo.id; nombreNuevo = ''">
        <span class="inicial">+</span>
        <span class="nombre">{{ t('inicio.anadirPersona') }}</span>
      </button>
    </div>
    <p v-if="!s.personas.length && !estado.escritura" class="secundario vacio">{{ t('inicio.grupoVacio') }}</p>
  </section>
  <Fantasma :estado="arr.est" />
</template>

<style scoped>
.cuadricula { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; margin-top: 8px; }
.yo-fila { margin-top: 12px; }
.persona { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; text-decoration: none; color: var(--texto); text-align: center; padding: 16px 8px 12px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
a.persona:hover, .persona:hover { border-color: var(--dorado); }
.enlace { text-decoration: none; }
.inicial {
  width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 1.3rem;
  background: var(--superficie-2); color: var(--dorado); border: 1px solid var(--borde);
}
.yo .inicial { background: var(--dorado); color: #1b1608; }
.linea-nombre { display: inline-flex; align-items: center; gap: 2px; max-width: 100%; }
.nombre { font-weight: 600; overflow-wrap: anywhere; color: var(--texto); text-decoration: none; }
.nueva { border-style: dashed; cursor: pointer; font: inherit; }
.nueva .inicial { color: var(--rojo); }
.arrastrando { opacity: .45; }
.barra-grupo { margin: 22px 0 0; padding: 6px 12px; background: var(--superficie); border-left: 3px solid var(--dorado); border-radius: 8px; font-size: 1rem; }
.grupo.soltar-aqui { outline: 2px dashed var(--dorado); outline-offset: 4px; border-radius: 12px; }
.icono-mini { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; background: none; border: none; color: var(--texto-secundario); border-radius: 8px; cursor: pointer; padding: 0; }
.icono-mini:hover { color: var(--dorado); background: var(--superficie-2); }
.papelera { position: absolute; top: 4px; right: 4px; width: 30px; height: 30px; }
.botones-edicion { display: flex; gap: 6px; }
.aviso-mover { font-size: .82rem; margin: 10px 0 0; }
.vacio { margin: 6px 0 0; }
</style>
