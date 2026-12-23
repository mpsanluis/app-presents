// Listas prefijadas (RD-50 a RD-54), con su clave y su texto en cada idioma.
// Las tiendas no se traducen (RF-96).

const o = (clave, es, en) => ({ clave, es, en })

export const CATEGORIAS = [
  { ...o('comestibles', 'Comestibles', 'Food & Drink'), objetos: [
    o('bebidas', 'Bebidas', 'Drinks'), o('dulce', 'Dulce', 'Sweets'), o('salado', 'Salado', 'Savory snacks')] },
  { ...o('cosmetica', 'Cosmética', 'Beauty'), objetos: [
    o('maquillaje', 'Maquillaje', 'Makeup'), o('perfumes', 'Perfumes', 'Perfume'), o('spa', 'Spa', 'Spa')] },
  { ...o('deporte', 'Deporte', 'Sports'), objetos: [
    o('objeto', 'Objeto para deporte', 'Sports gear'), o('ropa', 'Ropa de deporte', 'Sportswear')] },
  { ...o('dinero', 'Dinero-Vales', 'Money & Vouchers'), objetos: [
    o('bonos', 'Bonos', 'Passes'), o('dinero', 'Dinero', 'Cash'), o('entradas', 'Entradas', 'Tickets'),
    o('suscripciones', 'Suscripciones', 'Subscriptions'), o('vales', 'Vales simbólicos', 'Gift coupons')] },
  { ...o('hogar', 'Hogar', 'Home'), objetos: [
    o('ambientadores', 'Ambientadores', 'Air fresheners'), o('decoracion', 'Decoración', 'Decor'),
    o('menaje', 'Menaje de cocina', 'Kitchenware'), o('muebles', 'Muebles', 'Furniture'), o('plantas', 'Plantas', 'Plants'),
    o('textil', 'Textil', 'Home textiles'), o('velas', 'Velas', 'Candles')] },
  { ...o('joyeria', 'Joyería-Bisutería', 'Jewelry'), tiendasDe: 'ropa', objetos: [
    o('anillos', 'Anillos', 'Rings'), o('colgantes', 'Colgantes', 'Necklaces'), o('pendientes', 'Pendientes', 'Earrings'),
    o('pulseras', 'Pulseras', 'Bracelets'), o('relojes', 'Relojes', 'Watches')] },
  { ...o('juegos', 'Juegos', 'Games'), objetos: [
    o('mesa', 'Juegos de mesa', 'Board games'), o('puzzles', 'Puzzles y construcción', 'Puzzles & building sets'),
    o('videojuegos', 'Videojuegos', 'Video games')] },
  { ...o('libros', 'Libros', 'Books'), objetos: [
    o('accesorios', 'Accesorios', 'Accessories'), o('ebook', 'E-Book', 'E-book'), o('lecturas', 'Lecturas', 'Books')] },
  { ...o('musica', 'Música', 'Music'), objetos: [
    o('altavoz', 'Altavoz', 'Speaker'), o('auriculares', 'Auriculares', 'Headphones'),
    o('conciertos', 'Entradas de conciertos', 'Concert tickets')] },
  { ...o('ropa', 'Ropa', 'Clothing'), objetos: [
    o('abrigo', 'Abrigo', 'Coat'), o('banador', 'Bañador', 'Swimsuit'), o('calcetines', 'Calcetines', 'Socks'),
    o('calzado', 'Calzado', 'Shoes'), o('camisa', 'Camisa', 'Shirt'), o('camiseta', 'Camiseta', 'T-shirt'),
    o('chaqueta', 'Chaqueta', 'Jacket'), o('complementos', 'Complementos', 'Accessories'), o('falda', 'Falda', 'Skirt'),
    o('jersey', 'Jersey', 'Sweater'), o('pantalon', 'Pantalón', 'Pants'), o('pijama', 'Pijama', 'Pajamas'),
    o('interior', 'Ropa interior', 'Underwear'), o('sudadera', 'Sudadera', 'Sweatshirt'), o('top', 'Top', 'Top'),
    o('vestido', 'Vestido', 'Dress')] },
  { ...o('tecnologia', 'Tecnología', 'Tech'), objetos: [
    o('accesorio', 'Accesorio', 'Accessory'), o('altavoz', 'Altavoz', 'Speaker'), o('auriculares', 'Auriculares', 'Headphones'),
    o('camara', 'Cámara de fotos', 'Camera'), o('consola', 'Consola', 'Game console'), o('movil', 'Móvil', 'Cell phone'),
    o('ordenador', 'Ordenador', 'Computer'), o('reloj', 'Reloj inteligente', 'Smartwatch'), o('tablet', 'Tablet', 'Tablet'),
    o('television', 'Televisión', 'TV')] },
  { ...o('viajes', 'Viajes', 'Travel'), objetos: [
    o('accesorio', 'Accesorio de mochila/maleta', 'Bag accessory'), o('maleta', 'Maleta', 'Suitcase'),
    o('mochila', 'Mochila', 'Backpack'), o('neceser', 'Neceser', 'Toiletry bag')] },
]

// Tiendas prefijadas por categoría (RD-53). Joyería usa las de Ropa (RD-56).
export const TIENDAS = {
  comestibles: ['Alcampo', 'Aldi', 'Alimerka', 'Amazon', 'Carrefour', 'Confitería (genérica)', 'Dia', 'El Corte Inglés',
    'El Manantial', 'Fermín de Pas', 'Hipercor', 'Lidl', 'Masymas', 'Mercadona', 'Rialto',
    'Tienda de productos bio (genérica)', 'Vinoteca (genérica)'],
  cosmetica: ['Amazon', 'Arenal', 'De la Uz', 'Douglas', 'Druni', 'Kiko Milano', 'Primor', 'Rituals', 'Sephora'],
  deporte: ['Amazon', 'Decathlon', 'El Corte Inglés'],
  dinero: [],
  hogar: ['Amazon', 'El Corte Inglés', 'Flying Tiger', 'Fnac', 'H&M Home', 'Ikea', 'Lefties', 'Leroy Merlin', 'Mercadillo',
    'Miniso', 'Zara Home'],
  juegos: ['Amazon', 'El Corte Inglés', 'Fnac', 'Game', 'Lego Store', 'Tienda de juegos de mesa (genérica)'],
  libros: ['Amazon', 'Casa del Libro', 'Cervantes', 'Fnac', 'Kobo', 'Librería (genérica)'],
  musica: ['Amazon', 'El Corte Inglés', 'Fnac', 'MediaMarkt', 'Ticketmaster'],
  ropa: ['Amazon', 'Bershka', 'Cortefiel', 'El Corte Inglés', 'H&M', 'Lefties', 'Mango', 'Massimo Dutti', 'Mercadillo',
    'Oysho', 'Pandora', 'Parfois', 'Primark', 'Pull&Bear', 'Springfield', 'Stradivarius', 'Tous', 'Zara', 'Zara Home'],
  tecnologia: ['Amazon', 'Apple Store', 'Carrefour', 'El Corte Inglés', 'Fnac', 'Leroy Merlin', 'MediaMarkt',
    'PcComponentes', 'Worten'],
  viajes: ['Amazon', 'El Corte Inglés', 'Paco Martínez'],
}

// Estatus en su orden (RD-54).
export const ESTATUS = [
  o('sugerencia', 'Sugerencia', 'Idea'),
  o('reparto', 'Encargado (en reparto)', 'Ordered (in transit)'),
  o('destino', 'Encargado (en destino)', 'Ordered (ready for pickup)'),
  o('comprado', 'Comprado', 'Purchased'),
]

/** Textos de las listas prefijadas para vue-i18n: cat.x, obj.x.y, est.x */
export function mensajesCatalogo(idioma) {
  const m = { cat: {}, obj: {}, est: {} }
  for (const c of CATEGORIAS) {
    m.cat[c.clave] = c[idioma]
    m.obj[c.clave] = {}
    for (const ob of c.objetos) m.obj[c.clave][ob.clave] = ob[idioma]
  }
  for (const e of ESTATUS) m.est[e.clave] = e[idioma]
  return m
}

// Ocasiones del regalo (RD-70). «Otro» admite un texto libre.
export const OCASIONES = ['papanoel', 'reyes', 'cumpleanos', 'santo', 'otro']
// Orden de las ocasiones sin fecha supuesta dentro de un año (RF-116)
export const ORDEN_OCASION_SIN_FECHA = ['cumpleanos', 'santo', 'otro']
export const ANIO_POR_DEFECTO = 2027
export const ANIOS = Array.from({ length: 21 }, (_, i) => 2020 + i)
export const TICKETS = ['papel', 'digital', 'sin']
export const UNIDADES_DEVOLUCION = ['dias', 'meses']
export const DEVOLUCION_MAX = 36

// Grupos de serie de las personas (RD-74). Los textos van en i18n (grp.*).
export const GRUPOS_SERIE = ['familia', 'amistades', 'trabajo']
