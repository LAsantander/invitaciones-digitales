/*
 * Catálogo demostrativo de invitaciones.
 * Cada preset es una base reutilizable. Personaliza solo ACTIVE_INVITATION.customization.
 * Todos los nombres, fechas y lugares de los presets son ejemplos, no datos de clientes.
 */
const sharedCopy = {
  introEyebrow: "Una invitación para ti",
  introButton: "Toca para abrir tu invitación",
  introFooter: "Con cariño, esperamos verte",
  heroCaption: "UN DÍA PARA RECORDAR",
  welcomeEyebrow: "CON ALEGRÍA QUEREMOS COMPARTIR",
  welcomeTitle: "Celebremos",
  welcomeEmphasis: "este momento",
  welcomeMessage: "Tu compañía hará que esta celebración sea más especial.",
  countdownEyebrow: "EL MOMENTO SE ACERCA",
  countdownTitle: "Cuenta regresiva",
  storyEyebrow: "UN CAPÍTULO A LA VEZ",
  storyTitle: "Nuestra",
  storyEmphasis: "historia",
  storySignoff: "Con cariño,",
  detailsEyebrow: "GUARDA LA FECHA",
  detailsTitle: "Información",
  detailsEmphasis: "del evento",
  scheduleMapLabel: "VER UBICACIÓN",
  dressLabel: "CÓDIGO DE VESTIMENTA",
  calendarLabel: "Agregar a mi calendario",
  galleryEyebrow: "RECUERDOS POR CREAR",
  galleryTitle: "Momentos",
  galleryEmphasis: "especiales",
  galleryNote: "Cada instante merece un recuerdo.",
  giftsEyebrow: "UN DETALLE PARA CELEBRAR",
  giftsTitle: "Mesa de",
  giftsEmphasis: "regalos",
  giftsMessage: "Si deseas tener un detalle, aquí encontrarás la información.",
  giftLinkLabel: "VER INFORMACIÓN DE REGALOS",
  rsvpEyebrow: "ESPERAMOS CONTAR CONTIGO",
  rsvpTitle: "¿Nos",
  rsvpEmphasis: "acompañas?",
  rsvpDeadlineLabel: "Por favor, confirma antes del",
  rsvpButton: "Enviar respuesta por WhatsApp",
  rsvpNote: "Tu respuesta nos ayuda a preparar cada detalle.",
  rsvpNameLabel: "Tu nombre",
  rsvpAttendanceLabel: "¿Asistirás?",
  rsvpSelectPlaceholder: "Selecciona una opción",
  rsvpYesOption: "Sí, asistiré",
  rsvpNoOption: "No podré asistir",
  rsvpGuestsLabel: "Acompañantes",
  rsvpNoGuests: "Sin acompañantes",
  rsvpMessageLabel: "Mensaje (opcional)",
  extraEyebrow: "INFORMACIÓN ADICIONAL",
  extraTitle: "Detalles para tener en cuenta",
  footerEyebrow: "CON MUCHO CARIÑO",
  footerCredit: "HECHO CON AMOR",
  shareLabel: "Compartir invitación"
};

const commonFonts = {
  heading: "'Cormorant Garamond', Georgia, serif",
  body: "'DM Sans', Arial, sans-serif",
  googleFontsUrl: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@300;400;500;600&display=swap"
};

function createPreset(data) {
  const hasStory = Boolean(data.story);
  const hasSchedule = Array.isArray(data.schedule) && data.schedule.length > 0;
  const hasDressCode = Boolean(data.dressCode);
  const hasGallery = Array.isArray(data.gallery) && data.gallery.length > 0;
  return {
    demoData: true,
    category: { id: data.id, label: data.label },
    visualTemplate: data.visualTemplate,
    presentation: {
      hero: data.hero,
      showPeopleRoles: Boolean(data.showPeopleRoles),
      peopleRolesTitle: data.peopleRolesTitle || "PROTAGONISTAS",
      signature: data.signature || "",
      decorations: data.decorations || {}
    },
    people: data.people,
    content: {
      copy: { ...sharedCopy, ...(data.copy || {}) },
      story: data.story || "",
      additionalInfo: data.additionalInfo || [],
      extra: data.extra || {}
    },
    event: {
      date: data.date || "2027-12-31T18:00:00-05:00",
      dateLabel: data.dateLabel || "8 de Febrero del 2027",
      shortDate: data.shortDate || "FECHA DEMO",
      timezone: "America/Panama",
      durationMinutes: data.durationMinutes || 240,
      schedule: data.schedule || [],
      dressCode: data.dressCode || null
    },
    rsvp: {
      enabled: true,
      deadline: data.rsvpDeadline || "2027-12-01",
      phone: "50765709073",
      maxGuests: data.maxGuests ?? 0,
      messages: data.rsvpMessages || {}
    },
    gifts: { enabled: Boolean(data.giftsEnabled), url: "" },
    media: {
      images: data.images || {},
      gallery: data.gallery || [],
      music: { mode: "file", file: "assets/music/audio1.mp3", volume: 0.16 }
    },
    appearance: {
      colors: data.colors,
      fonts: data.fonts || commonFonts,
      decorations: {
        monogramText: data.monogram || "✦",
        flower: "✿",
        sectionMark: "✳",
        sparkles: true,
        ...(data.appearanceDecorations || {})
      }
    },
    sections: {
      welcome: true,
      countdown: true,
      story: hasStory,
      peopleRoles: Boolean(data.showPeopleRoles),
      schedule: hasSchedule,
      dressCode: hasDressCode,
      additionalInfo: Boolean(data.additionalInfo?.length),
      gallery: hasGallery,
      gifts: Boolean(data.giftsEnabled),
      rsvp: data.rsvpEnabled !== false,
      extra: false
    }
  };
}

const weddingImages = {
  hero: { src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=82", alt: "Fotografía de muestra de una boda" },
  story: { src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=82", alt: "Fotografía de muestra de una pareja" },
  rsvp: { src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=82", alt: "Fotografía de muestra de una celebración" }
};

window.INVITATION_PRESETS = {
  wedding: createPreset({
    id: "wedding", label: "Boda", visualTemplate: "luxury-romantic",
    people: [{ name: "Persona de ejemplo A", role: "Protagonista" }, { name: "Persona de ejemplo B", role: "Protagonista" }],
    hero: { primary: "Persona de ejemplo A", connector: "&", secondary: "Persona de ejemplo B" }, signature: "Persona de ejemplo A & Persona de ejemplo B", monogram: "A & B",
    copy: {
      cardTitle: "Nos casamos", heroEyebrow: "JUNTOS, PARA SIEMPRE", heroCaption: "UNA CELEBRACIÓN DEL AMOR",
      welcomeEyebrow: "CON EL CORAZÓN LLENO DE ALEGRÍA", welcomeTitle: "Hay días que se quedan", welcomeEmphasis: "para siempre",
      welcomeMessage: "Y queremos vivir este junto a las personas que más queremos. Será un honor contar contigo en el comienzo de nuestra historia favorita.",
      storyEyebrow: "UN CAPÍTULO A LA VEZ", storyTitle: "Nuestra", storyEmphasis: "historia", storySignoff: "Con amor,",
      detailsEyebrow: "GUARDA LA FECHA", detailsTitle: "El día de", detailsEmphasis: "nuestros sueños",
      giftsEyebrow: "TU PRESENCIA ES EL MEJOR REGALO", giftsTitle: "Si deseas tener", giftsEmphasis: "un detalle con nosotros",
      giftsMessage: "Hemos preparado una mesa de regalos para quienes quieran acompañarnos con un obsequio.",
      rsvpEyebrow: "HASTA QUE LLEGUE EL GRAN DÍA", rsvpTitle: "¿Nos", rsvpEmphasis: "acompañas?",
      rsvpDeadlineLabel: "Por favor, confírmanos antes del", rsvpButton: "Enviar confirmación por WhatsApp",
      rsvpNote: "Tu respuesta nos ayuda a preparar cada detalle.", footerEyebrow: "CON TODO NUESTRO AMOR"
    },
    story: "Texto demostrativo: reemplázalo con la historia de la pareja antes de publicar esta invitación.",
    date: "2027-11-20T17:00:00-05:00", dateLabel: "Sábado, 20 de noviembre de 2027", shortDate: "20 · XI · 2027",
    schedule: [
      { id: "ceremony", kind: "ceremony", label: "CEREMONIA", place: "Jardín de los Olivos (demo)", time: "5:00 p. m.", address: "Dirección de demostración, Ciudad de Panamá", mapUrl: "" },
      { id: "reception", kind: "reception", label: "CELEBRACIÓN", place: "Salón Magnolia (demo)", time: "7:00 p. m.", address: "Dirección de demostración, Ciudad de Panamá", mapUrl: "" }
    ],
    dressCode: { title: "Formal · Jardín", note: "Texto de vestimenta demostrativo; reemplázalo con las indicaciones del evento." },
    additionalInfo: [{ title: "Puntualidad", text: "Información demostrativa: indica aquí la hora sugerida de llegada." }],
    maxGuests: 5, giftsEnabled: true, images: weddingImages,
    gallery: [
      { src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=82", alt: "Foto de muestra 1" },
      { src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=82", alt: "Foto de muestra 2" },
      { src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=82", alt: "Foto de muestra 3" }
    ],
    colors: { ink: "#27352d", gold: "#a8865b", cream: "#f7f3ed", blush: "#e9dfd3", deep: "#25342d" },
    rsvpMessages: {
      yes: "Hola, soy {guestName}. Confirmo que asistiré a {event} de {people}. Acompañantes: {guests}.",
      no: "Hola, soy {guestName}. Lamento informar que no podré asistir a {event} de {people}."
    }
  }),




  quinceanera: createPreset({
    id: "quinceanera", label: "Quinceaños", visualTemplate: "royal-xv",
    people: [{ name: "Nicole", role: "Quinceañera" }, { name: "Familia Pinto ", role: "Familia anfitriona" }],
    hero: { primary: "Nicole", connector: "·", secondary: "Mis XV" }, signature: "Nicole", monogram: "XV", showPeopleRoles: true,
    copy: {
      introButton: "Toca para abrir la invitación",
      cardTitle: "Mis quince años", heroEyebrow: "UNA NOCHE PARA SOÑAR", heroCaption: "MIS QUINCE AÑOS",
      welcomeEyebrow: "CON MUCHA ILUSIÓN", welcomeTitle: "Un sueño que", welcomeEmphasis: "quiero compartir",
      welcomeMessage: "Acompáñame a celebrar esta etapa tan especial junto a mi familia y amistades, en compañía de mis padres: el Sr. José Pinto y la Sra. Urbana Quiel.",
      storyEyebrow: "UN DÍA INOLVIDABLE", storyTitle: "Mi gran", storyEmphasis: "momento", storySignoff: "Con cariño,",
      detailsEyebrow: "RESERVA ESTA FECHA", detailsTitle: "La celebración", detailsEmphasis: "de mis XV",
      scheduleMapLabel: "VER UBICACIÓN", giftsEyebrow: "TU PRESENCIA ES MI MEJOR REGALO",
      giftsTitle: "Si deseas tener", giftsEmphasis: "un detalle especial",
      rsvpEyebrow: "TE ESPERO PARA CELEBRAR", rsvpTitle: "¿Vienes a", rsvpEmphasis: "mis XV?",
      rsvpDeadlineLabel: "Confirma tu asistencia antes del", footerEyebrow: "CON CARIÑO"
    },
    story: "Con la bendición de Dios y el amor de mi familia, hoy celebro uno de los momentos más especiales de mi vida. Me encantaría que me acompañaras a vivir este día tan importante para mí.",
    date: "2027-02-08T00:00:00-05:00", dateLabel: "Lunes, 8 de febrero de 2027", shortDate: "08 · II · 2027",
    schedule: [
      { id: "ceremony", kind: "ceremony", label: "CEREMONIA", place: "Ambroya", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" },
      { id: "party", kind: "party", label: "FIESTA", place: "Ambroya", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" }
    ],
    dressCode: { title: "Formal", note: "Por favor, evita vestir de lila o amarillo en cualquiera de sus tonalidades." },
    additionalInfo: [],
    maxGuests: 2, giftsEnabled: true,
    images: {
      hero: { src: "assets/images/portada.jpeg", alt: "Fotografía de portada de la quinceañera" },
      story: { src: "assets/images/historia.jpeg", alt: "Fotografía de la historia de la quinceañera" },
      rsvp: {src: "assets/images/rsvp.jpeg", alta: "Fotografia del rsvp"}
    },
    colors: { ink: "#030303", gold: "#c5a0d0", cream: "#fbf5fc", blush: "#efe0f1", deep: "#392945" },
    rsvpMessages: { yes: "Hola, soy {guestName}. Confirmo mi asistencia a {event} de {people}. Acompañantes: {guests}.", no: "Hola, soy {guestName}. No podré asistir a {event} de {people}." }
  }),






  birthday: createPreset({
    id: "birthday", label: "Cumpleaños", visualTemplate: "festive-birthday",
    people: [{ name: "Nombre de ejemplo", role: "Cumpleañero/a" }],
    hero: { primary: "Nombre de ejemplo", connector: "celebra", secondary: "su cumpleaños" }, signature: "Nombre de ejemplo", monogram: "★", showPeopleRoles: true,
    copy: {
      cardTitle: "¡Estás invitado!", heroEyebrow: "HOY HAY ALGO QUE CELEBRAR", heroCaption: "FIESTA DE CUMPLEAÑOS",
      welcomeEyebrow: "VEN A PASARLA BIEN", welcomeTitle: "Un año más", welcomeEmphasis: "para celebrar",
      welcomeMessage: "Me encantará compartir este día contigo. ¡Prepara las ganas de celebrar!",
      detailsEyebrow: "ANOTA LA FECHA", detailsTitle: "Nos vemos", detailsEmphasis: "para celebrar",
      scheduleMapLabel: "CÓMO LLEGAR", giftsEyebrow: "LO MEJOR ES CELEBRAR CONTIGO",
      giftsTitle: "Tu presencia", giftsEmphasis: "es suficiente",
      giftsMessage: "No hace falta traer regalos; ven con ganas de celebrar.",
      rsvpEyebrow: "AYÚDAME A ORGANIZAR", rsvpTitle: "¿Te", rsvpEmphasis: "apuntas?",
      rsvpDeadlineLabel: "Confirma antes del", rsvpYesOption: "Sí, allí estaré", rsvpNoOption: "Esta vez no podré",
      footerEyebrow: "¡NOS VEMOS EN LA FIESTA!"
    },
    schedule: [{ id: "party", kind: "party", label: "CELEBRACIÓN", place: "Lugar de ejemplo", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" }],
    additionalInfo: [{ title: "Ambiente", text: "Agrega aquí el tema o las indicaciones de la fiesta." }],
    maxGuests: 3, giftsEnabled: false,
    colors: { ink: "#383047", gold: "#f29c65", cream: "#fff7ee", blush: "#ffe5cf", deep: "#423653" },
    rsvpMessages: { yes: "Hola, soy {guestName}. Confirmo que asistiré a {event} de {people}. Acompañantes: {guests}.", no: "Hola, soy {guestName}. No podré asistir a {event} de {people}." }
  }),

  baptism: createPreset({
    id: "baptism", label: "Bautizo", visualTemplate: "soft-baptism",
    people: [{ name: "Nombre de ejemplo", role: "Bautizado/a" }, { name: "Familia de ejemplo", role: "Familia anfitriona" }],
    hero: { primary: "Nombre de ejemplo", connector: "·", secondary: "Mi bautizo" }, signature: "Familia de ejemplo", monogram: "✧", showPeopleRoles: true,
    copy: {
      cardTitle: "Mi bautizo", heroEyebrow: "CON ALEGRÍA Y GRATITUD", heroCaption: "UNA CELEBRACIÓN EN FAMILIA",
      welcomeEyebrow: "UN DÍA ESPECIAL PARA NUESTRA FAMILIA", welcomeTitle: "Acompáñanos", welcomeEmphasis: "en este día",
      welcomeMessage: "Nos alegra invitarte a compartir esta celebración familiar con nosotros.",
      detailsEyebrow: "GUARDA LA FECHA", detailsTitle: "Ceremonia y", detailsEmphasis: "celebración",
      scheduleMapLabel: "VER UBICACIÓN", giftsEyebrow: "GRACIAS POR ACOMPAÑARNOS",
      giftsTitle: "Tu presencia", giftsEmphasis: "es un regalo",
      rsvpEyebrow: "ESPERAMOS VERTE", rsvpTitle: "¿Nos", rsvpEmphasis: "acompañas?",
      rsvpDeadlineLabel: "Confirma antes del", footerEyebrow: "CON CARIÑO, NUESTRA FAMILIA"
    },
    schedule: [
      { id: "ceremony", kind: "ceremony", label: "CEREMONIA", place: "Lugar de ceremonia (demo)", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" },
      { id: "gathering", kind: "gathering", label: "REUNIÓN FAMILIAR", place: "Lugar de celebración (demo)", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" }
    ],
    dressCode: { title: "Formal familiar", note: "Indicaciones demostrativas; personalízalas según el evento." },
    additionalInfo: [{ title: "Familia anfitriona", text: "Reemplaza este texto con nombres o detalles que quieras compartir." }],
    maxGuests: 3, giftsEnabled: true,
    colors: { ink: "#30464c", gold: "#99b8b5", cream: "#f5faf8", blush: "#dcebe8", deep: "#29454b" },
    rsvpMessages: { yes: "Hola, soy {guestName}. Confirmo mi asistencia a {event} de {people}. Acompañantes: {guests}.", no: "Hola, soy {guestName}. Lamento no poder asistir a {event} de {people}." }
  }),

  babyShower: createPreset({
    id: "baby-shower", label: "Baby shower", visualTemplate: "soft-baby",
    people: [{ name: "Bebé de ejemplo", role: "Bebé por llegar" }, { name: "Familia de ejemplo", role: "Familia anfitriona" }],
    hero: { primary: "Bebé de ejemplo", connector: "·", secondary: "Baby shower" }, signature: "Familia de ejemplo", monogram: "♡", showPeopleRoles: true,
    copy: {
      cardTitle: "Baby shower", heroEyebrow: "UNA NUEVA AVENTURA ESTÁ POR LLEGAR", heroCaption: "CELEBREMOS EN FAMILIA",
      welcomeEyebrow: "CON MUCHA ILUSIÓN", welcomeTitle: "Esperamos", welcomeEmphasis: "al bebé",
      welcomeMessage: "Acompáñanos a celebrar la llegada de nuestro bebé y a compartir una tarde especial.",
      storyEyebrow: "UNA NUEVA HISTORIA COMIENZA", storyTitle: "Nuestra", storyEmphasis: "familia crece",
      storySignoff: "Con cariño,", detailsEyebrow: "RESERVA LA FECHA", detailsTitle: "La llegada", detailsEmphasis: "se celebra aquí",
      scheduleMapLabel: "VER UBICACIÓN", giftsEyebrow: "GRACIAS POR SER PARTE",
      giftsTitle: "Detalles para", giftsEmphasis: "el bebé",
      giftsMessage: "Agrega aquí una lista de regalos o una nota para las personas invitadas.",
      rsvpEyebrow: "NOS AYUDAS A PREPARARLO TODO", rsvpTitle: "¿Vienes a", rsvpEmphasis: "celebrar?",
      rsvpDeadlineLabel: "Confirma antes del", footerEyebrow: "CON CARIÑO, NUESTRA FAMILIA"
    },
    story: "Texto demostrativo: comparte aquí una nota sobre la llegada del bebé.",
    schedule: [{ id: "shower", kind: "gathering", label: "BABY SHOWER", place: "Lugar de ejemplo", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" }],
    additionalInfo: [{ title: "Sugerencias", text: "Puedes agregar aquí tema, colores o detalles de la celebración." }],
    maxGuests: 2, giftsEnabled: true,
    colors: { ink: "#405044", gold: "#b68c7a", cream: "#fbf6f1", blush: "#efdfd5", deep: "#46564a" },
    rsvpMessages: { yes: "Hola, soy {guestName}. Confirmo mi asistencia a {event} de {people}. Acompañantes: {guests}.", no: "Hola, soy {guestName}. No podré asistir a {event} de {people}." }
  }),

  graduation: createPreset({
    id: "graduation", label: "Graduación", visualTemplate: "modern-graduation",
    people: [{ name: "Nombre de ejemplo", role: "Graduado/a" }, { name: "Familia de ejemplo", role: "Familia anfitriona" }],
    hero: { primary: "Nombre de ejemplo", connector: "·", secondary: "Graduación" }, signature: "Nombre de ejemplo", monogram: "✦", showPeopleRoles: true,
    copy: {
      cardTitle: "¡Lo logré!", heroEyebrow: "UN LOGRO QUE MERECE CELEBRARSE", heroCaption: "FELICIDADES, GRADUADO/A",
      welcomeEyebrow: "GRACIAS POR ACOMPAÑARME", welcomeTitle: "Un capítulo", welcomeEmphasis: "se completa",
      welcomeMessage: "Quiero celebrar este logro con las personas que me acompañaron durante el camino.",
      storyEyebrow: "EL ESFUERZO VALIÓ LA PENA", storyTitle: "Un logro", storyEmphasis: "compartido",
      detailsEyebrow: "GUARDA LA FECHA", detailsTitle: "Ceremonia y", detailsEmphasis: "celebración",
      scheduleMapLabel: "VER UBICACIÓN", giftsEyebrow: "GRACIAS POR ACOMPAÑARME",
      giftsTitle: "Tu presencia", giftsEmphasis: "es lo importante",
      rsvpEyebrow: "AYÚDAME A ORGANIZAR", rsvpTitle: "¿Te unes a", rsvpEmphasis: "celebrar?",
      rsvpDeadlineLabel: "Confirma antes del", footerEyebrow: "¡LO LOGRAMOS!"
    },
    story: "Texto demostrativo: agrega aquí una nota de agradecimiento o una breve historia del camino de graduación.",
    schedule: [
      { id: "ceremony", kind: "ceremony", label: "GRADUACIÓN", place: "Lugar de ceremonia (demo)", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" },
      { id: "celebration", kind: "party", label: "CELEBRACIÓN", place: "Lugar de celebración (demo)", time: "Hora por confirmar", address: "Dirección de demostración", mapUrl: "" }
    ],
    dressCode: { title: "Semi formal", note: "Indicaciones demostrativas; cambia el código de vestimenta según el evento." },
    additionalInfo: [{ title: "Logro", text: "Puedes agregar aquí programa, especialidad o una dedicatoria." }],
    maxGuests: 3, giftsEnabled: false,
    colors: { ink: "#1f3448", gold: "#c4a35a", cream: "#f5f7fa", blush: "#dfe7ef", deep: "#20374b" },
    rsvpMessages: { yes: "Hola, soy {guestName}. Confirmo mi asistencia a {event} de {people}. Acompañantes: {guests}.", no: "Hola, soy {guestName}. No podré asistir a {event} de {people}." }
  })
};

/* Selecciona una categoría y una plantilla. Los cambios de cliente van en customization. */
window.ACTIVE_INVITATION = {
  category: "quinceanera",
  visualTemplate: "royal-xv",
  customization: {}
};
