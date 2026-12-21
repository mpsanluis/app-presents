// Base de datos SQLite dentro del navegador (sql.js).
// Toda la base se guarda en IndexedDB después de cada cambio.
import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { get, set } from 'idb-keyval'
import { MIGRACIONES } from './migraciones.js'

const CLAVE_ALMACEN = 'app-presents-db'
let db

export async function abrirBaseDatos() {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const guardada = await get(CLAVE_ALMACEN)
  db = guardada ? new SQL.Database(guardada) : new SQL.Database()
  db.run('PRAGMA foreign_keys = ON')
  const version = consultaUno('PRAGMA user_version').user_version
  if (version < MIGRACIONES.length) {
    for (let i = version; i < MIGRACIONES.length; i++) {
      db.run('BEGIN')
      try {
        MIGRACIONES[i](db)
        db.run(`PRAGMA user_version = ${i + 1}`)
        db.run('COMMIT')
      } catch (e) {
        db.run('ROLLBACK')
        throw e
      }
    }
    await guardar()
  }
}

async function guardar() {
  const datos = db.export()
  db.run('PRAGMA foreign_keys = ON') // export() la desactiva
  await set(CLAVE_ALMACEN, datos)
}

/** Devuelve todas las filas como objetos. */
export function consulta(sql, params = []) {
  const st = db.prepare(sql)
  st.bind(params)
  const filas = []
  while (st.step()) filas.push(st.getAsObject())
  st.free()
  return filas
}

export function consultaUno(sql, params = []) {
  return consulta(sql, params)[0] ?? null
}

export function ejecutar(sql, params = []) {
  db.run(sql, params)
  return consultaUno('SELECT last_insert_rowid() AS id').id
}

/** Ejecuta varios cambios juntos: o se guardan todos o ninguno. */
export async function transaccion(fn) {
  db.run('BEGIN')
  let resultado
  try {
    resultado = fn()
    db.run('COMMIT')
  } catch (e) {
    db.run('ROLLBACK')
    throw e
  }
  await guardar()
  return resultado
}
