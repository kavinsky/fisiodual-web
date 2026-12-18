// Datos de la clínica: única fuente para cabecera, pie y schema (NAP idéntico en todo el sitio).
export const CLINICA = {
  nombre: 'FisioDual',
  descripcion: 'Clínica de fisioterapia y osteopatía en Madrid (Arturo Soria / Pinar del Rey).',
  url: 'https://www.fisiodual.com',
  direccion: {
    calle: 'C/ Antonio Cavero, 95',
    cp: '28043',
    ciudad: 'Madrid',
    region: 'Comunidad de Madrid',
    pais: 'ES',
  },
  telefono: '+34910226951',
  telefonoVisible: '91 022 69 51',
  // Número del botón de WhatsApp de la web de WordPress (plugin Creame WhatsApp Me).
  whatsapp: '34695261276',
  whatsappVisible: '695 26 12 76',
  whatsappMensaje: 'Hola, me gustaría pedir cita en FisioDual.',
  horario: { dias: 'Lunes a viernes', abre: '10:00', cierra: '21:00' },
  transporte: 'Metro Arturo Soria y Pinar del Rey · Autobuses 9, 53, 70, 72, 73',
  mapa: 'https://www.google.com/maps/search/?api=1&query=FisioDual%2C%20C%2F%20Antonio%20Cavero%2095%2C%2028043%20Madrid',
  redes: [
    { nombre: 'Facebook', url: 'https://www.facebook.com/fisiodual/' },
    { nombre: 'Instagram', url: 'https://www.instagram.com/clinica_fisiodual/' },
    { nombre: 'YouTube', url: 'https://youtube.com/channel/UCwUTKu5nfUS1gbzqB8wIZ1g' },
    { nombre: 'X', url: 'https://twitter.com/fisiodual' },
  ],
} as const;

export const whatsappUrl = (texto: string = CLINICA.whatsappMensaje) =>
  `https://wa.me/${CLINICA.whatsapp}?text=${encodeURIComponent(texto)}`;

export const telUrl = `tel:${CLINICA.telefono}`;

// Menú principal. `sub` despliega las fichas de ese tipo (se leen de la colección `paginas`).
export const MENU: { href: string; label: string; sub?: 'patologia' | 'disciplina' }[] = [
  { href: '/', label: 'Inicio' },
  { href: '/los-profesionales/', label: 'Los profesionales' },
  { href: '/en-que-te-ayudamos/', label: '¿En qué te ayudamos?', sub: 'patologia' },
  { href: '/especialidades/', label: 'Especialidades', sub: 'disciplina' },
  { href: '/pilates/', label: 'Pilates' },
  { href: '/promociones/', label: 'Promociones' },
  { href: '/tarifas/', label: 'Tarifas' },
  { href: '/noticias/', label: 'Blog' },
  { href: '/contacto/', label: 'Contacto' },
];

export const LEGAL = [
  { href: '/condiciones-de-uso/', label: 'Aviso legal y condiciones de uso' },
  { href: '/politica-de-privacidad/', label: 'Política de privacidad' },
  { href: '/politica-de-cookies/', label: 'Política de cookies' },
  { href: '/mas-informacion-sobre-las-cookies/', label: 'Más información sobre las cookies' },
];
