(() => {
  'use strict';

  function mergeConfig(base, changes) {
    if (Array.isArray(changes)) return changes.map(item => item && typeof item === 'object' ? mergeConfig({}, item) : item);
    if (!changes || typeof changes !== 'object') return changes === undefined ? base : changes;
    const result = { ...(base && typeof base === 'object' && !Array.isArray(base) ? base : {}) };
    Object.entries(changes).forEach(([key, value]) => {
      result[key] = value && typeof value === 'object' && !Array.isArray(value)
        ? mergeConfig(result[key], value)
        : Array.isArray(value) ? mergeConfig([], value) : value;
    });
    return result;
  }

  const active = window.ACTIVE_INVITATION || { category: 'wedding', customization: {} };
  const preset = window.INVITATION_PRESETS?.[active.category];
  if (!preset) {
    document.body.textContent = 'No se pudo cargar la invitación. Revisa config.js.';
    return;
  }
  const model = mergeConfig(preset, active.customization || {});
  const schedule = Array.isArray(model.event?.schedule) ? model.event.schedule : [];
  const firstPerson = model.people?.[0] || { name: 'Invitado' };
  const secondPerson = model.people?.[1] || { name: '' };
  const hero = model.presentation?.hero || {};
  const dressCode = model.event?.dressCode || {};
  const cfg = {
    type: model.category?.label || 'Invitación',
    template: active.visualTemplate || model.visualTemplate || 'luxury-romantic',
    categoryId: model.category?.id || active.category,
    names: {
      one: hero.primary ?? firstPerson.name,
      two: hero.secondary ?? secondPerson.name,
      connector: hero.connector ?? '&',
      monogram: model.appearance?.decorations?.monogramText || model.monogram
    },
    people: model.people || [],
    presentation: model.presentation || {},
    storySignature: model.presentation?.signature || '',
    copy: model.content?.copy || {},
    story: model.content?.story || '',
    additionalInfo: model.content?.additionalInfo || [],
    extra: model.content?.extra || {},
    event: {
      ...model.event,
      ceremony: schedule.find(item => item.kind === 'ceremony') || {},
      reception: schedule.find(item => item.kind === 'reception') || {},
      dressCode: dressCode.title || '',
      dressNote: dressCode.note || '',
      rsvpDeadline: model.rsvp?.deadline || '',
      rsvpPhone: model.rsvp?.phone || '',
      rsvpMaxGuests: model.rsvp?.maxGuests ?? 0
    },
    images: model.media?.images || {},
    gallery: model.media?.gallery || [],
    music: model.media?.music || { mode: 'synth', volume: 0.15 },
    rsvp: model.rsvp || {},
    rsvpMessages: model.rsvp?.messages || {},
    giftUrl: model.gifts?.url || '',
    sections: model.sections || {},
    colors: model.appearance?.colors || {},
    fonts: model.appearance?.fonts || {},
    decorations: model.appearance?.decorations || {}
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const copy = cfg.copy || {};
  const sections = cfg.sections || {};
  const eventDate = new Date(cfg.event.date);
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(String(cfg.event.date || ''));
  const validDate = Number.isFinite(eventDate.getTime()) && hasTimezone;
  const monogram = cfg.names.monogram || `${cfg.names.one?.[0] || ''} & ${cfg.names.two?.[0] || ''}`;
  document.body.dataset.category = cfg.categoryId || 'event';

  const text = (selector, value) => $$(selector).forEach(node => { node.textContent = value == null ? '' : String(value); });
  const safeWebUrl = value => {
    if (!value) return '';
    try {
      const parsed = new URL(value, window.location.href);
      return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '';
    } catch (_) { return ''; }
  };
  const safeImageUrl = value => {
    const url = safeWebUrl(value);
    return url && (url.startsWith('https:') || url.startsWith('http:')) ? url : '';
  };
  const cssImage = url => `url("${url.replace(/["\\\n\r]/g, '')}")`;
  const toast = message => {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove('show'), 3200);
  };
  const safeDateLabel = () => {
    if (cfg.event.dateLabel) return cfg.event.dateLabel;
    if (!validDate) return 'Fecha por confirmar';
    return new Intl.DateTimeFormat('es', { dateStyle: 'full', timeZone: cfg.event.timezone || undefined }).format(eventDate);
  };
  const dateLabel = safeDateLabel();
  const shortDate = cfg.event.shortDate || (validDate
    ? new Intl.DateTimeFormat('es', { day: '2-digit', month: 'short', year: 'numeric', timeZone: cfg.event.timezone || undefined }).format(eventDate)
    : '');

  // Datos visibles y metadatos
  document.body.dataset.template = cfg.template || 'luxury-romantic';
  document.documentElement.style.setProperty('--ink', cfg.colors?.ink || '#27352d');
  document.documentElement.style.setProperty('--gold', cfg.colors?.gold || '#a8865b');
  document.documentElement.style.setProperty('--cream', cfg.colors?.cream || '#f7f3ed');
  document.documentElement.style.setProperty('--blush', cfg.colors?.blush || '#e9dfd3');
  document.documentElement.style.setProperty('--deep', cfg.colors?.deep || '#25342d');
  document.documentElement.style.setProperty('--serif', cfg.fonts?.heading || "'Cormorant Garamond', Georgia, serif");
  document.documentElement.style.setProperty('--sans', cfg.fonts?.body || "'DM Sans', Arial, sans-serif");
  if (cfg.fonts?.googleFontsUrl) {
    const fontUrl = safeWebUrl(cfg.fonts.googleFontsUrl);
    if (fontUrl?.startsWith('https://fonts.googleapis.com/')) $('#googleFonts').href = fontUrl;
  }
  const participantNames = [cfg.names.one, cfg.names.two].filter(Boolean).join(` ${cfg.names.connector || '&'} `);
  const eventPeople = cfg.presentation.signature || participantNames;
  const pageTitle = `${eventPeople || cfg.type} · ${cfg.type || 'Invitación'}`;
  document.title = pageTitle;
  $('meta[name="description"]')?.setAttribute('content', `${cfg.type || 'Invitación'}${participantNames ? ` de ${participantNames}` : ''}. ${dateLabel}.`);
  $('meta[property="og:title"]')?.setAttribute('content', pageTitle);
  $('meta[property="og:description"]')?.setAttribute('content', copy.welcomeMessage || 'Nos encantará compartir este día contigo.');
  text('[data-name-one]', cfg.names.one);
  text('[data-name-two]', cfg.names.two);
  text('[data-name-connector]', cfg.names.connector || '&');
  $$('[data-name-two-wrap]').forEach(node => { node.hidden = !cfg.names.two; });
  $$('[data-name-connector]').forEach(node => { node.hidden = !cfg.names.two; });
  text('[data-monogram]', monogram);
  text('[data-event-type]', cfg.type || 'EVENTO');
  text('[data-date-long]', dateLabel);
  text('[data-date-short]', shortDate);
  text('[data-intro-eyebrow]', copy.introEyebrow);
  text('[data-open-label]', copy.introButton);
  text('[data-intro-footer]', copy.introFooter);
  text('[data-card-title]', copy.cardTitle);
  text('[data-hero-eyebrow]', copy.heroEyebrow);
  text('[data-hero-caption]', copy.heroCaption);
  text('[data-welcome-eyebrow]', copy.welcomeEyebrow);
  text('[data-welcome-title]', copy.welcomeTitle);
  text('[data-welcome-emphasis]', copy.welcomeEmphasis);
  text('[data-welcome-copy]', copy.welcomeMessage);
  text('[data-countdown-eyebrow]', copy.countdownEyebrow);
  text('[data-countdown-title]', copy.countdownTitle);
  text('[data-story-eyebrow]', copy.storyEyebrow);
  text('[data-story-title]', copy.storyTitle);
  text('[data-story-emphasis]', copy.storyEmphasis);
  text('[data-story]', cfg.story);
  text('[data-story-sign]', `${copy.storySignoff || ''} ${cfg.presentation.signature || participantNames}`.trim());
  text('[data-details-eyebrow]', copy.detailsEyebrow);
  text('[data-details-title]', copy.detailsTitle);
  text('[data-details-emphasis]', copy.detailsEmphasis);
  text('[data-dress-label]', copy.dressLabel);
  text('[data-dress-code]', cfg.event.dressCode);
  text('[data-dress-note]', cfg.event.dressNote);
  if (cfg.template === 'royal-xv') {
    const dressNote = $('[data-dress-note]');
    const colorHearts = document.createElement('span');
    colorHearts.className = 'dress-code-color-hearts';
    colorHearts.setAttribute('role', 'img');
    colorHearts.setAttribute('aria-label', 'Colores que se deben evitar: lila y amarillo en todas sus tonalidades');
    ['lilac-light', 'lavender', 'violet', 'yellow-light', 'yellow', 'gold'].forEach(color => {
      const heart = document.createElement('span');
      heart.className = `dress-code-color-heart is-${color}`;
      heart.setAttribute('aria-hidden', 'true');
      heart.textContent = '♥';
      colorHearts.append(heart);
    });
    dressNote.insertAdjacentElement('afterend', colorHearts);
  }
  text('[data-calendar-label]', copy.calendarLabel);
  text('[data-gallery-eyebrow]', copy.galleryEyebrow);
  text('[data-gallery-title]', copy.galleryTitle);
  text('[data-gallery-emphasis]', copy.galleryEmphasis);
  text('[data-gallery-note]', copy.galleryNote);
  text('[data-gifts-eyebrow]', copy.giftsEyebrow);
  text('[data-gifts-title]', copy.giftsTitle);
  text('[data-gifts-emphasis]', copy.giftsEmphasis);
  text('[data-gifts-copy]', copy.giftsMessage);
  text('[data-gift-label]', copy.giftLinkLabel);
  text('[data-rsvp-eyebrow]', copy.rsvpEyebrow);
  text('[data-rsvp-title]', copy.rsvpTitle);
  text('[data-rsvp-emphasis]', copy.rsvpEmphasis);
  text('[data-rsvp-deadline-label]', copy.rsvpDeadlineLabel);
  text('[data-rsvp-button]', copy.rsvpButton);
  text('[data-rsvp-note]', copy.rsvpNote);
  text('[data-rsvp-name-label]', copy.rsvpNameLabel || 'Tu nombre');
  text('[data-rsvp-attendance-label]', copy.rsvpAttendanceLabel || '¿Asistirás?');
  text('[data-rsvp-select-placeholder]', copy.rsvpSelectPlaceholder || 'Selecciona una opción');
  text('[data-rsvp-yes]', copy.rsvpYesOption || 'Sí, asistiré');
  text('[data-rsvp-no]', copy.rsvpNoOption || 'No podré asistir');
  text('[data-rsvp-guests-label]', copy.rsvpGuestsLabel || 'Acompañantes');
  text('[data-rsvp-message-label]', copy.rsvpMessageLabel || 'Mensaje (opcional)');
  text('[data-extra-eyebrow]', cfg.extra?.eyebrow || copy.extraEyebrow);
  text('[data-extra-title]', cfg.extra?.title || copy.extraTitle);
  text('[data-footer-eyebrow]', copy.footerEyebrow);
  text('[data-footer-credit]', copy.footerCredit);
  text('[data-share-label]', copy.shareLabel);
  text('[data-year]', validDate ? String(eventDate.getFullYear()) : String(new Date().getFullYear()));

  const roles = $('[data-people-roles]');
  if (roles && cfg.presentation.showPeopleRoles) {
    const heading = document.createElement('p');
    heading.className = 'eyebrow people-roles-title';
    heading.textContent = cfg.presentation.peopleRolesTitle || 'PROTAGONISTAS';
    roles.append(heading);
    (cfg.people || []).forEach(person => {
      const item = document.createElement('div');
      item.className = 'people-role';
      const name = document.createElement('strong');
      const role = document.createElement('span');
      name.textContent = person.name || '';
      role.textContent = person.role || '';
      item.append(name, role);
      roles.append(item);
    });
  } else if (roles) roles.classList.add('is-disabled');

  // Imágenes, enlaces y secciones opcionales
  for (const [selector, image] of [['.hero-photo', cfg.images?.hero], ['.story-photo', cfg.images?.story], ['.rsvp-image', cfg.images?.rsvp]]) {
    const node = $(selector);
    const url = safeImageUrl(image?.src);
    if (url) node.style.backgroundImage = cssImage(url);
    else node.classList.add('image-placeholder');
    node.setAttribute('aria-label', image?.alt || '');
  }
  const scheduleNode = $('#schedule');
  (cfg.event.schedule || []).forEach((activity, index) => {
    const article = document.createElement('article');
    const kind = String(activity.kind || 'activity').replace(/[^a-z0-9-]/gi, '').toLowerCase();
    article.className = `detail-card schedule-card schedule-card--${kind}`;
    const icon = document.createElement('span'); icon.className = 'detail-icon'; icon.setAttribute('aria-hidden', 'true');
    icon.textContent = activity.icon || ['✧', '♡', '✦', '♧'][index % 4];
    const eyebrow = document.createElement('p'); eyebrow.className = 'eyebrow'; eyebrow.textContent = activity.label || `ACTIVIDAD ${index + 1}`;
    const title = document.createElement('h3'); title.textContent = activity.place || activity.title || '';
    article.append(icon, eyebrow, title);
    [activity.time, activity.address].filter(Boolean).forEach(value => { const p = document.createElement('p'); p.textContent = value; article.append(p); });
    const mapUrl = safeWebUrl(activity.mapUrl || cfg.event.mapUrl);
    if (mapUrl) {
      const link = document.createElement('a'); link.className = 'text-link'; link.href = mapUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = activity.mapLabel || copy.scheduleMapLabel || 'VER UBICACIÓN';
      article.append(link);
    }
    scheduleNode.append(article);
  });
  if (!(cfg.event.schedule || []).length) scheduleNode.classList.add('is-disabled');

  $$('[data-decoration]').forEach(node => {
    const key = node.dataset.decoration;
    if (cfg.decorations?.[key] !== undefined) node.textContent = cfg.decorations[key];
    else if (cfg.presentation?.decorations?.[key] !== undefined) node.textContent = cfg.presentation.decorations[key];
  });
  const giftLink = $('[data-gift-link]');
  const validGiftUrl = safeWebUrl(cfg.giftUrl);
  if (validGiftUrl && !validGiftUrl.includes('example.com')) giftLink.href = validGiftUrl;
  else {
    giftLink.hidden = true;
    if (cfg.sections?.gifts === true) giftLink.hidden = false;
    giftLink.addEventListener('click', event => { event.preventDefault(); toast('Agrega el enlace de regalos en config.js.'); });
    giftLink.removeAttribute('target');
  }

  const photoList = Array.isArray(cfg.gallery) ? cfg.gallery.map(item => typeof item === 'string' ? { src: item, alt: '' } : item).filter(item => safeImageUrl(item?.src)) : [];
  const gallery = $('#gallery');
  photoList.forEach((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `gallery-item${index === 0 ? ' gallery-large' : ''}`;
    button.setAttribute('aria-label', `Ver fotografía ${index + 1}: ${photo.alt || 'sin descripción'}`);
    const image = document.createElement('img');
    image.src = safeImageUrl(photo.src);
    image.alt = photo.alt || `Fotografía ${index + 1} del evento`;
    image.loading = 'lazy';
    image.decoding = 'async';
    button.append(image);
    gallery.append(button);
  });
  if (!photoList.length) $('[data-section="gallery"]').classList.add('is-disabled');

  const additionalInfo = $('#additionalInfo');
  (Array.isArray(cfg.additionalInfo) ? cfg.additionalInfo : []).forEach(item => {
    const article = document.createElement('article');
    const heading = document.createElement('h3');
    const paragraph = document.createElement('p');
    heading.textContent = item.title || '';
    paragraph.textContent = item.text || '';
    article.append(heading, paragraph);
    additionalInfo.append(article);
  });
  const extra = $('#extraContent');
  if (cfg.extra?.text) { const p = document.createElement('p'); p.textContent = cfg.extra.text; extra.append(p); }
  if (Array.isArray(cfg.extra?.items)) cfg.extra.items.forEach(item => {
    const article = document.createElement('article');
    const h = document.createElement('h3'); const p = document.createElement('p');
    h.textContent = item.title || ''; p.textContent = item.text || '';
    article.append(h, p); extra.append(article);
  });
  $$('[data-section]').forEach(section => {
    const key = section.dataset.section;
    if (Object.hasOwn(sections, key) && sections[key] === false) section.classList.add('is-disabled');
  });
  const detailCards = $$('.detail-card');
  const visibleDetailCards = detailCards.filter(card => !card.classList.contains('is-disabled'));
  if (!visibleDetailCards.length) $('.detail-grid').classList.add('is-disabled');
  if (!additionalInfo.children.length) $('[data-section="additionalInfo"]').classList.add('is-disabled');
  if (!extra.children.length) $('#extraSection').classList.add('is-disabled');
  if (!photoList.length) { $('[data-nav-gallery]').hidden = true; $('[data-mobile-gallery]').hidden = true; }
  if (sections.story === false) { $('[data-nav-story]').hidden = true; $('[data-mobile-story]').hidden = true; }
  if (sections.rsvp === false) {
    $('#asistencia').classList.add('is-disabled');
    $$('.desktop-nav a[href="#asistencia"], .mobile-nav a[href="#asistencia"]').forEach(link => { link.hidden = true; });
  }

  const deadlineNode = $('[data-rsvp-deadline]');
  if (cfg.event.rsvpDeadline && /^\d{4}-\d{2}-\d{2}$/.test(cfg.event.rsvpDeadline)) {
    const deadlineDate = new Date(`${cfg.event.rsvpDeadline}T12:00:00Z`);
    deadlineNode.textContent = Number.isFinite(deadlineDate.getTime())
      ? new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(deadlineDate)
      : 'la fecha indicada';
  } else deadlineNode.textContent = 'lo antes posible';

  // Sobre y reproducción de audio solo tras una acción explícita del invitado
  const intro = $('#intro');
  const invitation = $('#invitation');
  const openButton = $('#openInvitation');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function triggerXvOpeningEffects() {
    const bounds = openButton.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const wave = document.createElement('span');
    wave.className = 'xv-opening-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.left = `${centerX}px`;
    wave.style.top = `${centerY}px`;
    intro.append(wave);

    const burst = document.createElement('span');
    burst.className = 'xv-opening-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = `${centerX}px`;
    burst.style.top = `${centerY}px`;
    for (let index = 0; index < 14; index++) {
      const particle = document.createElement('i');
      const angle = (Math.PI * 2 * index) / 14 + Math.random() * .32;
      const distance = 55 + Math.random() * 115;
      particle.style.setProperty('--xv-burst-x', `${Math.cos(angle) * distance}px`);
      particle.style.setProperty('--xv-burst-y', `${Math.sin(angle) * distance}px`);
      particle.style.animationDelay = `${Math.random() * .12}s`;
      burst.append(particle);
    }
    intro.append(burst);
    openButton.classList.add('xv-igniting');
    intro.classList.add('xv-magic-opening');
    window.setTimeout(() => {
      wave.remove();
      burst.remove();
      openButton.classList.remove('xv-igniting');
      intro.classList.remove('xv-magic-opening');
    }, 1450);
  }

  openButton.addEventListener('click', () => {
    if (intro.classList.contains('is-opening') || openButton.disabled) return;
    const isXvEnvelope = cfg.template === 'royal-xv';
    openButton.disabled = true;
    if (cfg.template === 'royal-xv' && cfg.decorations?.sparkles !== false && !prefersReducedMotion) {
      triggerXvOpeningEffects();
    }
    intro.classList.add('is-opening');
    if (isXvEnvelope) {
      const cardLiftDelay = prefersReducedMotion ? 30 : 680;
      const cardRevealDelay = prefersReducedMotion ? 60 : 1480;
      window.setTimeout(() => intro.classList.add('card-lifting'), cardLiftDelay);
      window.setTimeout(() => intro.classList.add('card-revealed'), cardRevealDelay);
    }
    invitation.removeAttribute('inert');
    invitation.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-open');
    intro.setAttribute('aria-hidden', 'true');
    invitation.focus({ preventScroll: true });
    const introFadeDelay = isXvEnvelope ? (prefersReducedMotion ? 130 : 2860) : 1450;
    const introHideDelay = isXvEnvelope ? (prefersReducedMotion ? 180 : 3900) : 2500;
    window.setTimeout(() => { intro.classList.add('is-hidden'); window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }); }, introFadeDelay);
    window.setTimeout(() => { intro.hidden = true; }, introHideDelay);
    playMusic();
  });

  function renderCountdownCalendar() {
    const calendar = $('[data-event-calendar]');
    if (!calendar || cfg.template !== 'royal-xv' || !validDate) return;

    const dateParts = new Intl.DateTimeFormat('en-US', {
      timeZone: cfg.event.timezone || 'America/Panama', year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(eventDate);
    const parts = Object.fromEntries(dateParts.map(part => [part.type, part.value]));
    const year = Number(parts.year);
    const month = Number(parts.month);
    const eventDay = Number(parts.day);
    const monthDate = new Date(Date.UTC(year, month - 1, 1));
    const rawMonthLabel = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthDate);
    const monthLabel = `${rawMonthLabel.charAt(0).toLocaleUpperCase('es')}${rawMonthLabel.slice(1)}`;
    text('[data-event-calendar-month]', monthLabel);

    const grid = $('[data-event-calendar-grid]', calendar);
    const weekdays = [
      ['L', 'lunes'], ['M', 'martes'], ['X', 'miércoles'], ['J', 'jueves'],
      ['V', 'viernes'], ['S', 'sábado'], ['D', 'domingo']
    ];
    weekdays.forEach(([label, name]) => {
      const weekday = document.createElement('span');
      weekday.className = 'countdown-calendar-weekday';
      weekday.setAttribute('role', 'columnheader');
      weekday.setAttribute('aria-label', name);
      weekday.textContent = label;
      grid.append(weekday);
    });

    const mondayFirstOffset = (monthDate.getUTCDay() + 6) % 7;
    for (let index = 0; index < mondayFirstOffset; index++) {
      const empty = document.createElement('span');
      empty.className = 'countdown-calendar-empty';
      empty.setAttribute('aria-hidden', 'true');
      grid.append(empty);
    }

    const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let day = 1; day <= dayCount; day++) {
      const cell = document.createElement('span');
      cell.className = day === eventDay ? 'countdown-calendar-day is-event-day' : 'countdown-calendar-day';
      cell.setAttribute('role', 'gridcell');
      if (day === eventDay) {
        cell.setAttribute('aria-current', 'date');
        cell.setAttribute('aria-label', `Día del evento: ${day} de ${monthLabel}`);
        const sun = document.createElement('span');
        sun.className = 'countdown-event-sun';
        sun.setAttribute('aria-hidden', 'true');
        const face = document.createElement('span');
        face.className = 'countdown-event-sun-face';
        const eyes = document.createElement('i');
        eyes.className = 'countdown-event-sun-eyes';
        eyes.textContent = '♥ ♥';
        const smile = document.createElement('i');
        smile.className = 'countdown-event-sun-smile';
        face.append(eyes, smile);
        sun.append(face);
        const dayNumber = document.createElement('span');
        dayNumber.className = 'countdown-event-day-number';
        dayNumber.textContent = String(day);
        cell.append(sun, dayNumber);
      } else {
        cell.textContent = String(day);
      }
      grid.append(cell);
    }
    $('[data-event-calendar-layout]').hidden = false;
  }
  renderCountdownCalendar();

  // Cuenta regresiva al instante absoluto definido con offset en config.js
  let countdownTimer;
  function updateCountdown() {
    if (!validDate) {
      $('#countdown').hidden = true;
      $('#countdownMessage').textContent = 'Revisa la fecha ISO y su zona horaria en config.js.';
      clearInterval(countdownTimer);
      return;
    }
    let remaining = eventDate.getTime() - Date.now();
    if (remaining <= 0) {
      $('#countdown').hidden = true;
      $('#countdownMessage').textContent = cfg.copy?.eventDayMessage || '¡Hoy celebramos juntos!';
      clearInterval(countdownTimer);
      return;
    }
    const days = Math.floor(remaining / 86400000); remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000); remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    $('#days').textContent = String(days).padStart(2, '0');
    $('#hours').textContent = String(hours).padStart(2, '0');
    $('#minutes').textContent = String(minutes).padStart(2, '0');
    $('#seconds').textContent = String(seconds).padStart(2, '0');
  }
  updateCountdown();
  countdownTimer = window.setInterval(updateCountdown, 1000);

  let audio = null;
  let audioContext = null;
  let synthTimer = null;
  let musicOn = false;
  let chordIndex = 0;
  const chords = [[196, 246.94, 293.66, 392], [174.61, 220, 261.63, 349.23], [130.81, 196, 261.63, 329.63], [146.83, 220, 293.66, 369.99]];
  function playChord() {
    if (!audioContext || !musicOn) return;
    const now = audioContext.currentTime;
    const chord = chords[chordIndex++ % chords.length];
    chord.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = index === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime((cfg.music?.volume ?? 0.18) * (index === 0 ? 0.42 : 0.12), now + 1.8);
      gain.gain.setTargetAtTime(0.0001, now + 5.4, 1.4);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(now); oscillator.stop(now + 10);
    });
  }
  async function playMusic() {
    const toggle = $('#soundToggle');
    try {
      if (cfg.music?.mode === 'file' && cfg.music.file) {
        if (!audio) {
          const fileUrl = safeWebUrl(cfg.music.file);
          if (!fileUrl) { toast('La ruta del archivo de música no es válida.'); return; }
          audio = new Audio(fileUrl);
          audio.loop = true;
          audio.volume = Math.min(1, Math.max(0, Number(cfg.music.volume ?? 0.18)));
          audio.addEventListener('error', () => { musicOn = false; toggle.setAttribute('aria-pressed', 'false'); toast('No se pudo cargar el archivo de música. Revisa su ruta.'); });
        }
        if (!audio.src) { toast('La ruta del archivo de música no es válida.'); return; }
        await audio.play();
      } else {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) { toast('Este navegador no permite reproducir música.'); return; }
        audioContext ||= new AudioContextClass();
        await audioContext.resume();
        musicOn = true;
        playChord();
        clearInterval(synthTimer);
        synthTimer = window.setInterval(playChord, 6000);
      }
      musicOn = true;
      toggle.setAttribute('aria-pressed', 'true');
      toggle.setAttribute('aria-label', 'Pausar música');
    } catch (_) {
      musicOn = false;
      toast('Toca el botón Música para iniciar el audio.');
    }
  }
  function stopMusic() {
    musicOn = false;
    if (audio) audio.pause();
    if (audioContext?.state === 'running') audioContext.suspend();
    clearInterval(synthTimer);
    $('#soundToggle').setAttribute('aria-pressed', 'false');
    $('#soundToggle').setAttribute('aria-label', 'Activar música');
  }
  $('#soundToggle').addEventListener('click', () => musicOn ? stopMusic() : playMusic());

  // Calendario local descargable. Los horarios se guardan en UTC para evitar
  // desplazamientos distintos entre calendarios, respetando el instante ISO.
  const calendarButton = $('#calendarButton');
  if (!validDate) calendarButton.disabled = true;
  calendarButton.addEventListener('click', () => {
    if (!validDate) { toast('Configura una fecha ISO válida con zona horaria.'); return; }
    const duration = Math.max(30, Number(cfg.event.durationMinutes) || 300);
    const end = new Date(eventDate.getTime() + duration * 60000);
    const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const escapeICS = value => String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const primaryActivity = cfg.event.schedule?.[0] || {};
    const location = [primaryActivity.place, primaryActivity.address].filter(Boolean).join(', ');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitaciones Digitales//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', `UID:${crypto.randomUUID?.() || `${Date.now()}@invitacion.local`}`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(eventDate)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${escapeICS(`${cfg.type || 'Evento'}${eventPeople ? ` · ${eventPeople}` : ''}`)}`,
      `LOCATION:${escapeICS(location)}`, `DESCRIPTION:${escapeICS(cfg.copy?.calendarDescription || 'Nos encantará celebrar contigo.')}`,
      'END:VEVENT', 'END:VCALENDAR'
    ];
    const blobUrl = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    const slug = `${cfg.names.one}-${cfg.names.two}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    link.href = blobUrl; link.download = `${cfg.type?.toLowerCase() || 'evento'}-${slug || 'invitacion'}.ics`;
    document.body.append(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    toast('Descargamos el evento para tu calendario.');
  });

  // RSVP abre WhatsApp con el formulario completo; no guarda respuestas en la web.
  const rsvpForm = $('#rsvpForm');
  const attendanceSelect = $('#attendance');
  const guestCount = $('#guestCount');
  const guestCountWrap = $('#guestCountWrap');
  const maxGuests = Math.min(20, Math.max(0, Number(cfg.event.rsvpMaxGuests) || 0));
  for (let count = 0; count <= maxGuests; count++) {
    const option = document.createElement('option');
    option.value = String(count);
    option.textContent = count === 0 ? (copy.rsvpNoGuests || 'Sin acompañantes') : `${count} ${count === 1 ? 'acompañante' : 'acompañantes'}`;
    guestCount.append(option);
  }
  function updateGuestCount() {
    const attends = attendanceSelect.value === 'yes';
    guestCountWrap.hidden = !attends || maxGuests === 0;
    guestCount.disabled = !attends || maxGuests === 0;
    if (!attends) guestCount.value = '0';
  }
  attendanceSelect.addEventListener('change', updateGuestCount);
  updateGuestCount();
  rsvpForm.addEventListener('submit', event => {
    event.preventDefault();
    const status = $('#rsvpStatus');
    if (!rsvpForm.reportValidity()) return;
    const phone = String(cfg.event.rsvpPhone || '').replace(/\D/g, '');
    if (phone.length < 8 || phone.length > 15) {
      status.textContent = 'Configura en config.js un número de WhatsApp con código de país.';
      return;
    }
    const formData = new FormData(rsvpForm);
    const attending = formData.get('attendance') === 'yes';
    const guestName = String(formData.get('guestName')).trim();
    const guests = String(formData.get('guestCount') || '0');
    const template = attending ? cfg.rsvpMessages?.yes : cfg.rsvpMessages?.no;
    const responseText = template
      ? template.replaceAll('{guestName}', guestName).replaceAll('{event}', cfg.type || 'evento').replaceAll('{people}', eventPeople || 'la familia anfitriona').replaceAll('{guests}', guests)
      : `Hola, soy ${guestName}. ${attending ? 'Confirmo' : 'Lamento informar que no podré'} ${attending ? 'que asistiré' : 'asistir'} a ${cfg.type?.toLowerCase() || 'este evento'}${participantNames ? ` de ${participantNames}` : ''}.${attending ? ` Acompañantes: ${guests}.` : ''}`;
    const lines = [
      responseText,
      String(formData.get('guestMessage') || '').trim() ? `Mensaje: ${String(formData.get('guestMessage')).trim()}` : ''
    ].filter(Boolean);
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
    const link = document.createElement('a');
    link.href = whatsappUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
    document.body.append(link); link.click(); link.remove();
    status.textContent = 'WhatsApp se abrió con tu respuesta. Revísala y envíala para completar la confirmación.';
  });

  // Lightbox con navegación por botones y teclado.
  let activePhoto = 0;
  const lightbox = $('#lightbox');
  const lightboxImage = $('img', lightbox);
  function showPhoto(index) {
    if (!photoList.length) return;
    activePhoto = (index + photoList.length) % photoList.length;
    lightboxImage.src = safeImageUrl(photoList[activePhoto].src);
    lightboxImage.alt = photoList[activePhoto].alt || `Fotografía ${activePhoto + 1}`;
    $('.lightbox-count', lightbox).textContent = `${activePhoto + 1} / ${photoList.length}`;
    $('.lightbox-prev', lightbox).hidden = photoList.length < 2;
    $('.lightbox-next', lightbox).hidden = photoList.length < 2;
  }
  $$('.gallery-item').forEach((button, index) => button.addEventListener('click', () => { showPhoto(index); lightbox.showModal(); }));
  $('.lightbox-close').addEventListener('click', () => lightbox.close());
  $('.lightbox-prev').addEventListener('click', () => showPhoto(activePhoto - 1));
  $('.lightbox-next').addEventListener('click', () => showPhoto(activePhoto + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.open) return;
    if (event.key === 'ArrowRight') showPhoto(activePhoto + 1);
    if (event.key === 'ArrowLeft') showPhoto(activePhoto - 1);
  });

  $('#shareButton').addEventListener('click', async () => {
    const shareData = { title: pageTitle, text: cfg.copy?.shareMessage || `Nos encantará compartir este día contigo.`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(window.location.href); toast('Enlace copiado para compartir.'); }
      else toast('Copia y comparte la dirección desde tu navegador.');
    } catch (error) { if (error.name !== 'AbortError') toast('No se pudo compartir. Copia el enlace desde tu navegador.'); }
  });

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.13 })
    : null;
  if (cfg.template === 'royal-xv') {
    $$('.welcome, .countdown-section, .story, .details, .schedule-card, .dress-code, .additional-info > article, .gallery-section, .gifts, .rsvp, .footer')
      .forEach(element => element.classList.add('reveal'));
  }
  $$('.reveal').forEach(element => observer ? observer.observe(element) : element.classList.add('visible'));
  const sparkleContainer = $('.sparkles');
  const isLuxuryXv = cfg.template === 'royal-xv';
  if (cfg.decorations?.sparkles !== false && !prefersReducedMotion) {
    const isSmallScreen = window.matchMedia('(max-width: 700px)').matches;
    const particleCount = isLuxuryXv ? (isSmallScreen ? 18 : 28) : 24;
    for (let index = 0; index < particleCount; index++) {
      const sparkle = document.createElement('i');
      if (isLuxuryXv) {
        sparkle.className = 'xv-particle';
        sparkle.style.setProperty('--xv-duration', `${7 + Math.random() * 9}s`);
        sparkle.style.setProperty('--xv-delay', `${-Math.random() * 14}s`);
        sparkle.style.setProperty('--xv-drift', `${(Math.random() - .5) * 58}px`);
        sparkle.style.setProperty('--xv-rise', `${-28 - Math.random() * 58}px`);
      }
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.top = `${Math.random() * 100}%`;
      if (!isLuxuryXv) {
        sparkle.style.animationDelay = `${Math.random() * 3}s`;
        sparkle.style.animationDuration = `${2 + Math.random() * 3}s`;
      }
      sparkleContainer.append(sparkle);
    }
    if (isLuxuryXv) {
      for (let index = 0; index < (isSmallScreen ? 2 : 3); index++) {
        const butterfly = document.createElement('span');
        butterfly.className = 'xv-butterfly';
        butterfly.setAttribute('aria-hidden', 'true');
        butterfly.style.left = `${12 + Math.random() * 76}%`;
        butterfly.style.top = `${18 + Math.random() * 62}%`;
        butterfly.style.setProperty('--xv-flight-duration', `${11 + Math.random() * 7}s`);
        butterfly.style.setProperty('--xv-flight-delay', `${-Math.random() * 12}s`);
        butterfly.style.setProperty('--xv-flight-x', `${(Math.random() - .5) * 100}px`);
        butterfly.style.setProperty('--xv-flight-y', `${(Math.random() - .5) * 80}px`);
        sparkleContainer.append(butterfly);
      }
    }
  }
})();
