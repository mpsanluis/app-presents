// Lista única de campos del regalo (RNF-10, DT-10).
// El formulario se dibuja a partir de esta lista, en este orden (RI-10).
// Para añadir un campo nuevo (por ejemplo, «enlace»):
//   1. Añadir una migración en src/db/migraciones.js con la columna nueva.
//   2. Añadir aquí una línea, por ejemplo { clave: 'enlace', tipo: 'texto' }.
//   3. Añadir su nombre en src/i18n/es-v02.js y en-v02.js (regalo.campos.enlace).
//
// Tipos: 'persona', 'categoria', 'objeto', 'texto', 'textoLargo', 'tienda', 'estatus',
//        'precio', 'ocasion', 'ticket', 'devolucion' y 'asignados' (este último no es una columna).
// `columnas` dice qué columnas de la tabla regalo guarda un campo que ocupa varias.
export const CAMPOS_REGALO = [
  { clave: 'persona_id', tipo: 'persona', obligatorio: true },
  { clave: 'objeto', tipo: 'objeto', obligatorio: true },
  { clave: 'categoria_id', tipo: 'categoria' },
  { clave: 'tienda', tipo: 'tienda' },
  { clave: 'descripcion', tipo: 'textoLargo' },
  { clave: 'estatus_id', tipo: 'estatus', columnas: ['estatus_id', 'fecha_llegada'] },
  { clave: 'precio_centimos', tipo: 'precio' },
  { clave: 'asignados', tipo: 'asignados' },
  { clave: 'ocasion', tipo: 'ocasion', columnas: ['ocasion', 'ocasion_anio', 'ocasion_texto', 'fecha_entrega'] },
  { clave: 'ticket', tipo: 'ticket' },
  { clave: 'devolucion', tipo: 'devolucion', columnas: ['devolucion_n', 'devolucion_unidad'] },
]

// Columnas de la tabla regalo que se guardan desde el formulario
export const COLUMNAS_REGALO = CAMPOS_REGALO.filter((c) => c.tipo !== 'asignados').flatMap((c) => c.columnas ?? [c.clave])

// Campos que se muestran en la tarjeta del regalo, además del objeto
export const CAMPOS_TARJETA = ['categoria_id', 'tienda', 'descripcion']
