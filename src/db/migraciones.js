// Cada elemento es un cambio de estructura de la base de datos (DT-10).
// La app aplica al abrirse los que falten, en orden, sin perder datos.
// Para añadir un campo nuevo al regalo, se añade aquí una función nueva, por ejemplo:
//   (db) => db.run('ALTER TABLE regalo ADD COLUMN enlace TEXT'),
import { CATEGORIAS, ESTATUS, GRUPOS_SERIE } from '../data/catalogo.js'
import { mayusculasGuion } from '../lib/texto.js'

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

  // 2. Versión 0.2: campos nuevos del regalo (ocasión, ticket, devolución, fechas, orden manual),
  //    grupos de personas, usuarios creados desde la app y nombres con mayúscula tras el guion.
  (db) => {
    db.run(`
      ALTER TABLE usuario ADD COLUMN resumen TEXT;

      CREATE TABLE grupo (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
        clave TEXT,
        nombre TEXT NOT NULL COLLATE NOCASE
      );
      ALTER TABLE persona ADD COLUMN grupo_id INTEGER REFERENCES grupo(id);

      ALTER TABLE regalo ADD COLUMN ocasion TEXT;
      ALTER TABLE regalo ADD COLUMN ocasion_anio INTEGER;
      ALTER TABLE regalo ADD COLUMN ocasion_texto TEXT;
      ALTER TABLE regalo ADD COLUMN fecha_entrega TEXT;
      ALTER TABLE regalo ADD COLUMN ticket TEXT;
      ALTER TABLE regalo ADD COLUMN devolucion_n INTEGER CHECK (devolucion_n BETWEEN 1 AND 36);
      ALTER TABLE regalo ADD COLUMN devolucion_unidad TEXT;
      ALTER TABLE regalo ADD COLUMN fecha_llegada TEXT;
      ALTER TABLE regalo ADD COLUMN orden_manual INTEGER;
    `)
    // Grupos de serie, comunes a todos los usuarios (usuario_id vacío)
    for (const clave of GRUPOS_SERIE) db.run('INSERT INTO grupo (clave, nombre) VALUES (?, ?)', [clave, clave])
    // Las personas ya guardadas con la 0.1 pasan a «Familia»; «Yo» queda aparte (RD-74)
    db.run("UPDATE persona SET grupo_id = (SELECT id FROM grupo WHERE clave = 'familia') WHERE es_yo = 0")
    // Nombres con mayúscula tras el guion (RD-77)
    db.run("UPDATE categoria SET nombre = 'Joyería-Bisutería' WHERE clave = 'joyeria'")
    db.run("UPDATE categoria SET nombre = 'Dinero-Vales' WHERE clave = 'dinero'")
    db.run("UPDATE objeto SET nombre = 'E-Book' WHERE clave = 'libros.ebook'")
    const propias = db.exec('SELECT id, nombre FROM categoria WHERE usuario_id IS NOT NULL')[0]?.values ?? []
    for (const [id, nombre] of propias) db.run('UPDATE categoria SET nombre = ? WHERE id = ?', [mayusculasGuion(nombre), id])
  },
]
