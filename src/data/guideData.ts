import type { BlockDefinition, GuideItem } from '../types/horeca.ts';

/**
 * DATOS PROVISIONALES DEL PROTOTIPO INICIAL (specs/01-mvp.md).
 * No representan empresas ni rutas verificadas definitivas; esos datos se
 * incorporarán posteriormente conforme a specs/02-datos-horeca.md.
 */

export const GUIDE_BLOCKS: readonly BlockDefinition[] = [
  {
    id: 'conoce-malpartida',
    colorHex: '#8AB0BE',
    headerColorHex: '#739aa8',
    title: {
      es: 'Conoce Malpartida',
      en: 'Discover Malpartida',
      fr: 'Découvrir Malpartida',
      pt: 'Conheça Malpartida',
    },
    subtitle: {
      es: 'Patrimonio, historia local y puertas de entrada a la dehesa y Monfragüe.',
      en: 'Heritage, local history, and gateways to the dehesa and Monfragüe.',
      fr: 'Patrimoine, histoire locale et portes d’entrée vers la dehesa et Monfragüe.',
      pt: 'Património, história local e portas de entrada para a dehesa e Monfragüe.',
    },
    badge: {
      es: 'Bloque 1',
      en: 'Section 1',
      fr: 'Bloc 1',
      pt: 'Bloco 1',
    },
  },
  {
    id: 'que-hacer',
    colorHex: '#7A8C3E',
    headerColorHex: '#667632',
    title: {
      es: '¿Qué hacer?',
      en: 'What to do?',
      fr: 'Que faire ?',
      pt: 'O que fazer?',
    },
    subtitle: {
      es: 'Rutas al aire libre, cultura local y experiencias de medio día o jornada.',
      en: 'Outdoor trails, local culture, and half-day or full-day experiences.',
      fr: 'Sentiers en plein air, culture locale et activités à la demi-journée.',
      pt: 'Percursos ao ar livre, cultura local e experiências de meio dia.',
    },
    badge: {
      es: 'Bloque 2',
      en: 'Section 2',
      fr: 'Bloc 2',
      pt: 'Bloco 2',
    },
  },
  {
    id: 'donde-comer-y-beber',
    colorHex: '#C2603A',
    headerColorHex: '#aa502e',
    title: {
      es: '¿Dónde comer y beber?',
      en: 'Where to eat & drink?',
      fr: 'Où manger et boire ?',
      pt: 'Onde comer e beber?',
    },
    subtitle: {
      es: 'Restaurantes, desayunos, cafeterías y barras de tapeo provisionales.',
      en: 'Provisional restaurants, breakfast spots, cafés, and tapas bars.',
      fr: 'Restaurants, petits-déjeuners, cafés et bars à tapas provisoires.',
      pt: 'Restaurantes, pequenos-almoços, cafés e bares de tapas provisórios.',
    },
    badge: {
      es: 'Bloque 3',
      en: 'Section 3',
      fr: 'Bloc 3',
      pt: 'Bloco 3',
    },
  },
  {
    id: 'donde-dormir',
    colorHex: '#e8c45a',
    headerColorHex: '#d4ae3f',
    title: {
      es: '¿Dónde dormir?',
      en: 'Where to stay?',
      fr: 'Où dormir ?',
      pt: 'Onde dormir?',
    },
    subtitle: {
      es: 'Casas rurales, apartamentos y hoteles de muestra provisionales.',
      en: 'Provisional rural houses, apartments, and town hotels.',
      fr: 'Gîtes ruraux, appartements et hôtels provisoires.',
      pt: 'Casas rurais, apartamentos e hotéis provisórios.',
    },
    badge: {
      es: 'Bloque 4',
      en: 'Section 4',
      fr: 'Bloc 4',
      pt: 'Bloco 4',
    },
  },
];

export const PROVISIONAL_GUIDE_ITEMS: readonly GuideItem[] = [
  {
    id: 'cm-casco-historico',
    blockId: 'conoce-malpartida',
    isProvisional: true,
    categoryKey: 'patrimonio',
    categoryLabel: {
      es: 'Patrimonio',
      en: 'Heritage',
      fr: 'Patrimoine',
      pt: 'Património',
    },
    title: {
      es: 'Casco histórico y plaza mayor (Ejemplo)',
      en: 'Historic center & main square (Sample)',
      fr: 'Centre historique et place principale (Exemple)',
      pt: 'Centro histórico e praça principal (Exemplo)',
    },
    summary: {
      es: 'Paseo introductorio por el núcleo tradicional de Malpartida de Plasencia.',
      en: 'Introductory walk through the traditional core of Malpartida de Plasencia.',
      fr: 'Promenade d’introduction au cœur traditionnel de Malpartida de Plasencia.',
      pt: 'Passeio introdutório pelo núcleo tradicional de Malpartida de Plasencia.',
    },
    description: {
      es: 'Ficha provisional de ejemplo para presentar el patrimonio local, calles tradicionales y puntos de orientación al visitante.',
      en: 'Provisional sample listing introducing local heritage, traditional streets, and visitor orientation points.',
      fr: 'Fiche exemple provisoire présentant le patrimoine local, les rues traditionnelles et les repères pour les visiteurs.',
      pt: 'Ficha de exemplo provisória para apresentar o património local, ruas tradicionais e pontos de orientação.',
    },
    zone: {
      es: 'Centro urbano',
      en: 'Town center',
      fr: 'Centre-ville',
      pt: 'Centro urbano',
    },
    scheduleNote: {
      es: 'Acceso libre todo el día',
      en: 'Open access all day',
      fr: 'Accès libre toute la journée',
      pt: 'Acesso livre todo o dia',
    },
    imagePath: 'images/conoce-malpartida/casco-historico.svg',
    imageAlt: {
      es: 'Ilustración provisional del casco histórico de Malpartida',
      en: 'Provisional illustration of Malpartida historic center',
      fr: 'Illustration provisoire du centre historique de Malpartida',
      pt: 'Ilustração provisória do centro histórico de Malpartida',
    },
    duration: 'corta',
    weatherSuitability: 'exterior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Patrimonio', en: 'Heritage', fr: 'Patrimoine', pt: 'Património' },
      },
      {
        tone: 'parking',
        label: { es: 'Parking', en: 'Parking', fr: 'Parking', pt: 'Estacionamento' },
      },
    ],
    tags: {
      es: ['Patrimonio', 'Paseo'],
      en: ['Heritage', 'Walk'],
      fr: ['Patrimoine', 'Balade'],
      pt: ['Património', 'Passeio'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia, Cáceres',
    },
  },
  {
    id: 'cm-entorno-dehesa',
    blockId: 'conoce-malpartida',
    isProvisional: true,
    categoryKey: 'naturaleza',
    categoryLabel: {
      es: 'Entorno natural',
      en: 'Nature',
      fr: 'Nature',
      pt: 'Natureza',
    },
    title: {
      es: 'Entorno natural y dehesa chinata (Ejemplo)',
      en: 'Natural surroundings & dehesa (Sample)',
      fr: 'Environnement naturel et dehesa (Exemple)',
      pt: 'Envolvente natural e dehesa (Exemplo)',
    },
    summary: {
      es: 'Mirada general al paisaje agroforestal que rodea el municipio.',
      en: 'Overview of the wooded pastureland surrounding the municipality.',
      fr: 'Aperçu des paysages de dehesa qui entourent la commune.',
      pt: 'Visão geral da paisagem de dehesa que rodeia o município.',
    },
    description: {
      es: 'Contenido provisional pensado para contextualizar la relación de la localidad con la dehesa extremeña y la cercanía a Monfragüe.',
      en: 'Provisional content introducing the town’s link with the Extremadura dehesa and proximity to Monfragüe.',
      fr: 'Contenu provisoire présentant le lien de la commune avec la dehesa d’Estrémadure et la proximité de Monfragüe.',
      pt: 'Conteúdo provisório pensado para contextualizar a ligação da localidade à dehesa estremenha e a Monfragüe.',
    },
    zone: {
      es: 'Entorno periurbano',
      en: 'Surrounding area',
      fr: 'Périphérie naturelle',
      pt: 'Área envolvente',
    },
    scheduleNote: {
      es: 'Recomendado al amanecer o atardecer',
      en: 'Recommended at sunrise or sunset',
      fr: 'Conseillé au lever ou coucher du soleil',
      pt: 'Recomendado ao amanhecer ou entardecer',
    },
    imagePath: 'images/conoce-malpartida/entorno-natural.svg',
    imageAlt: {
      es: 'Ilustración provisional de la dehesa en el entorno chinato',
      en: 'Provisional illustration of the local dehesa landscape',
      fr: 'Illustration provisoire de la dehesa locale',
      pt: 'Ilustração provisória da paisagem da dehesa local',
    },
    duration: 'media',
    weatherSuitability: 'exterior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Naturaleza', en: 'Nature', fr: 'Nature', pt: 'Natureza' },
      },
    ],
    tags: {
      es: ['Naturaleza', 'Paisaje'],
      en: ['Nature', 'Landscape'],
      fr: ['Nature', 'Paysage'],
      pt: ['Natureza', 'Paisagem'],
    },
    actions: {
      mapQuery: 'Dehesa Malpartida de Plasencia',
    },
  },
  {
    id: 'qh-senderismo-dehesa',
    blockId: 'que-hacer',
    isProvisional: true,
    categoryKey: 'senderismo',
    categoryLabel: {
      es: 'Senderismo',
      en: 'Hiking',
      fr: 'Randonnée',
      pt: 'Caminhada',
    },
    title: {
      es: 'Ruta circular por sendero rural (Ejemplo)',
      en: 'Circular rural trail walk (Sample)',
      fr: 'Boucle pédestre rurale (Exemple)',
      pt: 'Percurso circular rural (Exemplo)',
    },
    summary: {
      es: 'Recorrido provisional de dificultad baja para disfrutar en mañanas despejadas.',
      en: 'Provisional easy-level trail suited for clear mornings.',
      fr: 'Parcours provisoire facile adapté aux matinées dégagées.',
      pt: 'Trilho provisório de dificuldade baixa para manhãs limpas.',
    },
    description: {
      es: 'Ejemplo provisional de actividad al aire libre. Las rutas oficiales y tracks verificados se añadirán en specs/02-datos-horeca.md.',
      en: 'Provisional sample outdoor activity. Verified official routes and GPS tracks will be added in specs/02-datos-horeca.md.',
      fr: 'Exemple provisoire d’activité de plein air. Les itinéraires officiels vérifiés seront ajoutés dans specs/02-datos-horeca.md.',
      pt: 'Exemplo provisório de atividade ao ar livre. As rotas oficiais e tracks verificados serão adicionados em specs/02-datos-horeca.md.',
    },
    zone: {
      es: 'Senderos norte',
      en: 'Northern trails',
      fr: 'Sentiers nord',
      pt: 'Trilhos norte',
    },
    scheduleNote: {
      es: 'Duración orientativa 2-3 h (provisional)',
      en: 'Estimated 2–3 h (provisional)',
      fr: 'Durée indicative 2-3 h (provisoire)',
      pt: 'Duração indicativa 2-3 h (provisório)',
    },
    imagePath: 'images/que-hacer/senderismo-dehesa.svg',
    imageAlt: {
      es: 'Ilustración provisional de ruta de senderismo',
      en: 'Provisional hiking trail illustration',
      fr: 'Illustration provisoire d’un sentier de randonnée',
      pt: 'Ilustração provisória de percurso pedestre',
    },
    duration: 'media',
    weatherSuitability: 'exterior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Senderismo', en: 'Hiking', fr: 'Randonnée', pt: 'Caminhada' },
      },
      {
        tone: 'parking',
        label: { es: 'Parking', en: 'Parking', fr: 'Parking', pt: 'Estacionamento' },
      },
    ],
    tags: {
      es: ['Senderismo', 'Aire libre'],
      en: ['Hiking', 'Outdoors'],
      fr: ['Randonnée', 'Plein air'],
      pt: ['Caminhada', 'Ar livre'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia senderos',
    },
  },
  {
    id: 'qh-ruta-cultural',
    blockId: 'que-hacer',
    isProvisional: true,
    categoryKey: 'cultura',
    categoryLabel: {
      es: 'Cultura',
      en: 'Culture',
      fr: 'Culture',
      pt: 'Cultura',
    },
    title: {
      es: 'Espacio interpretativo y cultura local (Ejemplo)',
      en: 'Interpretive space & local culture (Sample)',
      fr: 'Espace d’interprétation et culture locale (Exemple)',
      pt: 'Espaço interpretativo e cultura local (Exemplo)',
    },
    summary: {
      es: 'Plan tranquilo bajo techo para conocer tradiciones y oficios locales.',
      en: 'Calm indoor plan to explore local traditions and crafts.',
      fr: 'Activité calme en intérieur pour découvrir les traditions locales.',
      pt: 'Plano tranquilo em espaço interior para conhecer tradições locais.',
    },
    description: {
      es: 'Ficha provisional pensada como alternativa cultural o de resguardo en días de lluvia o calor intenso.',
      en: 'Provisional listing designed as a cultural visit or indoor option on rainy or very hot days.',
      fr: 'Fiche provisoire pensée comme visite culturelle ou alternative abritée en cas de pluie ou de forte chaleur.',
      pt: 'Ficha provisória pensada como visita cultural ou alternativa abrigada em dias de chuva ou calor.',
    },
    zone: {
      es: 'Zona cultural',
      en: 'Cultural area',
      fr: 'Quartier culturel',
      pt: 'Zona cultural',
    },
    scheduleNote: {
      es: 'Horario de referencia por confirmar',
      en: 'Reference hours to be confirmed',
      fr: 'Horaires indicatifs à confirmer',
      pt: 'Horários de referência a confirmar',
    },
    imagePath: 'images/que-hacer/ruta-cultural.svg',
    imageAlt: {
      es: 'Ilustración provisional de espacio cultural cubierto',
      en: 'Provisional illustration of an indoor cultural venue',
      fr: 'Illustration provisoire d’un lieu culturel couvert',
      pt: 'Ilustração provisória de espaço cultural coberto',
    },
    duration: 'corta',
    weatherSuitability: 'interior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Cultura', en: 'Culture', fr: 'Culture', pt: 'Cultura' },
      },
      {
        tone: 'wifi',
        label: { es: 'WiFi', en: 'WiFi', fr: 'WiFi', pt: 'WiFi' },
      },
    ],
    tags: {
      es: ['Cultura', 'Interior'],
      en: ['Culture', 'Indoor'],
      fr: ['Culture', 'Intérieur'],
      pt: ['Cultura', 'Interior'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia centro cultural',
    },
  },
  {
    id: 'cb-cocina-tradicional',
    blockId: 'donde-comer-y-beber',
    isProvisional: true,
    categoryKey: 'restaurante',
    categoryLabel: {
      es: 'Restaurante',
      en: 'Restaurant',
      fr: 'Restaurant',
      pt: 'Restaurante',
    },
    title: {
      es: 'Mesón de cocina extremeña (Ejemplo)',
      en: 'Traditional Extremaduran dining spot (Sample)',
      fr: 'Table de cuisine d’Estrémadure (Exemple)',
      pt: 'Restaurante de cozinha estremenha (Exemplo)',
    },
    summary: {
      es: 'Propuesta provisional de platos de cuchara, carnes y producto de temporada.',
      en: 'Provisional sample of regional stews, meats, and seasonal produce.',
      fr: 'Proposition provisoire de plats mijotés, viandes et produits de saison.',
      pt: 'Sugestão provisória de pratos tradicionais, carnes e produtos sazonais.',
    },
    description: {
      es: 'Registro provisional sin vínculo comercial definitivo; ilustra cómo se mostrarán los restaurantes tras la validación de datos.',
      en: 'Provisional entry with no final commercial details; illustrates how restaurants will appear once validated.',
      fr: 'Fiche provisoire sans données commerciales définitives ; illustre la présentation des restaurants après validation.',
      pt: 'Registo provisório sem dados comerciais definitivos; ilustra como os restaurantes serão mostrados após validação.',
    },
    zone: {
      es: 'Entorno centro',
      en: 'Central area',
      fr: 'Secteur central',
      pt: 'Zona central',
    },
    scheduleNote: {
      es: 'Comidas y cenas (provisional)',
      en: 'Lunch & dinner (provisional)',
      fr: 'Déjeuner et dîner (provisoire)',
      pt: 'Almoços e jantares (provisório)',
    },
    imagePath: 'images/donde-comer-y-beber/cocina-tradicional.svg',
    imageAlt: {
      es: 'Ilustración provisional de gastronomía tradicional',
      en: 'Provisional illustration of traditional cuisine',
      fr: 'Illustration provisoire de gastronomie traditionnelle',
      pt: 'Ilustração provisória de gastronomia tradicional',
    },
    duration: 'media',
    weatherSuitability: 'interior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Restaurante', en: 'Restaurant', fr: 'Restaurant', pt: 'Restaurante' },
      },
      {
        tone: 'parking',
        label: { es: 'Parking', en: 'Parking', fr: 'Parking', pt: 'Estacionamento' },
      },
      {
        tone: 'wifi',
        label: { es: 'WiFi', en: 'WiFi', fr: 'WiFi', pt: 'WiFi' },
      },
    ],
    tags: {
      es: ['Restaurante', 'Mesa'],
      en: ['Restaurant', 'Dining'],
      fr: ['Restaurant', 'Table'],
      pt: ['Restaurante', 'Mesa'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia restaurante',
      phoneDisplay: '+34 927 000 001 (Provisional)',
      webUrl: 'https://example.com/provisional-restaurante',
    },
  },
  {
    id: 'cb-tapeo-chinato',
    blockId: 'donde-comer-y-beber',
    isProvisional: true,
    categoryKey: 'bar-cafeteria',
    categoryLabel: {
      es: 'Bar/Cafetería',
      en: 'Bar/Café',
      fr: 'Bar/Café',
      pt: 'Bar/Café',
    },
    title: {
      es: 'Barra de desayunos, tapas y terraza (Ejemplo)',
      en: 'Breakfast, tapas bar & terrace (Sample)',
      fr: 'Bar à petits-déjeuners, tapas et terrasse (Exemple)',
      pt: 'Bar de pequenos-almoços, tapas e esplanada (Exemplo)',
    },
    summary: {
      es: 'Opción ágil de desayunos, picoteo, cafés y bebidas en ambiente informal.',
      en: 'Casual option for breakfast, quick tapas, coffee, and drinks.',
      fr: 'Option conviviale pour petits-déjeuners, tapas rapides, cafés et boissons.',
      pt: 'Opção descontraída para pequenos-almoços, petiscos rápidos e cafés.',
    },
    description: {
      es: 'Ejemplo provisional de local orientado a desayunos o tapeo rápido, con terraza e interior.',
      en: 'Provisional sample venue suited for breakfast or quick tapas, offering indoor and terrace seating.',
      fr: 'Exemple provisoire de lieu dédié aux petits-déjeuners ou tapas rapides, en salle ou en terrasse.',
      pt: 'Exemplo provisório de espaço orientado para pequenos-almoços ou petiscos rápidos.',
    },
    zone: {
      es: 'Plaza y aledaños',
      en: 'Main square area',
      fr: 'Place et alentours',
      pt: 'Praça e arredores',
    },
    scheduleNote: {
      es: 'Mañanas y tardes (provisional)',
      en: 'Mornings & evenings (provisional)',
      fr: 'Matins et soirées (provisoire)',
      pt: 'Manhãs e tardes (provisório)',
    },
    imagePath: 'images/donde-comer-y-beber/tapeo-chinato.svg',
    imageAlt: {
      es: 'Ilustración provisional de tapas y bebidas locales',
      en: 'Provisional illustration of local tapas and drinks',
      fr: 'Illustration provisoire de tapas et boissons locales',
      pt: 'Ilustração provisória de tapas e bebidas locais',
    },
    duration: 'corta',
    weatherSuitability: 'cualquiera',
    badges: [
      {
        tone: 'accent',
        label: {
          es: 'Desayuno/Cafetería',
          en: 'Breakfast/Café',
          fr: 'Petit-déjeuner/Café',
          pt: 'Peq.-almoço/Café',
        },
      },
      {
        tone: 'category',
        label: { es: 'Bar/Cafetería', en: 'Bar/Café', fr: 'Bar/Café', pt: 'Bar/Café' },
      },
      {
        tone: 'wifi',
        label: { es: 'WiFi', en: 'WiFi', fr: 'WiFi', pt: 'WiFi' },
      },
    ],
    tags: {
      es: ['Desayuno/Cafetería', 'Terraza'],
      en: ['Breakfast/Café', 'Terrace'],
      fr: ['Petit-déjeuner', 'Terrasse'],
      pt: ['Café', 'Esplanada'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia plaza mayor',
      phoneDisplay: '+34 927 000 002 (Provisional)',
    },
  },
  {
    id: 'dd-casa-rural',
    blockId: 'donde-dormir',
    isProvisional: true,
    categoryKey: 'casa-rural',
    categoryLabel: {
      es: 'Casa Rural',
      en: 'Rural House',
      fr: 'Gîte Rural',
      pt: 'Casa Rural',
    },
    title: {
      es: 'Casa rural en entorno tranquilo (Ejemplo)',
      en: 'Rural house in peaceful setting (Sample)',
      fr: 'Gîte rural au calme (Exemple)',
      pt: 'Casa rural em ambiente tranquilo (Exemplo)',
    },
    summary: {
      es: 'Alojamiento provisional ideal para escapadas de fin de semana en grupo o familia.',
      en: 'Provisional stay suited for weekend getaways with family or friends.',
      fr: 'Hébergement provisoire idéal pour un week-end en famille ou entre amis.',
      pt: 'Alojamento provisório ideal para escapadinhas de fim de semana em família ou grupo.',
    },
    description: {
      es: 'Ficha de muestra provisional para casas rurales; los establecimientos reales se validarán en specs/02-datos-horeca.md.',
      en: 'Provisional sample card for rural houses; real establishments will be validated in specs/02-datos-horeca.md.',
      fr: 'Fiche exemple provisoire pour les gîtes ruraux ; les établissements réels seront validés dans specs/02-datos-horeca.md.',
      pt: 'Ficha de amostra provisória para casas rurais; os estabelecimentos reais serão validados em specs/02-datos-horeca.md.',
    },
    zone: {
      es: 'Zona tranquila / afueras',
      en: 'Quiet outskirts',
      fr: 'Périphérie calme',
      pt: 'Zona tranquila / arredores',
    },
    scheduleNote: {
      es: 'Estancia por noches (provisional)',
      en: 'Overnight stays (provisional)',
      fr: 'Séjour à la nuitée (provisoire)',
      pt: 'Estadia por noites (provisório)',
    },
    imagePath: 'images/donde-dormir/casa-rural.svg',
    imageAlt: {
      es: 'Ilustración provisional de casa rural',
      en: 'Provisional rural house illustration',
      fr: 'Illustration provisoire de maison rurale',
      pt: 'Ilustração provisória de casa rural',
    },
    duration: 'completa',
    weatherSuitability: 'cualquiera',
    badges: [
      {
        tone: 'category',
        label: { es: 'Casa Rural', en: 'Rural House', fr: 'Gîte Rural', pt: 'Casa Rural' },
      },
      {
        tone: 'parking',
        label: { es: 'Parking', en: 'Parking', fr: 'Parking', pt: 'Estacionamento' },
      },
      {
        tone: 'wifi',
        label: { es: 'WiFi', en: 'WiFi', fr: 'WiFi', pt: 'WiFi' },
      },
      {
        tone: 'pool',
        label: { es: 'Piscina', en: 'Pool', fr: 'Piscine', pt: 'Piscina' },
      },
    ],
    tags: {
      es: ['Casa Rural', 'Descanso'],
      en: ['Rural House', 'Relax'],
      fr: ['Gîte Rural', 'Repos'],
      pt: ['Casa Rural', 'Descanso'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia casa rural',
      phoneDisplay: '+34 927 000 003 (Provisional)',
      webUrl: 'https://example.com/provisional-casa-rural',
    },
  },
  {
    id: 'dd-alojamiento-centro',
    blockId: 'donde-dormir',
    isProvisional: true,
    categoryKey: 'hotel-apartamento',
    categoryLabel: {
      es: 'Hotel / Apartamento',
      en: 'Hotel / Apartment',
      fr: 'Hôtel / Appartement',
      pt: 'Hotel / Apartamento',
    },
    title: {
      es: 'Hotel y apartamentos céntricos (Ejemplo)',
      en: 'Central hotel & apartments (Sample)',
      fr: 'Hôtel et appartements centraux (Exemple)',
      pt: 'Hotel e apartamentos centrais (Exemplo)',
    },
    summary: {
      es: 'Opción provisional práctica para moverse a pie por el casco urbano.',
      en: 'Practical provisional option for walking around the town center.',
      fr: 'Option provisoire pratique pour se déplacer à pied dans le bourg.',
      pt: 'Opção provisória prática para circular a pé pelo centro urbano.',
    },
    description: {
      es: 'Ejemplo provisional de hotel o apartamento urbano próximo a servicios, restauración y paradas principales.',
      en: 'Provisional sample town hotel or apartment close to local services, dining, and main stops.',
      fr: 'Exemple provisoire d’hôtel ou d’appartement urbain proche des services et restaurants.',
      pt: 'Exemplo provisório de hotel ou apartamento urbano próximo de serviços e restauração.',
    },
    zone: {
      es: 'Centro urbano',
      en: 'Town center',
      fr: 'Centre-ville',
      pt: 'Centro urbano',
    },
    scheduleNote: {
      es: 'Recepción según ficha final',
      en: 'Check-in details pending validation',
      fr: 'Horaires d’accueil à confirmer',
      pt: 'Receção sujeita a validação final',
    },
    imagePath: 'images/donde-dormir/alojamiento-centro.svg',
    imageAlt: {
      es: 'Ilustración provisional de alojamiento urbano',
      en: 'Provisional town accommodation illustration',
      fr: 'Illustration provisoire d’hébergement urbain',
      pt: 'Ilustração provisória de alojamento urbano',
    },
    duration: 'completa',
    weatherSuitability: 'interior',
    badges: [
      {
        tone: 'category',
        label: { es: 'Hotel', en: 'Hotel', fr: 'Hôtel', pt: 'Hotel' },
      },
      {
        tone: 'accent',
        label: { es: 'Apartamento', en: 'Apartment', fr: 'Appartement', pt: 'Apartamento' },
      },
      {
        tone: 'wifi',
        label: { es: 'WiFi', en: 'WiFi', fr: 'WiFi', pt: 'WiFi' },
      },
    ],
    tags: {
      es: ['Hotel', 'Apartamento'],
      en: ['Hotel', 'Apartment'],
      fr: ['Hôtel', 'Appartement'],
      pt: ['Hotel', 'Apartamento'],
    },
    actions: {
      mapQuery: 'Malpartida de Plasencia alojamiento centro',
      phoneDisplay: '+34 927 000 004 (Provisional)',
    },
  },
];
