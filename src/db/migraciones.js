// Cada elemento es un cambio de estructura de la base de datos (DT-10).
// La app aplica al abrirse los que falten, en orden, sin perder datos.
// Para añadir un campo nuevo al regalo, se añade aquí una función nueva, por ejemplo:
//   (db) => db.run('ALTER TABLE regalo ADD COLUMN enlace TEXT'),
import { CATEGORIAS, ESTATUS } from '../data/catalogo.js'

export const MIGRACIONES = [
  // 1. Estructura inicial (Modelo_datos.md v0.2) y listas prefijadas comunes
  (db) => {
    db.run(`
      CREATE TABLE usuario (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL UNIQUE
      );
      CREATE TABLE estatus (
        id INTEGER PRIMARY KEY,
        clave TEXT NOT NULL UNIQUE,
        nombre TEXT NOT NULL,
        orden INTEGER NOT NULL
      );
      CREATE TABLE categoria (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
        clave TEXT,
        nombre TEXT NOT NULL,
        tiendas_de_id INTEGER REFERENCES categoria(id)
      );
      CREATE TABLE objeto (
        id INTEGER PRIMARY KEY,
        categoria_id INTEGER NOT NULL REFERENCES categoria(id),
        clave TEXT NOT NULL,
        nombre TEXT NOT NULL
      );
      CREATE TABLE tienda (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
        categoria_id INTEGER NOT NULL REFERENCES categoria(id) ON DELETE CASCADE,
        nombre TEXT NOT NULL COLLATE NOCASE,
        prefijada INTEGER NOT NULL DEFAULT 0,
        UNIQUE (usuario_id, categoria_id, nombre)
      );
      CREATE TABLE persona (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
        nombre TEXT NOT NULL COLLATE NOCASE,
        es_yo INTEGER NOT NULL DEFAULT 0,
        UNIQUE (usuario_id, nombre)
      );
      CREATE TABLE regalo (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
        persona_id INTEGER NOT NULL REFERENCES persona(id) ON DELETE CASCADE,
        categoria_id INTEGER REFERENCES categoria(id),
        objeto TEXT NOT NULL,
        objeto_clave TEXT,
        descripcion TEXT,
        tienda TEXT,
        estatus_id INTEGER REFERENCES estatus(id),
        precio_centimos INTEGER CHECK (precio_centimos BETWEEN 0 AND 9999999)
      );
      CREATE TABLE asignacion (
        regalo_id INTEGER NOT NULL REFERENCES regalo(id) ON DELETE CASCADE,
        persona_id INTEGER NOT NULL REFERENCES persona(id) ON DELETE CASCADE,
        PRIMARY KEY (regalo_id, persona_id)
      );
      CREATE TABLE gusto (
        persona_id INTEGER NOT NULL REFERENCES persona(id) ON DELETE CASCADE,
        categoria_id INTEGER NOT NULL REFERENCES categoria(id),
        PRIMARY KEY (persona_id, categoria_id)
      );
    `)
    ESTATUS.forEach((e, i) => db.run('INSERT INTO estatus (clave, nombre, orden) VALUES (?, ?, ?)', [e.clave, e.es, i + 1]))
    const ids = {}
    for (const c of CATEGORIAS) {
      db.run('INSERT INTO categoria (clave, nombre) VALUES (?, ?)', [c.clave, c.es])
      ids[c.clave] = db.exec('SELECT last_insert_rowid()')[0].values[0][0]
      for (const ob of c.objetos) {
        db.run('INSERT INTO objeto (categoria_id, clave, nombre) VALUES (?, ?, ?)', [ids[c.clave], `${c.clave}.${ob.clave}`, ob.es])
      }
    }
    for (const c of CATEGORIAS) {
      if (c.tiendasDe) db.run('UPDATE categoria SET tiendas_de_id = ? WHERE id = ?', [ids[c.tiendasDe], ids[c.clave]])
    }
  },
]
