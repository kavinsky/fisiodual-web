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
  // TODO: confirmar con la clínica el número de WhatsApp (se asume el fijo con WhatsApp Business).
  whatsapp: '34910226951',
  whatsappMensaje: 'Hola, me gustaría pedir cita en FisioDual.',
  horario: { dias: 'Lunes a viernes', abre: '10:00', cierra: '21:00' },
  transporte: 'Metro Arturo Soria y Pinar del Rey · Autobuses 9, 53, 70, 72, 73',
} as const;

export const whatsappUrl = (texto: string = CLINICA.whatsappMensaje) =>
  `https://wa.me/${CLINICA.whatsapp}?text=${encodeURIComponent(texto)}`;

export const telUrl = `tel:${CLINICA.telefono}`;

export const MENU = [
  { href: '/especialidades/', label: 'Especialidades' },
  { href: '/patologias/', label: 'Patologías' },
  { href: '/disciplinas/', label: 'Disciplinas' },
  { href: '/los-profesionales/', label: 'Equipo' },
  { href: '/tarifas/', label: 'Tarifas' },
  { href: '/noticias/', label: 'Blog' },
  { href: '/contacto/', label: 'Contacto' },
];
