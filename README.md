# app-presents

EN: Gift planner: note what your loved ones like and track every present from idea to purchase.

ES: Planificador de regalos: anota lo que les gusta a tus seres queridos y sigue cada regalo desde la idea hasta la compra.

**Web:** https://mpsanluis.github.io/app-presents/

## Cómo está hecha

- **Vue 3 + Vite**, con **vue-router** y **vue-i18n** (español de España e inglés de EE. UU.).
- **SQLite en el navegador** con sql.js. La base de datos entera se guarda en IndexedDB después de cada cambio, así que los datos se quedan en ese navegador y en ese dispositivo.
- **PWA** con vite-plugin-pwa: funciona sin conexión y se puede instalar como icono.
- Se publica sola en **GitHub Pages** cada vez que se sube código a `main` (`.github/workflows/deploy.yml`).

## Dónde está cada cosa

| Carpeta o archivo | Contenido |
|---|---|
| `src/data/catalogo.js` | Listas prefijadas (categorías, objetos, tiendas y estatus) con sus traducciones |
| `src/db/migraciones.js` | Estructura de la base de datos y sus cambios por versiones |
| `src/db/repositorio.js` | Todas las consultas y cambios de datos |
| `src/regalo/campos.js` | Lista de campos del regalo: el formulario se dibuja a partir de ella |
| `src/i18n/` | Textos de la app en español (`es.js`) e inglés (`en.js`) |
| `src/views/` | Pantallas |
| `src/data/usuarios.json`, `src/data/familias.json` | Usuarios y familias precargadas, **cifrados** |

## Añadir un campo nuevo al regalo

1. Añadir una migración al final de `src/db/migraciones.js`, por ejemplo `(db) => db.run('ALTER TABLE regalo ADD COLUMN enlace TEXT')`.
2. Añadir el campo en `src/regalo/campos.js`, por ejemplo `{ clave: 'enlace', tipo: 'texto' }`.
3. Añadir su nombre en `src/i18n/es.js` y `src/i18n/en.js`, dentro de `regalo.campos`.

## Usuarios y familias precargadas

Los datos sin cifrar están en la carpeta `privado/`, que **no se sube** a GitHub. Para cambiarlos, se editan allí y se ejecuta `npm run datos`, que vuelve a generar los archivos cifrados de `src/data/`.
