// Todas las consultas y cambios de datos de la app.
// Cada función trabaja solo con los datos del usuario que ha entrado (RF-02).
import { consulta, consultaUno, ejecutar, transaccion } from './index.js'
import { estado, LIMITE, ErrorApp } from '../lib/estado.js'
import { TIENDAS } from '../data/catalogo.js'
import { mayusculasGuion } from '../lib/texto.js'

const uid = () => estado.usuarioId

// ---------- Usuario ----------

function copiarTiendasPrefijadas(usuarioId) {
  for (const [clave, lista] of Object.entries(TIENDAS)) {
    const cat = consultaUno('SELECT id FROM categoria WHERE clave = ? AND usuario_id IS NULL', [clave])
    for (const nombre of lista) {
      ejecutar('INSERT OR IGNORE INTO tienda (usuario_id, categoria_id, nombre, prefijada) VALUES (?, ?, ?, 1)', [usuarioId, cat.id, nombre])
    }
  }
}

function prepararUsuarioNuevo(usuarioId) {
  ejecutar('INSERT INTO persona (usuario_id, nombre, es_yo) VALUES (?, ?, 1)', [usuarioId, 'Yo'])
  copiarTiendasPrefijadas(usuarioId)
}

export function usuarioPorNombre(nombre) {
  return consultaUno('SELECT id, nombre FROM usuario WHERE nombre = ?', [nombre.trim().toLowerCase()])
}

/** ¿Es correcta la contraseña de un usuario creado con el registro libre en este navegador? (RF-110) */
export function credencialLocalValida(nombre, resumen) {
  return !!consultaUno('SELECT id FROM usuario WHERE nombre = ? AND resumen = ?', [nombre.trim().toLowerCase(), resumen])
}

/** Registro libre (RF-110): crea el usuario en este navegador. */
export async function crearUsuario(nombre, resumen) {
  const clave = nombre.trim().toLowerCase()
  if (!clave) throw new ErrorApp('nombreVacio')
  if (consultaUno('SELECT id FROM usuario WHERE nombre = ?', [clave])) throw new ErrorApp('usuarioRepetido', { nombre: nombre.trim() })
  return transaccion(() => {
    const id = ejecutar('INSERT INTO usuario (nombre, resumen) VALUES (?, ?)', [clave, resumen])
    prepararUsuarioNuevo(id)
    return id
  })
}

/** Busca el usuario en este navegador o lo crea la primera vez que entra. */
export async function entrarUsuario(nombre) {
  const clave = nombre.trim().toLowerCase()
  const existente = consultaUno('SELECT id FROM usuario WHERE nombre = ?', [clave])
  if (existente) return existente.id
  return transaccion(() => {
    const id = ejecutar('INSERT INTO usuario (nombre) VALUES (?)', [clave])
    prepararUsuarioNuevo(id)
    return id
  })
}

export async function borrarTodosMisDatos() {
  await transaccion(() => {
    ejecutar('DELETE FROM regalo WHERE usuario_id = ?', [uid()])
    ejecutar('DELETE FROM persona WHERE usuario_id = ?', [uid()])
    ejecutar('DELETE FROM tienda WHERE usuario_id = ?', [uid()])
    ejecutar('DELETE FROM categoria WHERE usuario_id = ?', [uid()])
    ejecutar('UPDATE persona SET grupo_id = NULL WHERE usuario_id = ?', [uid()])
    ejecutar('DELETE FROM grupo WHERE usuario_id = ?', [uid()])
    prepararUsuarioNuevo(uid())
  })
}

export async function restablecerListas() {
  await transaccion(() => copiarTiendasPrefijadas(uid()))
}

// ---------- Personas ----------

export function personas() {
  return consulta(
    `SELECT p.id, p.nombre, p.es_yo, p.grupo_id,
       (SELECT COUNT(*) FROM regalo r WHERE r.persona_id = p.id) AS num_regalos
     FROM persona p WHERE p.usuario_id = ?
     ORDER BY p.es_yo DESC, p.nombre COLLATE NOCASE`,
    [uid()],
  )
}

export function persona(id) {
  return consultaUno('SELECT id, nombre, es_yo, grupo_id FROM persona WHERE id = ? AND usuario_id = ?', [id, uid()])
}

function comprobarNombrePersona(nombre, excluirId = 0) {
  const limpio = nombre.trim()
  if (!limpio) throw new ErrorApp('nombreVacio')
  const repetida = consultaUno('SELECT id FROM persona WHERE usuario_id = ? AND nombre = ? AND id <> ?', [uid(), limpio, excluirId])
  if (repetida) throw new ErrorApp('personaRepetida', { nombre: limpio })
  return limpio
}

export async function crearPersona(nombre, grupoId = null) {
  const limpio = comprobarNombrePersona(nombre)
  const { n } = consultaUno('SELECT COUNT(*) AS n FROM persona WHERE usuario_id = ?', [uid()])
  if (n >= LIMITE) throw new ErrorApp('limitePersonas')
  // Toda persona nueva empieza en «Familia» (RD-74)
  return transaccion(() => ejecutar('INSERT INTO persona (usuario_id, nombre, grupo_id) VALUES (?, ?, ?)', [uid(), limpio, grupoId ?? idGrupoFamilia()]))
}

export async function renombrarPersona(id, nombre, grupoId = undefined) {
  const limpio = comprobarNombrePersona(nombre, id)
  await transaccion(() => {
    ejecutar('UPDATE persona SET nombre = ? WHERE id = ? AND usuario_id = ? AND es_yo = 0', [limpio, id, uid()])
    if (grupoId) ejecutar('UPDATE persona SET grupo_id = ? WHERE id = ? AND usuario_id = ? AND es_yo = 0', [grupoId, id, uid()])
  })
}

// ---------- Grupos de personas (RD-74, RF-107) ----------

export const idGrupoFamilia = () => consultaUno("SELECT id FROM grupo WHERE clave = 'familia'").id

/** Los de serie primero y los propios después, por orden alfabético. */
export function grupos() {
  return consulta(
    `SELECT id, clave, nombre, usuario_id IS NOT NULL AS propio FROM grupo
     WHERE usuario_id IS NULL OR usuario_id = ?
     ORDER BY (usuario_id IS NOT NULL), CASE WHEN usuario_id IS NULL THEN id END, nombre COLLATE NOCASE`,
    [uid()],
  )
}

export async function moverPersona(personaId, grupoId) {
  await transaccion(() => ejecutar('UPDATE persona SET grupo_id = ? WHERE id = ? AND usuario_id = ? AND es_yo = 0', [grupoId, personaId, uid()]))
}

export async function crearGrupo(nombre, nombresOcupados) {
  const limpio = nombre.trim()
  if (!limpio) throw new ErrorApp('nombreVacio')
  if (nombresOcupados.some((n) => n.toLowerCase() === limpio.toLowerCase())) throw new ErrorApp('grupoRepetido', { nombre: limpio })
  if (grupos().length >= LIMITE) throw new ErrorApp('limiteGrupos')
  await transaccion(() => ejecutar('INSERT INTO grupo (usuario_id, nombre) VALUES (?, ?)', [uid(), limpio]))
}

export async function renombrarGrupo(id, nombre, nombresOcupados) {
  const limpio = nombre.trim()
  if (!limpio) throw new ErrorApp('nombreVacio')
  if (nombresOcupados.some((n) => n.toLowerCase() === limpio.toLowerCase())) throw new ErrorApp('grupoRepetido', { nombre: limpio })
  await transaccion(() => ejecutar('UPDATE grupo SET nombre = ? WHERE id = ? AND usuario_id = ?', [limpio, id, uid()]))
}

export const personasDelGrupo = (id) => consultaUno('SELECT COUNT(*) AS n FROM persona WHERE grupo_id = ? AND usuario_id = ?', [id, uid()]).n

/** Al borrar un grupo propio, sus personas pasan a «Familia» (RF-107). */
export async function borrarGrupo(id) {
  await transaccion(() => {
    ejecutar('UPDATE persona SET grupo_id = ? WHERE grupo_id = ? AND usuario_id = ?', [idGrupoFamilia(), id, uid()])
    ejecutar('DELETE FROM grupo WHERE id = ? AND usuario_id = ?', [id, uid()])
  })
}

/** Lo que se borraría junto con la persona (para el aviso de RF-51). */
export function efectosBorrarPersona(id) {
  return consultaUno(
    `SELECT (SELECT COUNT(*) FROM regalo WHERE persona_id = ?) AS regalos,
            (SELECT COUNT(*) FROM gusto WHERE persona_id = ?) AS gustos,
            (SELECT COUNT(*) FROM asignacion WHERE persona_id = ?) AS asignaciones`,
    [id, id, id],
  )
}

export async function borrarPersona(id) {
  // Las claves foráneas borran sus regalos, gustos y asignaciones (RF-51, RF-52)
  await transaccion(() => ejecutar('DELETE FROM persona WHERE id = ? AND usuario_id = ? AND es_yo = 0', [id, uid()]))
}

// ---------- Categorías, objetos y estatus ----------

export function categorias() {
  return consulta(
    `SELECT id, clave, nombre, COALESCE(tiendas_de_id, id) AS lista_tiendas_id, usuario_id IS NOT NULL AS propia
     FROM categoria WHERE usuario_id IS NULL OR usuario_id = ?`,
    [uid()],
  )
}

export async function crearCategoria(nombre, nombresOcupados) {
  const limpio = mayusculasGuion(nombre) // RD-77
  if (!limpio) throw new ErrorApp('nombreVacio')
  if (nombresOcupados.some((n) => n.toLowerCase() === limpio.toLowerCase())) throw new ErrorApp('categoriaRepetida', { nombre: limpio })
  if (categorias().length >= LIMITE) throw new ErrorApp('limiteCategorias')
  return transaccion(() => ejecutar('INSERT INTO categoria (usuario_id, nombre) VALUES (?, ?)', [uid(), limpio]))
}

/** Regalos y personas con gusto que usan la categoría (RF-62). */
export function usosCategoria(id) {
  return {
    regalos: consulta(
      `SELECT r.objeto, r.objeto_clave, p.nombre AS persona, p.es_yo FROM regalo r JOIN persona p ON p.id = r.persona_id
       WHERE r.categoria_id = ? AND r.usuario_id = ?`, [id, uid()]),
    gustos: consulta(
      `SELECT p.nombre AS persona, p.es_yo FROM gusto g JOIN persona p ON p.id = g.persona_id
       WHERE g.categoria_id = ? AND p.usuario_id = ?`, [id, uid()]),
  }
}

export async function borrarCategoria(id) {
  const usos = usosCategoria(id)
  if (usos.regalos.length || usos.gustos.length) throw new ErrorApp('categoriaEnUso', usos)
  await transaccion(() => ejecutar('DELETE FROM categoria WHERE id = ? AND usuario_id = ?', [id, uid()]))
}

export function objetos(categoriaId) {
  return consulta('SELECT id, clave, nombre FROM objeto WHERE categoria_id = ?', [categoriaId])
}

/** Todos los objetos de todas las categorías (RI-10: las sugerencias ya no se filtran por categoría). */
export function objetosTodos() {
  return consulta('SELECT id, categoria_id, clave, nombre FROM objeto')
}

export function estatus() {
  return consulta('SELECT id, clave, nombre, orden FROM estatus ORDER BY orden')
}

// ---------- Tiendas ----------

export function tiendas(listaTiendasId) {
  return consulta('SELECT id, nombre, prefijada FROM tienda WHERE usuario_id = ? AND categoria_id = ? ORDER BY nombre COLLATE NOCASE', [uid(), listaTiendasId])
}

/** Todas las tiendas del usuario, sin repetir (para un regalo sin categoría, RF-103). */
export function todasTiendas() {
  return consulta('SELECT DISTINCT nombre FROM tienda WHERE usuario_id = ? ORDER BY nombre COLLATE NOCASE', [uid()])
}

function insertarTienda(listaTiendasId, nombre) {
  const limpio = nombre.trim()
  if (!limpio) throw new ErrorApp('nombreVacio')
  if (consultaUno('SELECT id FROM tienda WHERE usuario_id = ? AND categoria_id = ? AND nombre = ?', [uid(), listaTiendasId, limpio])) return false
  if (tiendas(listaTiendasId).length >= LIMITE) throw new ErrorApp('limiteTiendas')
  ejecutar('INSERT INTO tienda (usuario_id, categoria_id, nombre) VALUES (?, ?, ?)', [uid(), listaTiendasId, limpio])
  return true
}

export async function crearTienda(listaTiendasId, nombre) {
  await transaccion(() => {
    if (!insertarTienda(listaTiendasId, nombre)) throw new ErrorApp('tiendaRepetida', { nombre: nombre.trim() })
  })
}

export async function borrarTienda(id) {
  await transaccion(() => ejecutar('DELETE FROM tienda WHERE id = ? AND usuario_id = ?', [id, uid()]))
}

// ---------- Regalos ----------

const SELECT_REGALO = `
  SELECT r.*, c.clave AS categoria_clave, c.nombre AS categoria_nombre, COALESCE(c.tiendas_de_id, c.id) AS lista_tiendas_id,
         e.clave AS estatus_clave, e.orden AS estatus_orden
  FROM regalo r
  LEFT JOIN categoria c ON c.id = r.categoria_id
  LEFT JOIN estatus e ON e.id = r.estatus_id`

function conAsignados(r) {
  r.asignados = consulta(
    `SELECT p.id, p.nombre, p.es_yo FROM asignacion a JOIN persona p ON p.id = a.persona_id
     WHERE a.regalo_id = ? ORDER BY p.es_yo DESC, p.nombre COLLATE NOCASE`, [r.id])
  return r
}

export function regalosDe(personaId) {
  return consulta(`${SELECT_REGALO} WHERE r.persona_id = ? AND r.usuario_id = ?`, [personaId, uid()]).map(conAsignados)
}

export function regalo(id) {
  const r = consultaUno(`${SELECT_REGALO} WHERE r.id = ? AND r.usuario_id = ?`, [id, uid()])
  return r ? conAsignados(r) : null
}

/**
 * Crea o modifica un regalo. `datos` trae las columnas de la tabla regalo
 * (según la lista de campos de src/regalo/campos.js) y `asignados` (ids de persona).
 */
export async function guardarRegalo(id, datos, asignados, listaTiendasId) {
  if (!datos.persona_id) throw new ErrorApp('faltaPersona')
  if (!datos.objeto?.trim()) throw new ErrorApp('faltaObjeto')
  datos = { ...datos }
  // Si cambia la ocasión, el año o la fecha de entrega, el regalo se recoloca según el orden automático (RF-116)
  if (id) {
    const antes = consultaUno('SELECT ocasion, ocasion_anio, fecha_entrega FROM regalo WHERE id = ?', [id])
    if (antes && ['ocasion', 'ocasion_anio', 'fecha_entrega'].some((c) => c in datos && (datos[c] ?? null) !== (antes[c] ?? null))) {
      datos.orden_manual = null
    }
  }
  const { n } = consultaUno('SELECT COUNT(*) AS n FROM regalo WHERE persona_id = ? AND id <> ?', [datos.persona_id, id ?? 0])
  if (n >= LIMITE) throw new ErrorApp('limiteRegalos')
  if (asignados.length > LIMITE) throw new ErrorApp('limiteAsignados')

  return transaccion(() => {
    const columnas = Object.keys(datos)
    const valores = columnas.map((c) => (typeof datos[c] === 'string' ? datos[c].trim() || null : datos[c] ?? null))
    let regaloId = id
    if (id) {
      ejecutar(`UPDATE regalo SET ${columnas.map((c) => `${c} = ?`).join(', ')} WHERE id = ? AND usuario_id = ?`, [...valores, id, uid()])
      ejecutar('DELETE FROM asignacion WHERE regalo_id = ?', [id])
    } else {
      regaloId = ejecutar(
        `INSERT INTO regalo (usuario_id, ${columnas.join(', ')}) VALUES (?, ${columnas.map(() => '?').join(', ')})`,
        [uid(), ...valores],
      )
    }
    for (const p of asignados) ejecutar('INSERT INTO asignacion (regalo_id, persona_id) VALUES (?, ?)', [regaloId, p])
    // Una tienda escrita a mano se añade a la lista de su categoría (RD-12)
    if (datos.tienda?.trim() && listaTiendasId) {
      try { insertarTienda(listaTiendasId, datos.tienda) } catch { /* lista llena: el regalo se guarda igual */ }
    }
    return regaloId
  })
}

/** Guarda el orden manual de los regalos de una persona (RF-116, RD-75). */
export async function guardarOrden(idsEnOrden) {
  await transaccion(() => {
    idsEnOrden.forEach((id, i) => ejecutar('UPDATE regalo SET orden_manual = ? WHERE id = ? AND usuario_id = ?', [i + 1, id, uid()]))
  })
}

export async function borrarRegalo(id) {
  await transaccion(() => ejecutar('DELETE FROM regalo WHERE id = ? AND usuario_id = ?', [id, uid()]))
}

// ---------- Gustos ----------

export function gustosDe(personaId) {
  return consulta(
    `SELECT c.id, c.clave, c.nombre FROM gusto g JOIN categoria c ON c.id = g.categoria_id WHERE g.persona_id = ?`, [personaId])
}

export async function anadirGusto(personaId, categoriaId) {
  await transaccion(() => ejecutar('INSERT OR IGNORE INTO gusto (persona_id, categoria_id) VALUES (?, ?)', [personaId, categoriaId]))
}

export async function quitarGusto(personaId, categoriaId) {
  await transaccion(() => ejecutar('DELETE FROM gusto WHERE persona_id = ? AND categoria_id = ?', [personaId, categoriaId]))
}

// ---------- Familia precargada ----------

/**
 * Añade solo lo que falte, sin duplicar ni borrar (RF-72, RF-73).
 * Si `quienSoy` trae el nombre de un perfil del círculo (RF-106), ese perfil no se crea:
 * sus gustos, y los regalos y pagos que ya tuviera, pasan a «Yo» y el perfil se elimina.
 */
export async function cargarFamilia(familia, quienSoy = null) {
  const yo = consultaUno('SELECT id FROM persona WHERE usuario_id = ? AND es_yo = 1', [uid()])
  const soy = quienSoy ? quienSoy.toLowerCase() : null
  const actuales = new Map(personas().map((p) => [p.nombre.toLowerCase(), p.id]))
  const nuevas = familia.personas.filter((n) => !actuales.has(n.toLowerCase()) && n.toLowerCase() !== soy)
  const yaExisteYo = soy && actuales.has(soy) ? 1 : 0
  if (actuales.size - yaExisteYo + nuevas.length > LIMITE) throw new ErrorApp('limiteFamilia', { faltan: actuales.size - yaExisteYo + nuevas.length - LIMITE })
  return transaccion(() => {
    if (soy && actuales.has(soy)) {
      const viejo = actuales.get(soy)
      ejecutar('UPDATE regalo SET persona_id = ? WHERE persona_id = ?', [yo.id, viejo])
      ejecutar('INSERT OR IGNORE INTO asignacion (regalo_id, persona_id) SELECT regalo_id, ? FROM asignacion WHERE persona_id = ?', [yo.id, viejo])
      ejecutar('INSERT OR IGNORE INTO gusto (persona_id, categoria_id) SELECT ?, categoria_id FROM gusto WHERE persona_id = ?', [yo.id, viejo])
      ejecutar('DELETE FROM persona WHERE id = ? AND es_yo = 0', [viejo])
      actuales.delete(soy)
    }
    if (soy) actuales.set(soy, yo.id)
    const familiaId = idGrupoFamilia()
    for (const n of nuevas) actuales.set(n.toLowerCase(), ejecutar('INSERT INTO persona (usuario_id, nombre, grupo_id) VALUES (?, ?, ?)', [uid(), n, familiaId]))
    let gustosNuevos = 0
    for (const [nombre, claves] of Object.entries(familia.gustos ?? {})) {
      const personaId = actuales.get(nombre.toLowerCase())
      for (const clave of claves) {
        const cat = consultaUno('SELECT id FROM categoria WHERE clave = ? AND usuario_id IS NULL', [clave])
        if (!personaId || !cat) continue
        const antes = consultaUno('SELECT 1 AS x FROM gusto WHERE persona_id = ? AND categoria_id = ?', [personaId, cat.id])
        if (!antes) { ejecutar('INSERT INTO gusto (persona_id, categoria_id) VALUES (?, ?)', [personaId, cat.id]); gustosNuevos++ }
      }
    }
    return { personas: nuevas.length, gustos: gustosNuevos }
  })
}
