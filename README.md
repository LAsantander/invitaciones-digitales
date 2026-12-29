# Invitaciones digitales

Plantilla estática responsive en HTML, CSS y JavaScript puro. Los seis presets de este repositorio son demostrativos. No usa backend, base de datos ni servicios de pago para sus funciones básicas.

## Archivos

- `index.html`: estructura semántica y contenedores de las secciones.
- `style.css`: diseño base, responsive, animaciones y temas visuales.
- `config.js`: catálogo de categorías, contenido, recursos y selección activa.
- `script.js`: render, sobre, música, cuenta regresiva, agenda, RSVP, mapa, calendario, galería, lightbox y compartir.
- `assets/images/`: fotografías locales.
- `assets/music/`: archivos de música propios.

## Elegir categoría y diseño

Al final de `config.js`, cambia `ACTIVE_INVITATION`. Las categorías disponibles son `wedding`, `quinceanera`, `birthday`, `baptism`, `babyShower` y `graduation`.

```js
window.ACTIVE_INVITATION = {
  category: "quinceanera",
  visualTemplate: "royal-xv",
  customization: {}
};
```

Cada preset selecciona un tema: `luxury-romantic`, `royal-xv`, `festive-birthday`, `soft-baptism`, `soft-baby` o `modern-graduation`. Los componentes funcionales se comparten; los temas cambian la paleta desde configuración y ajustan bordes, fondos y formas en CSS.

## Personalizar el evento

Usa `customization` para sobrescribir solo los datos de una invitación. Los objetos se combinan con el preset; los arreglos, como `people`, `event.schedule`, `media.gallery` y `content.additionalInfo`, reemplazan el arreglo completo.

```js
window.ACTIVE_INVITATION = {
  category: "quinceanera",
  visualTemplate: "royal-xv",
  customization: {
    people: [
      { name: "Nombre de la quinceañera", role: "Quinceañera" },
      { name: "Nombres de anfitriones", role: "Familia anfitriona" }
    ],
    presentation: {
      hero: { primary: "Nombre de la quinceañera", connector: "·", secondary: "Mis XV" },
      signature: "Nombre de la quinceañera",
      showPeopleRoles: true
    },
    event: {
      date: "2027-11-20T17:00:00-05:00",
      dateLabel: "Sábado, 20 de noviembre de 2027",
      schedule: [
        { kind: "ceremony", label: "CEREMONIA", place: "Lugar", time: "5:00 p. m.", address: "Dirección", mapUrl: "https://maps.google.com/?q=..." },
        { kind: "party", label: "RECEPCIÓN", place: "Salón", time: "7:00 p. m.", address: "Dirección", mapUrl: "https://maps.google.com/?q=..." }
      ],
      dressCode: { title: "Formal", note: "Indicaciones para las personas invitadas." }
    },
    rsvp: { phone: "50760000000", deadline: "2027-11-01", maxGuests: 3 },
    sections: { story: false, gifts: false, gallery: false },
    appearance: { colors: { ink: "#35253f", gold: "#c5a0d0", cream: "#fbf5fc", blush: "#efe0f1", deep: "#392945" } }
  }
};
```

La propiedad `content` permite cambiar `copy`, `story`, `additionalInfo` y `extra`. `media` permite configurar `images` (`hero`, `story`, `rsvp`), `gallery` y `music`. `appearance` admite `colors`, `fonts` y `decorations`. La agenda acepta cualquier cantidad de actividades y cada actividad puede llevar su propio `mapUrl`. Para ocultar o mostrar secciones usa `sections` (por ejemplo `gallery: false`, `dressCode: false` o `peopleRoles: true`).

Todos los nombres, textos de historia, fechas, direcciones, imágenes y lugares incluidos en los presets son demostrativos. Sustitúyelos antes de compartir una invitación con clientes. Los presets que no tienen fotos usan fondos de color del tema hasta que se agreguen fotografías propias.

La fecha debe incluir zona horaria explícita, por ejemplo `2027-11-20T17:00:00-05:00`. El contador y el archivo `.ics` usan ese instante. `dateLabel` controla el texto visible; `timezone` permite formatear fechas cuando no se define una etiqueta manual.

Para fotos locales, guarda imágenes optimizadas en `assets/images/` y usa rutas como `assets/images/portada.webp`. Para música propia, copia un MP3 a `assets/music/` y configura `media.music` como `{ mode: "file", file: "assets/music/cancion.mp3", volume: 0.16 }`. El navegador solo inicia sonido después de una acción del invitado. El modo `synth` usa una ambientación generada con Web Audio.

## RSVP y servicios externos

El formulario pide nombre, asistencia sí/no, acompañantes y mensaje opcional. Al enviarlo abre WhatsApp con el texto preparado; la persona invitada todavía debe revisar y enviar el mensaje. Configura `rsvp.phone` con código de país y solo dígitos. El sitio estático no recibe ni guarda respuestas. Para almacenarlas automáticamente hace falta un endpoint o proveedor de formularios y algún almacenamiento, servicios externos que pueden tener límites o costos.

Google Maps abre enlaces configurados en `event.schedule[].mapUrl`. Calendario se descarga como archivo `.ics`, sin conexión a un servicio externo. Compartir usa la API del dispositivo cuando está disponible y, si no, intenta copiar la dirección.

## Probar

1. Elige una categoría y personaliza su bloque `customization` en `config.js`.
2. Sirve la carpeta desde un servidor local o GitHub Pages. Algunas capacidades del navegador se comportan distinto al abrir directamente con `file://`.
3. Abre el sobre y prueba audio, cuenta regresiva, agenda y mapas, descarga de calendario, fotos y lightbox, RSVP (ambas respuestas) y compartir.
4. Prueba en móvil y escritorio y activa la preferencia del sistema de reducir movimiento.

El teléfono de WhatsApp y los enlaces reales deben reemplazarse antes de una prueba de envío. Ninguno de los presets contiene datos de clientes.

## Publicar invitaciones independientes

Conserva los cuatro archivos y los recursos en cada carpeta de invitación:

```text
invitaciones/
  boda-demo/
    index.html
    style.css
    config.js
    script.js
    assets/
  quince-demo/
    index.html
    style.css
    config.js
    script.js
    assets/
```

En GitHub, publica el repositorio con **Settings → Pages → Deploy from a branch** y selecciona la rama y `/ (root)`. Las carpetas quedarán disponibles en rutas como `https://USUARIO.github.io/REPOSITORIO/invitaciones/quince-demo/`.

La plantilla carga Google Fonts y fotos demostrativas desde sus dominios. Para una invitación final, se recomienda usar imágenes locales optimizadas y fuentes locales o alojadas con licencia en el propio repositorio.
