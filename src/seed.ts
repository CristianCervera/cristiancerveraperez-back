import { readFile } from 'node:fs/promises';
import type { Db } from './db.js';
import { createRepo } from './repo.js';
import { profileSchema, projectInputSchema, type ProjectInput } from './schemas.js';

const GH = 'https://github.com/CristianCervera';
const MEDIA_DIR = new URL('../seed/media/', import.meta.url);

type SeedProject = Omit<ProjectInput, 'coverMediaId' | 'gallery'> & {
  cover?: string;
  gallery?: { file: string; caption: string }[];
};

const repoLinks = (front: string, back?: string, isPrivate = false) => [
  { label: 'Repositorio front', url: `${GH}/${front}`, kind: 'repo' as const, private: isPrivate },
  ...(back ? [{ label: 'Repositorio API', url: `${GH}/${back}`, kind: 'repo' as const, private: isPrivate }] : []),
];

export const seedProfile = profileSchema.parse({
  name: 'Cristian Cervera Pérez',
  headline: 'Frontend Developer · Vue 3 · TypeScript',
  tagline: 'Más de 7 años creando interfaces y dashboards con Vue. Hoy construyo productos completos, de la interfaz a la base de datos, con IA aplicada a negocio.',
  location: 'Valencia, España',
  availability: 'Buscando puesto como Frontend Developer',
  about:
    'Llevo más de 7 años desarrollando frontend con Vue 3 y Tailwind CSS: dashboards B2B y apps corporativas para clientes como Telefónica, EY, Astara o Pamesa.\n\n' +
    'Vengo del hardware y las telecomunicaciones, lo que me dio una forma muy analítica de resolver problemas.\n\n' +
    'En el último tiempo he incorporado la IA a mi forma de trabajar. Me permite construir proyectos completos, frontend y backend, de forma autónoma. Pero la IA no sustituye el criterio: reviso, testeo y decido la arquitectura de todo lo que genera.\n\n' +
    'Busco un puesto como Frontend Developer donde aportar experiencia en Vue y una forma de trabajar actualizada con IA.',
  email: 'cristiancerveraperez@gmail.com',
  avatarMediaId: null,
  highlights: [
    { value: '7+', label: 'años desarrollando frontend con Vue' },
    { value: '10', label: 'productos propios, de la interfaz a la API' },
    { value: '9+', label: 'clientes B2B con dashboards y apps' },
  ],
  clients: ['Telefónica', 'EY', 'Astara', 'Grupo Pamesa', 'LLYC', 'Grupo Ferrer', 'Idai', 'Vivood', 'Openfinance'],
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/cristiancerveraperez/' },
    { label: 'GitHub', url: GH },
  ],
  experience: [
    {
      company: 'Proyectos propios',
      role: 'Desarrollo de producto con IA',
      location: 'Valencia',
      start: 'Sep 2026',
      end: '',
      description:
        'IA aplicada a negocio: un CRM inmobiliario con un asistente que consulta y actualiza los datos, búsqueda en lenguaje natural, generación de textos y análisis de imágenes.\n' +
        'Productos completos: interfaz, API, base de datos, usuarios y login, tiempo real y despliegue en la nube.\n' +
        'Mi papel: decidir qué construir y cómo, revisar y probar cada cambio, corregir lo que falla y publicarlo.',
    },
    {
      company: 'Zeus by LLYC',
      role: 'Desarrollador front-end',
      location: 'Comunidad Valenciana',
      start: 'May 2019',
      end: 'Sep 2026',
      description:
        'Especialista en interfaces y visualización de datos: apps móviles y cuadros de mando para datos masivos.\n' +
        'Grupo Pamesa: app móvil de gestión interna, control de inventario y métricas de todas las marcas del grupo (Pamesa, Tau, Geotiles, Ecoceramic, Navarti).\n' +
        'Dashboards interactivos y apps para Telefónica, EY, Astara, LLYC, Grupo Ferrer, Idai, Vivood y Openfinance, entre otros.\n' +
        'Vue 2 → Vue 3, Tailwind CSS, HTML5 y CSS3; sprints ágiles con el equipo de backend, Git (GitLab) y ClickUp.',
    },
    {
      company: 'PaellaSoft',
      role: 'Programador web (prácticas DAW)',
      location: 'Valencia',
      start: 'Abr 2018',
      end: 'Jul 2018',
      description:
        'Frontend desde cero de una app de control de fichajes (proyecto final de grado) y de una herramienta de gestión interna para la inmobiliaria KW.\n' +
        'Apps híbridas con AngularJS, Ionic y Cordova; primeros proyectos con TypeScript, integrando la API con el equipo de backend.',
    },
    {
      company: 'Ayuntamiento de Mislata',
      role: 'Desarrollador web (beca de verano)',
      location: 'Mislata',
      start: 'Jun 2015',
      end: 'Sep 2015',
      description:
        'Herramienta web interna para centralizar la gestión de recursos del ayuntamiento, construida desde cero y de forma autónoma: toma de requisitos con el personal, desarrollo y despliegue en dos meses.',
    },
    {
      company: 'Kit Informática',
      role: 'Técnico de hardware (prácticas)',
      location: 'Comunidad Valenciana',
      start: 'Mar 2012',
      end: 'Jul 2012',
      description: 'Diagnóstico y reparación avanzada de portátiles y equipos de sobremesa, reinstalación de sistemas y control de calidad antes de la entrega.',
    },
    {
      company: 'Infovalencia',
      role: 'Técnico de soporte (prácticas)',
      location: 'Comunidad Valenciana',
      start: 'Mar 2010',
      end: 'Jul 2010',
      description: 'Montaje y reparación de ordenadores, sistemas operativos, recuperación de datos y puesta a punto de equipos.',
    },
  ],
  education: [
    { school: 'CIPFP Mislata', degree: 'Grado Superior en Desarrollo de Aplicaciones Web', start: '2016', end: '2018', description: '' },
    { school: 'Escuelas Profesionales Luis Amigó', degree: 'Grado Superior en Telecomunicaciones e Informática', start: '2010', end: '2012', description: '' },
    { school: 'Escuelas Profesionales Luis Amigó', degree: 'Grado Medio en Electrónica de Consumo', start: '2008', end: '2010', description: '' },
  ],
  skills: [
    { group: 'Front-end', items: ['Vue 3', 'TypeScript', 'Tailwind CSS', 'HTML5 y CSS3', 'React', 'Angular', 'Astro', 'Visualización de datos', 'PWA'] },
    { group: 'IA', items: ['IA generativa para desarrolladores web', 'API de Claude', 'Agentes con herramientas', 'Búsqueda en lenguaje natural'] },
    { group: 'Back-end y datos', items: ['APIs REST', 'Node.js', 'NestJS', 'Express', 'Fastify', 'PostgreSQL', 'MongoDB', 'Socket.IO'] },
    { group: 'Forma de trabajar', items: ['Scrum y sprints', 'Git / GitLab', 'ClickUp', 'Vitest', 'Cloudflare', 'Render'] },
  ],
  languages: [],
  certifications: [],
});

export const seedProjects: SeedProject[] = [
  {
    slug: 'proppilot',
    name: 'PropPilot',
    tagline: 'CRM inmobiliario con un copiloto de IA',
    summary:
      'Gestión de inmuebles, clientes y visitas con IA integrada: un copiloto que trabaja sobre el CRM, búsqueda en lenguaje natural, anuncios generados a partir de las fotos y valoraciones con comparables.',
    description: `PropPilot es un CRM para agencias inmobiliarias en el que la IA no es un adorno: está conectada a los datos de la agencia y puede actuar sobre ellos.

## Funciones de IA
- **Copiloto (Ctrl+K)**: un agente con herramientas sobre el CRM. Busca inmuebles y clientes, cruza la cartera, revisa la agenda, agenda visitas y actualiza estados, con respuestas en *streaming* y conversaciones guardadas.
- **Búsqueda en lenguaje natural**: «ático con terraza en Madrid por menos de 1M» se convierte en filtros.
- **Autocompletar ficha**: pegas las notas de captación o el email del propietario y se rellena el formulario.
- **Generador de anuncios** con análisis de fotos, varios tonos e idiomas, y post para redes.
- **Valoración** a partir de comparables de la cartera, con rango, factores y recomendación.
- **Matching** cliente ↔ inmueble y **briefing diario** en el inicio.

## Seguridad
Sesión en cookies \`httpOnly\` con renovación transparente, protección CSRF y una Content Security Policy estricta con *hashes* en producción.`,
    category: 'SaaS · IA',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: true,
    accent: '#6d5dfc',
    stack: ['Angular 22', 'Tailwind CSS', 'Leaflet', 'NestJS', 'Drizzle', 'PostgreSQL', 'Claude API'],
    features: [
      { title: 'Copiloto con herramientas', body: 'Un agente que consulta y modifica el CRM desde cualquier pantalla.' },
      { title: 'Búsqueda en lenguaje natural', body: 'Las frases se traducen a filtros sobre la cartera.' },
      { title: 'Anuncios con visión', body: 'Textos para portales y redes generados a partir de las fotos del inmueble.' },
      { title: 'Valoración y matching', body: 'Comparables de la cartera y cruce automático de clientes e inmuebles.' },
    ],
    links: repoLinks('PropPilot', 'PropPilot-back'),
  },
  {
    slug: 'aureus',
    name: 'Aureus',
    tagline: 'Panel de finanzas personales',
    summary:
      'Importas los extractos de tu banco (PDF, Excel o CSV) y Aureus los convierte en un centro de mando: balance, ahorro, categorías, flujo de caja y reglas que aprenden de ti.',
    description: `Aureus es un panel de finanzas personales con una interfaz oscura tipo «centro de mando» y paneles de cristal (*Liquid Glass*), adaptado por completo al móvil.

## Qué hace
- **Onboarding obligatorio**: subes los últimos 3 meses de tu banco y un anillo muestra cuántos de los 90 días están cubiertos.
- **Panel**: balance neto, ingresos, gastos y tasa de ahorro comparados con el periodo anterior, evolución mensual, gasto por categoría, flujo de caja acumulado y principales comercios.
- **Movimientos**: búsqueda, filtros y recategorización enseñando reglas («mete siempre *mercadona* en Supermercado») que se aplican también al pasado.
- **Administración**: estadísticas, usuarios, categorías globales y registro de auditoría. Los administradores nunca ven los movimientos de nadie.

## Seguridad
2FA (TOTP), token de acceso solo en memoria, *refresh* en cookie \`HttpOnly; SameSite=Strict\`, cabecera anti-CSRF y exportación y borrado de datos según el RGPD.`,
    category: 'Fintech',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: true,
    accent: '#e0b44c',
    stack: ['Angular 22', 'Signals', 'Chart.js', 'NestJS', 'TypeORM', 'PostgreSQL'],
    features: [
      { title: 'Importación de extractos', body: 'PDF, Excel o CSV de cualquier banco, con historial de importaciones.' },
      { title: 'Reglas que aprenden', body: 'Recategoriza un movimiento y conviértelo en regla para el pasado y el futuro.' },
      { title: '2FA y RGPD', body: 'Doble factor, exportación de datos y borrado de cuenta.' },
      { title: 'Español e inglés', body: 'Cambio de idioma en cualquier momento, guardado en el perfil.' },
    ],
    links: repoLinks('Aureus', 'Aureus-back'),
  },
  {
    slug: 'gentree',
    name: 'GenTree',
    tagline: 'Árboles genealógicos colaborativos en tiempo real',
    summary:
      'Crea árboles familiares, compártelos y edítalos en tiempo real con tu familia. Herencia de apellidos a la española, parejas y divorcios, filtro por grado de parentesco y chat entre usuarios.',
    description: `GenTree es un generador de árboles genealógicos pensado para hacerse en familia.

## Funcionalidades
- **Personas como nodos** con fechas exactas o solo el año, foto y descripción. Desde la ficha se añaden progenitores, parejas, hijos y hermanos.
- **Apellidos heredados según la norma española** al crear familiares (con opción de cambiar el orden).
- **Visualización automática** con Vue Flow y dagre: las parejas se unen con un punto del que cuelgan sus hijos; zoom, desplazamiento y minimapa.
- **Parejas, exparejas y segundas nupcias**, hijos fuera del matrimonio con línea punteada.
- **Filtro por grado de parentesco** contado como en el Código Civil, con familia política opcional.
- **Compartir** en solo lectura o edición, con cambios en tiempo real e **historial de cambios**.
- **Mensajes directos** con no leídos, confirmación de lectura e indicador de «escribiendo…».
- **Apariencia personalizable** (acento, fondo, transparencia del cristal) que ajusta el contraste a WCAG AA.`,
    category: 'App web',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: true,
    accent: '#f08a3c',
    stack: ['Vue 3', 'Pinia', 'Vue Flow', 'dagre', 'Socket.IO', 'Express', 'Knex', 'PostgreSQL'],
    features: [
      { title: 'Edición colaborativa', body: 'Varias personas editando el mismo árbol y viendo los cambios al momento.' },
      { title: 'Lógica familiar real', body: 'Apellidos, divorcios, viudos que se vuelven a casar y grados de parentesco.' },
      { title: 'Chat integrado', body: 'Mensajería en tiempo real entre usuarios.' },
      { title: 'PWA en móvil', body: 'Instalable, con ficha arrastrable y zonas seguras del notch.' },
    ],
    links: repoLinks('gentree', 'gentree-back'),
    cover: 'gentree-editor',
    gallery: [
      { file: 'gentree-editor', caption: 'Editor del árbol en escritorio' },
      { file: 'gentree-arboles', caption: 'Lista de árboles' },
      { file: 'gentree-chat', caption: 'Chat en móvil' },
    ],
  },
  {
    slug: 'bethstar',
    name: 'Bethstar',
    tagline: 'Las listas de regalos de Reyes, organizadas',
    summary:
      'Una tarjeta por persona con su presupuesto y lo que llevas gastado, listas de deseos, notas compartidas y regalos que pasan de idea a «en casa». Se comparte con quien tú quieras.',
    description: `Bethstar organiza las listas de regalos de Reyes de cada persona: su foto, su presupuesto, cuánto llevas gastado y en qué estado está cada regalo.

## Funcionalidades
- **Inicio** con una tarjeta por persona y dos roscos sobre su presupuesto: lo comprado y lo que queda por comprar.
- **Regalos** con precio, tienda, enlace y estado: *Idea → Comprando → Comprado → Llegando → En casa*.
- **Compartir** una persona con otro usuario, con toda la lista o solo los regalos que marques.
- **Mis deseos**: cada usuario tiene su lista de deseos; quien le regala la ve y puede pasarla a sus regalos sin que él sepa qué se ha cogido.
- **Notas como un chat** entre quienes comparten a una persona, con aviso de notas nuevas.
- **Repartir presupuesto** entre varias personas según lo que le falta a cada una, en proporción o a partes iguales.
- **App instalable (PWA)** con diseño *Liquid Glass* y barra de pestañas flotante en móvil.`,
    category: 'App web',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: true,
    accent: '#3b82f6',
    stack: ['React 19', 'TypeScript', 'TanStack Query', 'Tailwind CSS', 'PWA', 'Node.js'],
    features: [
      { title: 'Presupuestos visuales', body: 'Roscos de comprado y por comprar en cada persona.' },
      { title: 'Listas compartidas', body: 'Compartes lo que quieres y el resto queda privado.' },
      { title: 'Listas de deseos', body: 'Sin spoilers: nunca ves quién ha cogido tu deseo.' },
      { title: 'PWA', body: 'Instalable y con aviso de nuevas versiones.' },
    ],
    links: repoLinks('Bethstar', 'Bethstar-back', true),
    cover: 'bethstar-home',
    gallery: [
      { file: 'bethstar-home', caption: 'Inicio con el resumen de cada persona' },
      { file: 'bethstar-persona', caption: 'Detalle de una persona' },
      { file: 'bethstar-movil', caption: 'Versión móvil' },
    ],
  },
  {
    slug: 'servihostpv',
    name: 'SERVIHOST TPV',
    tagline: 'Web para una empresa de TPV para hostelería',
    summary:
      'La web de SERVIHOST: TPV para bares, restaurantes y tiendas, comanderas, monitor de cocina y cajones de cobro automático. Animaciones con GSAP, tres idiomas y casos de éxito reales.',
    description: `Web corporativa de SERVIHOST, empresa de software TPV para hostelería y comercio: instalación y servicio técnico de TPV, comanderas Android, monitor de cocina, pedidos de Glovo, Uber Eats y Deliveroo y cajones de cobro Cashlogy y Glory.

## Lo más destacado
- **Narrativa con scroll**: secciones animadas con GSAP y *smooth scroll* con Lenis («Una comanda. Tres destinos.»).
- **Tres idiomas**: castellano, valenciano e inglés, con sus propias URLs y metadatos.
- **Casos de éxito** de clientes reales con el equipo instalado en cada local.
- **Captación de leads** conectada al CRM interno de la empresa.`,
    category: 'Web corporativa',
    role: 'Diseño y desarrollo',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#ef4444',
    stack: ['Astro', 'Tailwind CSS', 'GSAP', 'Lenis', 'i18n'],
    features: [
      { title: 'Animaciones al hacer scroll', body: 'GSAP y Lenis para una presentación fluida del producto.' },
      { title: 'Multidioma', body: 'Castellano, valenciano e inglés.' },
      { title: 'SEO', body: 'Metadatos, Open Graph y sitemap por idioma.' },
    ],
    links: [{ label: 'Web', url: 'https://servihostpv.com', kind: 'live', private: false }, ...repoLinks('Servihostpv')],
    cover: 'servihostpv-og',
  },
  {
    slug: 'servihostpv-crm',
    name: 'SERVIHOST CRM',
    tagline: 'CRM interno para el equipo comercial y técnico',
    summary:
      'Leads que llegan de la web, clientes con sus locales y equipos instalados, y tareas del equipo. Desplegado en Cloudflare Workers y protegido con Cloudflare Access.',
    description: `El CRM interno de SERVIHOST, conectado a su web pública.

## Pantallas
- **Panel**: leads abiertos, nuevos y ganados, tareas vencidas, embudo por estado y qué caso de éxito o sección de la web trae cada lead.
- **Leads**: búsqueda, filtros, llamada o WhatsApp en un toque, historial de estados, notas, tareas y **convertir en cliente**.
- **Clientes**: datos fiscales, locales y equipos de cada local («con Cashlogy»), leads e historial.
- **Tareas**: mías o de todo el equipo, agrupadas en vencidas, hoy, próximas y sin fecha.

## Arquitectura
Front en React con TanStack Router y Query, formularios con React Hook Form + Zod y tipos de la API generados desde el \`openapi.json\` del back. Se despliega como un Worker de Cloudflare que sirve el panel y reenvía \`/api\` a la API por *service binding*.`,
    category: 'Herramienta interna',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#f97316',
    stack: ['React 19', 'TanStack Router', 'TanStack Query', 'Zod', 'OpenAPI', 'Cloudflare Workers'],
    features: [
      { title: 'Del lead al cliente', body: 'Todo el recorrido comercial en un mismo sitio.' },
      { title: 'Tipos de extremo a extremo', body: 'Cliente generado desde la especificación OpenAPI.' },
      { title: 'Acceso protegido', body: 'Cloudflare Access delante del panel y de la API.' },
    ],
    links: repoLinks('servihostpv-crm-fe', 'servihostpv-crm-back', true),
  },
  {
    slug: 'lifecycle',
    name: 'Lifecycle',
    tagline: 'Registro del Método de la Ovulación Billings',
    summary:
      'App instalable para registrar el ciclo con el método Billings, con gráfica de sellos, fases del ciclo y un panel para que los instructores acompañen a sus usuarias.',
    description: `Lifecycle digitaliza la gráfica del **Método de la Ovulación Billings** para usuarias e instructores.

## Para la usuaria
- **Hoy**: anillo del ciclo con un sello por día, fase (seco, posible fertilidad, fértil, infértil), día Pico y cuenta 1-2-3.
- **Registrar**: sangrado, sensación, aspecto, Pico y notas, con vista previa del sello.
- **Gráfica**: cada ciclo como una fila de sellos, al estilo de la gráfica clásica.
- **Aprender**: guía breve del método y leyenda de sellos.

## Para instructores y administración
- Panel con sus usuarias, métricas, invitaciones por correo y comentarios sobre días concretos.
- Gestión completa de usuarios y roles para el superadmin.

PWA en español e inglés, con notificaciones *push* y tests con Vitest y Testing Library.`,
    category: 'Salud',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#ec4899',
    stack: ['React 19', 'TypeScript', 'Motion', 'i18next', 'Express', 'Drizzle', 'PostgreSQL', 'Web Push'],
    features: [
      { title: 'Gráfica de sellos', body: 'La gráfica Billings clásica, en el móvil.' },
      { title: 'Roles', body: 'Usuaria, instructor y superadmin, cada uno con su panel.' },
      { title: 'Invitaciones', body: 'Alta por invitación con correo y recuperación de contraseña.' },
    ],
    links: repoLinks('lifecycle', 'lifecycle-back'),
  },
  {
    slug: 'clustr',
    name: 'Clustr',
    tagline: 'Grupos equilibrados en un clic',
    summary:
      'Reparte una lista de personas —solteros y matrimonios— en grupos equilibrados por sexo, edad y estado civil, y expórtalos a PDF, imagen o texto para compartirlos.',
    description: `Clustr reparte personas en grupos equilibrados según tus criterios.

## Cómo funciona
- **Crear**: participantes y criterios (número de grupos o personas por grupo, matrimonios juntos o separados, equilibrar sexo, estado civil y edad, repartir a los ocasionales).
- **Grupos**: cada reparto se puede retocar moviendo personas, renombrar grupos, volver a generar y exportar a **PDF, PNG o texto**.
- **Personas**: importación desde **Excel** con vista previa; «Pepe y Pepa» se convierte en dos personas casadas entre sí.

## Diseño
Tokens de color sacados del logo, contraste AA en claro y oscuro, y un rasgo propio: en cada grupo corre el «hilo» del logo, con un nodo por persona y un trazo que une a cada matrimonio, que se repite en el PDF exportado.`,
    category: 'App web',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#0ea5a4',
    stack: ['Vue 3', 'Pinia', 'Tailwind CSS', 'Fastify', 'MongoDB', 'Vitest'],
    features: [
      { title: 'Algoritmo de reparto', body: 'Equilibrio por varios criterios a la vez.' },
      { title: 'Importar de Excel', body: 'Cabeceras en cuatro idiomas y detección de matrimonios.' },
      { title: 'Exportar', body: 'PDF, imagen o texto listos para compartir.' },
    ],
    links: repoLinks('Clustr', 'Clustr-back'),
    cover: 'clustr-logo',
  },
  {
    slug: 'linum-estudio',
    name: 'Linum Estudio',
    tagline: 'Tapices y cuadritos, probados en tu pared',
    summary:
      'Web en cuatro idiomas para un estudio textil: configurador de producto, «Tu pared» para probar el tapiz sobre una foto de tu casa y realidad aumentada para verlo colgado a tamaño real.',
    description: `Web para Linum Estudio, que hace tapices y cuadritos enmarcados.

## Lo más destacado
- **Configurador** de tela, medida y marco con precio al momento y pedido por WhatsApp.
- **Tu pared**: el cliente sube una foto de su casa, marca algo cuyo ancho conoce para sacar la escala y coloca el tapiz a tamaño real. La foto no sale del navegador.
- **Realidad aumentada**: se genera en el navegador un modelo 3D (GLB con three.js) y se abre con Quick Look en iPhone o WebXR en Android; en el ordenador, un QR lleva la misma configuración al móvil.
- **Panel de contenido** para gestionar telas, fotos de trabajos, precios e importar las fotos nuevas de Instagram, con textos alternativos generados con IA.
- **Cuatro idiomas**: español, inglés, alemán y francés.`,
    category: 'E-commerce',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#a3845c',
    stack: ['Astro', 'three.js', 'model-viewer', 'WebXR', 'Express', 'PostgreSQL', 'Claude API'],
    features: [
      { title: 'Prueba en tu pared', body: 'Escala real a partir de una foto del cliente.' },
      { title: 'Realidad aumentada', body: 'Modelo 3D generado al vuelo en el navegador.' },
      { title: 'Contenido desde el panel', body: 'Sincronización con Instagram y publicación con un botón.' },
    ],
    links: repoLinks('linumstudio', 'linumstudio-back'),
    cover: 'linum-tapices',
    gallery: [
      { file: 'linum-tapices', caption: 'Portada de los tapices' },
      { file: 'linum-cuadritos', caption: 'Cuadritos enmarcados' },
      { file: 'linum-trabajo', caption: 'Un trabajo terminado' },
    ],
  },
  {
    slug: 'detallarte',
    name: 'Detallarte HANDMADE',
    tagline: 'Boutique de costura artesanal con configurador',
    summary:
      'Web boutique para un taller de costura: colecciones, un configurador donde la foto del producto se «viste» con la tela y el bordado elegidos, encargos por email y panel de administración.',
    description: `Web de Detallarte HANDMADE, costura y confección artesanal para bebés, mamás y ocasiones especiales.

## Lo más destacado
- **Configurador de producto**: al elegir una tela, la foto real de la pieza se «viste» con ella conservando luces y pliegues, y el bordado se dibuja encima con aspecto de puntada a mano.
- **Mi encargo**: un creador de packs con descuentos automáticos y reconocimiento de primera compra sin guardar emails ni teléfonos (solo una huella SHA-256).
- **El más visitado** en portada, calculado en un Durable Object con SQLite.
- **Panel de administración** en otro Worker para gestionar catálogo, textos, fotos, encargos y mensajes.

Web estática sin dependencias ni compilación, servida con Cloudflare Workers.`,
    category: 'E-commerce',
    role: 'Diseño y desarrollo full-stack',
    year: 2026,
    status: 'published',
    featured: false,
    accent: '#d48a9a',
    stack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare Workers', 'Durable Objects', 'SQLite'],
    features: [
      { title: 'Vista previa de la tela', body: 'La foto real del producto cambia con la tela y el bordado.' },
      { title: 'Encargos sin pagos', body: 'Cada encargo llega por email con su configuración exacta.' },
      { title: 'Privacidad', body: 'Solo se guarda una huella cifrada para reconocer a las clientas.' },
    ],
    links: repoLinks('detallarte', 'detallarte-back'),
    cover: 'detallarte-og',
    gallery: [
      { file: 'detallarte-og', caption: 'Portada de la web' },
      { file: 'detallarte-coleccion', caption: 'Colección Baby' },
      { file: 'detallarte-producto', caption: 'Saquito Baby Bloom' },
    ],
  },
];

/** Carga el perfil y los proyectos iniciales si la base de datos está vacía. */
export async function seedIfEmpty(db: Db, opts: { withImages?: boolean } = {}) {
  const repo = createRepo(db);
  const profile = await repo.getProfile();
  // Perfil nuevo, o el de ejemplo de la primera versión (sin tocar): carga el de LinkedIn.
  if (!profile || (profile.headline === 'Desarrollador full-stack' && !profile.experience?.length)) await repo.saveProfile(seedProfile);
  const existing = await repo.listProjects({ publishedOnly: false });
  if (existing.length) return false;

  const mediaIds = new Map<string, number>();
  const media = async (file: string) => {
    if (opts.withImages === false) return null;
    if (!mediaIds.has(file)) {
      const data = await readFile(new URL(`${file}.webp`, MEDIA_DIR));
      const id = await repo.insertMedia({ mime: 'image/webp', width: 0, height: 0, alt: file, data });
      mediaIds.set(file, id);
    }
    return mediaIds.get(file)!;
  };

  for (const p of seedProjects) {
    const { cover, gallery = [], ...rest } = p;
    const galleryItems = [];
    for (const g of gallery) {
      const id = await media(g.file);
      if (id) galleryItems.push({ mediaId: id, caption: g.caption });
    }
    await repo.createProject(
      projectInputSchema.parse({ ...rest, coverMediaId: cover ? await media(cover) : null, gallery: galleryItems }),
    );
  }
  return true;
}
