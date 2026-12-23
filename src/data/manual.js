// Manual de usuario (Ajustes > Manual de usuario). En CADA versión nueva se revisa y se actualiza
// lo que cambie (ver Novedades). Cada capítulo: icono, título, y párrafos con ejemplos.
export const MANUAL = {
  es: [
    { icono: '🔑', titulo: 'Entrar en la app', texto: [
      'Escribe tu usuario y tu contraseña. El ojo 👁️ enseña la contraseña durante 2 segundos.',
      'Si marcas «Mantener sesión iniciada», la app no te la volverá a pedir en este dispositivo hasta que pulses «Cerrar sesión» (Ajustes > Cuenta). Tu contraseña nunca se guarda.',
      '¿No tienes usuario? Pulsa «Crear un nuevo usuario», elige un nombre y una contraseña de al menos 4 caracteres (escrita dos veces). Se guarda solo en este navegador. Empiezas con una sola persona: «Yo».',
    ] },
    { icono: '🏠', titulo: 'Menú Inicio y personas', texto: [
      'El Menú Inicio muestra un panel por persona, ordenadas por grupos: Familia, Amistades, Compañeros de trabajo y los que crees tú. «Yo» va aparte, arriba.',
      'Pulsa el ✏️ para cambiar el nombre o el grupo y la 🗑️ para borrarla (borra también sus regalos). Mantén pulsado un perfil y arrástralo a otro grupo.',
      'La casa 🏠 de la barra de arriba te trae siempre aquí. Si estabas escribiendo un regalo, te pregunta antes de salir.',
      'Ejemplo: añade a «Lucas» en Familia y a «Marta (trabajo)» en Compañeros de trabajo.',
    ] },
    { icono: '🎁', titulo: 'Añadir un regalo', texto: [
      'Entra en una persona y pulsa «Nuevo regalo». Rellena: Para quién, Objeto, Categoría, Tienda, Descripción, Estatus, Precio, Asignado a, Ocasión, Ticket y Fecha de devolución. Solo el objeto es obligatorio.',
      'Si eliges un objeto que está en una sola categoría, la categoría se rellena sola. En Tienda puedes escribir o desplegar la lista con el triángulo ▾.',
      'Ocasión: Papá Noel, Reyes, Cumpleaños, Santo u Otro, con su año (por defecto 2027). Después la app puede preguntarte la fecha concreta de entrega.',
      'Con el estatus «Encargado (en reparto)» aparece la fecha prevista de llegada.',
      'Devolución: un número del 1 al 36 y días o meses, por ejemplo «15 días». La app solo lo anota; no calcula fechas.',
      'Ejemplo: Parchís, categoría Juegos, Ocasión Reyes 2027, estatus Comprado, precio 25,00 €.',
    ] },
    { icono: '🗂️', titulo: 'Categorías, gustos y tiendas', texto: [
      'Puedes crear categorías nuevas desde el propio regalo o desde los gustos de una persona («Nueva categoría…»). Valen para todas las personas.',
      'Los gustos (♥) son las categorías que le gustan a cada persona. Las tiendas se sugieren según la categoría.',
    ] },
    { icono: '📅', titulo: 'Orden y filtros', texto: [
      'Los regalos de una persona salen por fecha de entrega, de más lejana a más cercana. Reyes se cuenta el 6 de enero y Papá Noel el 25 de diciembre del año elegido.',
      'Para mover un regalo a mano, mantén pulsada su tarjeta y arrástrala. Si luego cambias su ocasión, año o fecha, vuelve al orden automático.',
      'Usa los filtros (ocasión, año, estatus) y el buscador (objeto o tienda). Verás lo que «Yo» he gastado en esa persona y ocasión (mi parte; sin «Sugerencia» ni regalos sin precio).',
    ] },
    { icono: '⧉', titulo: 'Clonar y compartir', texto: [
      'El icono de dos capas ⧉ clona el regalo: se abre el formulario ya relleno y puedes cambiar lo que quieras, incluso «Para quién». El original no cambia.',
      'El icono de compartir envía un regalo por enlace (WhatsApp o correo). Quien lo recibe elige quién es cada persona de su lista. No hay servidor: el regalo viaja dentro del enlace.',
    ] },
    { icono: '👥', titulo: 'Círculo de personas', texto: [
      'En Ajustes > Descargar círculo de personas precargado escribes la palabra clave y se añaden sus personas y gustos. Si eres una de ellas, lo indicas y no apareces dos veces.',
    ] },
    { icono: '⚙️', titulo: 'Ajustes', texto: [
      'Grupos: crea, renombra o borra los tuyos (sus personas pasan a Familia). Personas, Categorías y Tiendas: gestiona tus listas. Cuenta: cerrar sesión. Acerca de: versión y novedades.',
      'El interruptor lectura/escritura (arriba) protege tus datos de pulsaciones accidentales: se abre en escritura.',
      'Tus datos se guardan solo en el navegador de este dispositivo.',
    ] },
  ],
  en: [
    { icono: '🔑', titulo: 'Signing in', texto: [
      'Type your user name and password. The eye 👁️ shows the password for 2 seconds.',
      'If you tick “Keep me signed in”, the app will not ask again on this device until you tap “Sign out” (Settings > Account). Your password is never stored.',
      'No user yet? Tap “Create a new user”, pick a name and a password of at least 4 characters (typed twice). It is stored only in this browser. You start with a single person: “Me”.',
    ] },
    { icono: '🏠', titulo: 'Home menu and people', texto: [
      'The Home menu shows one panel per person, sorted into groups: Family, Friends, Coworkers and your own. “Me” sits apart, on top.',
      'Tap ✏️ to change the name or group and 🗑️ to delete (their gifts are deleted too). Press and hold a profile and drag it to another group.',
      'The house 🏠 in the top bar always brings you here. If you were typing a gift, the app asks before leaving.',
      'Example: add “Lucas” to Family and “Marta (work)” to Coworkers.',
    ] },
    { icono: '🎁', titulo: 'Adding a gift', texto: [
      'Open a person and tap “New gift”. Fill in: For whom, Item, Category, Store, Description, Status, Price, Paid by, Occasion, Receipt and Return deadline. Only the item is required.',
      'If you pick an item that belongs to a single category, the category fills itself in. For Store you can type or open the list with the ▾ triangle.',
      'Occasion: Santa Claus, Three Kings Day, Birthday, Name day or Other, with its year (2027 by default). The app may then ask for the exact delivery date.',
      'With the status “Ordered (out for delivery)” the expected arrival date appears.',
      'Return deadline: a number from 1 to 36 and days or months, e.g. “15 days”. The app only records it; it does not calculate dates.',
      'Example: Parcheesi, category Games, Occasion Three Kings Day 2027, status Bought, price 25.00.',
    ] },
    { icono: '🗂️', titulo: 'Categories, likes and stores', texto: [
      'You can create new categories from the gift itself or from a person’s likes (“New category…”). They are available for everyone.',
      'Likes (♥) are the categories each person enjoys. Stores are suggested by category.',
    ] },
    { icono: '📅', titulo: 'Order and filters', texto: [
      'A person’s gifts are listed by delivery date, farthest first. Three Kings Day counts as 6 January and Santa Claus as 25 December of the chosen year.',
      'To move a gift by hand, press and hold its card and drag it. If you later change its occasion, year or date, it goes back to the automatic order.',
      'Use the filters (occasion, year, status) and the search box (item or store). You will see what “Me” has spent on that person and occasion (my share; “Suggestion” and gifts with no price excluded).',
    ] },
    { icono: '⧉', titulo: 'Duplicate and share', texto: [
      'The two-layers icon ⧉ duplicates a gift: the form opens pre-filled and you can change anything, even “For whom”. The original stays as it was.',
      'The share icon sends a gift by link (WhatsApp or email). The receiver chooses who each person is in their own list. There is no server: the gift travels inside the link.',
    ] },
    { icono: '👥', titulo: 'Circle of people', texto: [
      'In Settings > Download preloaded circle of people, type the keyword and its people and likes are added. If you are one of them, say so and you will not appear twice.',
    ] },
    { icono: '⚙️', titulo: 'Settings', texto: [
      'Groups: create, rename or delete your own (their people move to Family). People, Categories and Stores: manage your lists. Account: sign out. About: version and what is new.',
      'The read/write switch (top) protects your data from accidental taps: the app opens in write mode.',
      'Your data is stored only in this device’s browser.',
    ] },
  ],
}
