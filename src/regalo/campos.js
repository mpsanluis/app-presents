// Lista única de campos del regalo (RNF-10, DT-10).
// El formulario se dibuja a partir de esta lista, en este orden (RI-05).
// Para añadir un campo nuevo (por ejemplo, «enlace»):
//   1. Añadir una migración en src/db/migraciones.js con la columna nueva.
//   2. Añadir aquí una línea, por ejemplo { clave: 'enlace', tipo: 'texto' }.
//   3. Añadir su nombre en src/i18n/es.js y en.js (regalo.campos.enlace).
//
// Tipos: 'persona', 'categoria', 'objeto', 'texto', 'textoLargo', 'tienda',
//        'estatus', 'precio' y 'asignados' (este último no es una columna).
export const CAMPOS_REGALO = [
  { clave: 'persona_id', tipo: 'persona', obligatorio: true },
  { clave: 'categoria_id', tipo: 'categoria' },
  { clave: 'objeto', tipo: 'objeto', obligatorio: true },
  { clave: 'descripcion', tipo: 'textoLargo' },
  { clave: 'tienda', tipo: 'tienda' },
  { clave: 'estatus_id', tipo: 'estatus' },
  { clave: 'precio_centimos', tipo: 'precio' },
  { clave: 'asignados', tipo: 'asignados' },
]

// Campos que se muestran en la tarjeta del regalo, además del objeto
export const CAMPOS_TARJETA = ['categoria_id', 'tienda', 'descripcion']
