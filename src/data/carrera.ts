/**
 * Contenido de "Sobre la carrera".
 *
 * IMPORTANTE: los textos, materias y preguntas de este archivo son de EJEMPLO.
 * Reemplázalos con la información oficial de la carrera. La libreta se adapta
 * sola: si agregas o quitas periodos, preguntas o competencias, las páginas y
 * los números de página se recalculan.
 */

export type Tone = 'pink' | 'yellow' | 'mint' | 'lilac' | 'coral';

export interface Section {
  id: string;
  /** Texto corto de la pestaña (cabe en vertical). */
  tab: string;
  title: string;
  /** Nota escrita a mano en la página de color. */
  note: string;
  tone: Tone;
}

/** Orden = orden de las pestañas = orden de la libreta. */
export const SECTIONS: Section[] = [
  { id: 'objetivo', tab: 'Objetivo', title: 'Objetivo de la carrera', note: 'Lo que buscamos contigo', tone: 'pink' },
  { id: 'perfil-de-ingreso', tab: 'Ingreso', title: 'Perfil de ingreso', note: 'Con lo que llegas', tone: 'yellow' },
  { id: 'mapa-curricular', tab: 'Mapa', title: 'Mapa curricular', note: 'Tu recorrido, periodo a periodo', tone: 'mint' },
  { id: 'perfil-de-egreso', tab: 'Egreso', title: 'Perfil de egreso', note: 'Con lo que sales', tone: 'lilac' },
  { id: 'preguntas-frecuentes', tab: 'Dudas', title: 'Preguntas frecuentes', note: 'Lo que más nos preguntan', tone: 'coral' },
];

export const FAQ_SECTION_ID = 'preguntas-frecuentes';

export const WELCOME = {
  note: 'Aquí está lo esencial de la carrera.',
  hint: 'Usa las pestañas de colores o empieza por el contenido.',
};

export const OBJETIVO = {
  lead: 'Formar diseñadoras y diseñadores que entienden un problema, le dan forma visual y lo llevan a la realidad.',
  body: 'Aprendes a investigar, proponer y comunicar ideas con criterio. El dibujo, la tipografía, el color y las herramientas digitales se trabajan como un solo lenguaje.',
  logros: [
    'Resolver problemas reales de comunicación y de producto.',
    'Trabajar con clientes, equipos y comunidades.',
    'Armar un portafolio que hable por ti desde el primer año.',
  ],
  note: 'Todo empieza con una buena pregunta.',
};

export const INGRESO = {
  lead: 'No necesitas dibujar perfecto. Necesitas curiosidad y ganas de hacer.',
  grupos: [
    { titulo: 'Conocimientos', items: ['Bachillerato concluido, de preferencia en áreas afines.', 'Nociones básicas de computación.'] },
    { titulo: 'Habilidades', items: ['Observación y creatividad.', 'Comunicación oral y escrita.', 'Trabajo en equipo.'] },
    { titulo: 'Actitudes', items: ['Curiosidad por lo que te rodea.', 'Apertura para dar y recibir crítica.', 'Constancia en proyectos largos.'] },
  ],
};

/* ---- Mapa curricular -------------------------------------------------- */

export interface Area {
  id: string;
  nombre: string;
  /** Color del punto (usa las mismas variables de tono de la libreta). */
  tone: Tone;
}

export const AREAS: Area[] = [
  { id: 'fundamentos', nombre: 'Fundamentos', tone: 'pink' },
  { id: 'proyectos', nombre: 'Proyectos de diseño', tone: 'yellow' },
  { id: 'tecnologia', nombre: 'Tecnología y medios', tone: 'mint' },
  { id: 'comunicacion', nombre: 'Comunicación y cultura', tone: 'lilac' },
  { id: 'profesional', nombre: 'Formación profesional', tone: 'coral' },
];

export const MAPA = {
  /** Cambia a "Cuatrimestre" o "Semestre" según tu plan. */
  periodo: 'Semestre',
  periodos: [
    [
      { n: 'Dibujo y representación', a: 'fundamentos' },
      { n: 'Teoría del diseño', a: 'comunicacion' },
      { n: 'Color y composición', a: 'fundamentos' },
      { n: 'Herramientas digitales', a: 'tecnologia' },
      { n: 'Taller de proyectos I', a: 'proyectos' },
    ],
    [
      { n: 'Tipografía', a: 'fundamentos' },
      { n: 'Historia del diseño', a: 'comunicacion' },
      { n: 'Fotografía', a: 'tecnologia' },
      { n: 'Metodología de diseño', a: 'proyectos' },
      { n: 'Taller de proyectos II', a: 'proyectos' },
    ],
    [
      { n: 'Diseño editorial', a: 'proyectos' },
      { n: 'Ilustración digital', a: 'tecnologia' },
      { n: 'Semiótica', a: 'comunicacion' },
      { n: 'Investigación de usuarios', a: 'proyectos' },
      { n: 'Taller de proyectos III', a: 'proyectos' },
    ],
    [
      { n: 'Identidad y branding', a: 'proyectos' },
      { n: 'Motion graphics', a: 'tecnologia' },
      { n: 'Producción gráfica', a: 'tecnologia' },
      { n: 'Cultura visual', a: 'comunicacion' },
      { n: 'Taller de proyectos IV', a: 'proyectos' },
    ],
    [
      { n: 'Diseño web', a: 'tecnologia' },
      { n: 'Diseño de empaque', a: 'proyectos' },
      { n: 'Mercadotecnia para diseño', a: 'profesional' },
      { n: 'Optativa I', a: 'profesional' },
      { n: 'Taller de proyectos V', a: 'proyectos' },
    ],
    [
      { n: 'Diseño de interfaces', a: 'tecnologia' },
      { n: 'Diseño de información', a: 'proyectos' },
      { n: 'Ética y legislación', a: 'profesional' },
      { n: 'Optativa II', a: 'profesional' },
      { n: 'Taller de proyectos VI', a: 'proyectos' },
    ],
    [
      { n: 'Gestión de proyectos', a: 'profesional' },
      { n: 'Portafolio profesional', a: 'profesional' },
      { n: 'Servicio social', a: 'profesional' },
      { n: 'Optativa III', a: 'profesional' },
      { n: 'Proyecto terminal I', a: 'proyectos' },
    ],
    [
      { n: 'Prácticas profesionales', a: 'profesional' },
      { n: 'Emprendimiento creativo', a: 'profesional' },
      { n: 'Seminario de titulación', a: 'profesional' },
      { n: 'Optativa IV', a: 'profesional' },
      { n: 'Proyecto terminal II', a: 'proyectos' },
    ],
  ],
  note: 'Cada color es un área de formación.',
};

export const EGRESO = {
  lead: 'Al terminar tendrás las bases y la práctica para diseñar con criterio propio.',
  competencias: [
    'Diagnosticar necesidades de comunicación y proponer soluciones visuales.',
    'Dominar el proceso de diseño: investigar, bocetar, iterar y entregar.',
    'Producir piezas impresas, digitales y audiovisuales.',
    'Presentar y defender tus decisiones ante un cliente.',
    'Gestionar tus propios proyectos y tu portafolio.',
  ],
  campos: ['Estudios de diseño', 'Agencias', 'Editorial', 'Medios digitales', 'Marca propia'],
  note: 'Y esto es solo el comienzo.',
};

export const FAQS = [
  {
    q: '¿Necesito saber dibujar para entrar?',
    a: 'No. El dibujo se aprende desde el primer semestre. Lo que sí ayuda es tener curiosidad y ganas de practicar.',
  },
  {
    q: '¿Cuánto dura la carrera?',
    a: `Son ${MAPA.periodos.length} periodos. En el mapa curricular puedes ver qué llevas en cada uno.`,
  },
  {
    q: '¿Qué equipo voy a necesitar?',
    a: 'Al inicio basta con materiales básicos de dibujo y una computadora. Los talleres te orientan sobre lo demás.',
  },
  {
    q: '¿Hay prácticas profesionales?',
    a: 'Sí, hacia el final de la carrera. Te ayudamos a conectar con estudios, agencias y empresas.',
  },
  {
    q: '¿Dónde veo trabajos de otros alumnos?',
    a: 'En la sección Trabajos creativos de este sitio, y en los proyectos de cada generación.',
  },
];

/** Opcional: enlace al final de las preguntas. Déjalo en null para ocultarlo. */
export const CONTACTO: { texto: string; href: string } | null = null;
