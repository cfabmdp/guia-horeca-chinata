import type { LanguageCode, WeatherConditionKey } from '../types/horeca.ts';

export const SUPPORTED_LANGUAGES: readonly LanguageCode[] = ['es', 'en', 'fr', 'pt'];

export const DEFAULT_LANGUAGE: LanguageCode = 'es';

const LANGUAGE_STORAGE_KEY = 'horeca_chinata_lang_v1';

export const LANGUAGE_META: Record<
  LanguageCode,
  { short: string; name: string; flagPath: string }
> = {
  es: { short: 'ES', name: 'Español', flagPath: 'images/flags/es.svg' },
  en: { short: 'EN', name: 'English', flagPath: 'images/flags/en.svg' },
  fr: { short: 'FR', name: 'Français', flagPath: 'images/flags/fr.svg' },
  pt: { short: 'PT', name: 'Português', flagPath: 'images/flags/pt.svg' },
};

export interface UiDictionary {
  readonly selectLanguagePrompt: string;
  readonly brandTitle: string;
  readonly changeLanguageLabel: string;
  readonly shareLabel: string;
  readonly shareCopied: string;
  readonly favoritesLabel: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly backButton: string;
  readonly readAloud: string;
  readonly stopReading: string;
  readonly weatherTomorrowShort: string;
  readonly weatherLoading: string;
  readonly weatherError: string;
  readonly weatherRetry: string;
  readonly weatherTitle: string;
  readonly weatherConditions: Record<WeatherConditionKey, string>;
  readonly pointsOfInterestTitle: string;
  readonly queHacerIntro: string;
  readonly comerIntro: string;
  readonly dormirIntro: string;
  readonly comerSectionTitle: string;
  readonly dormirSectionTitle: string;
  readonly queHacerSectionTitle: string;
  readonly queHacerCompaniesTitle: string;
  readonly queHacerActivitiesTitle: string;
  readonly filterAll: string;
  readonly queHacerFilters: {
    readonly all: string;
    readonly turismoActivo: string;
    readonly centrosHipicos: string;
    readonly rutasNaturaleza: string;
    readonly patrimonioCultura: string;
  };
  readonly comerFilters: {
    readonly all: string;
    readonly desayuno: string;
    readonly restaurante: string;
    readonly bar: string;
    readonly pub: string;
  };
  readonly dormirFilters: {
    readonly all: string;
    readonly casaRural: string;
    readonly hotelHostal: string;
    readonly campingCaravanas: string;
    readonly parking: string;
    readonly wifi: string;
    readonly pool: string;
  };
  readonly badgeLabels: {
    readonly parking: string;
    readonly wifi: string;
    readonly pool: string;
  };
  readonly pendingVerificationBadge: string;
  readonly actionDirections: string;
  readonly actionViewRoute: string;
  readonly actionCall: string;
  readonly actionWeb: string;
  readonly favoritesTitle: string;
  readonly favoritesEmpty: string;
  readonly recommenderButton: string;
  readonly recommenderModalTitle: string;
  readonly recommenderActivityLabel: string;
  readonly recommenderTimeLabel: string;
  readonly recommenderEffortLabel: string;
  readonly recommenderClose: string;
  readonly recommenderSubmit: string;
  readonly recommenderResultsTitle: string;
  readonly recommenderClickHint: string;
  readonly recommenderActivities: {
    readonly naturaleza: string;
    readonly aves: string;
    readonly cultura: string;
    readonly bici: string;
    readonly agua: string;
  };
  readonly recommenderTimes: {
    readonly corto: string;
    readonly medio: string;
    readonly largo: string;
  };
  readonly recommenderEfforts: {
    readonly bajo: string;
    readonly medio: string;
    readonly alto: string;
  };
  readonly footerDisclaimer: string;
}

export const UI_COPY: Record<LanguageCode, UiDictionary> = {
  es: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guía HORECA Chinata',
    changeLanguageLabel: 'Cambiar idioma',
    shareLabel: 'Compartir',
    shareCopied: 'Enlace copiado',
    favoritesLabel: 'Favoritos',
    heroTitle: 'Descubre Malpartida de Plasencia',
    heroSubtitle: 'Tu guía completa de gastronomía, alojamiento y experiencias',
    backButton: 'Volver',
    readAloud: 'Leer',
    stopReading: 'Parar',
    weatherTomorrowShort: 'Mañ.',
    weatherLoading: 'Cargando…',
    weatherError: 'Clima no disponible',
    weatherRetry: 'Reintentar',
    weatherTitle: 'Clima en Malpartida de Plasencia',
    weatherConditions: {
      clear: 'Despejado',
      'partly-cloudy': 'Parcialmente nuboso',
      fog: 'Niebla',
      rain: 'Lluvia',
      storm: 'Tormenta',
      unknown: 'Variable',
    },
    pointsOfInterestTitle: '📍 Puntos de interés',
    queHacerIntro: 'Descubre las mejores actividades al aire libre, empresas locales y patrimonio cultural.',
    comerIntro:
      'Disfruta de la gastronomía local en los restaurantes, bares, cafeterías y pubs de Malpartida de Plasencia y alrededores.',
    dormirIntro:
      'Encuentra tu alojamiento ideal en Malpartida de Plasencia y entorno de Monfragüe.',
    comerSectionTitle: 'Restaurantes, bares y pubs',
    dormirSectionTitle: 'Alojamientos turísticos',
    queHacerSectionTitle: 'Explorar qué hacer',
    queHacerCompaniesTitle: 'Turismo activo y centros hípicos',
    queHacerActivitiesTitle: 'Rutas, naturaleza y patrimonio',
    filterAll: 'Todos',
    queHacerFilters: {
      all: 'Todos',
      turismoActivo: 'Turismo Activo',
      centrosHipicos: 'Centros Hípicos',
      rutasNaturaleza: 'Rutas y Naturaleza',
      patrimonioCultura: 'Patrimonio y Cultura',
    },
    comerFilters: {
      all: 'Todos',
      desayuno: 'Desayuno/Cafetería',
      restaurante: 'Restaurante',
      bar: 'Bar/Cafetería',
      pub: 'Pub',
    },
    dormirFilters: {
      all: 'Todos',
      casaRural: 'Casa Rural',
      hotelHostal: 'Hotel / Hostal',
      campingCaravanas: 'Camping / Caravanas',
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    pendingVerificationBadge: 'Datos pendientes de verificación',
    actionDirections: 'Cómo llegar',
    actionViewRoute: 'Ver ruta',
    actionCall: 'Llamar',
    actionWeb: 'Web',
    favoritesTitle: '❤️ Mis favoritos',
    favoritesEmpty:
      'No tienes favoritos guardados. Añade lugares desde ¿Qué hacer?, ¿Dónde comer y beber? o ¿Dónde dormir?.',
    recommenderButton: '🤖 Recomendador inteligente',
    recommenderModalTitle: '🤔 ¿Qué te apetece hacer?',
    recommenderActivityLabel: '🌿 Tipo de actividad',
    recommenderTimeLabel: '⏱️ Tiempo disponible',
    recommenderEffortLabel: '💪 Esfuerzo físico',
    recommenderClose: 'Cerrar',
    recommenderSubmit: 'Recomendarme',
    recommenderResultsTitle: '🌟 Te recomendamos:',
    recommenderClickHint: '🔍 Pulsa para abrir en la guía',
    recommenderActivities: {
      naturaleza: '🌳 Naturaleza y senderismo',
      aves: '🦅 Avistamiento de aves',
      cultura: '🏛️ Cultura y patrimonio',
      bici: '🚵 Rutas en bici',
      agua: '🛶 Piragüismo',
    },
    recommenderTimes: {
      corto: '⬇️ Menos de 2 horas',
      medio: '🔄 Entre 2 y 5 horas',
      largo: '⬆️ Más de 5 horas',
    },
    recommenderEfforts: {
      bajo: '🌿 Bajo (paseo tranquilo)',
      medio: '⚡ Medio (algo de desnivel)',
      alto: '⛰️ Alto (montaña o larga distancia)',
    },
    footerDisclaimer: 'Guía HORECA Chinata · Inventario y recursos locales en validación (specs/02-datos-horeca.md)',
  },
  en: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'HORECA Chinata Guide',
    changeLanguageLabel: 'Change language',
    shareLabel: 'Share',
    shareCopied: 'Link copied',
    favoritesLabel: 'Favorites',
    heroTitle: 'Discover Malpartida de Plasencia',
    heroSubtitle: 'Your complete guide to gastronomy, accommodation and experiences',
    backButton: 'Back',
    readAloud: 'Read',
    stopReading: 'Stop',
    weatherTomorrowShort: 'Tom.',
    weatherLoading: 'Loading…',
    weatherError: 'Weather unavailable',
    weatherRetry: 'Retry',
    weatherTitle: 'Weather in Malpartida de Plasencia',
    weatherConditions: {
      clear: 'Clear sky',
      'partly-cloudy': 'Partly cloudy',
      fog: 'Fog',
      rain: 'Rain',
      storm: 'Thunderstorm',
      unknown: 'Variable',
    },
    pointsOfInterestTitle: '📍 Points of interest',
    queHacerIntro: 'Discover the best outdoor activities, local operators and cultural heritage.',
    comerIntro:
      'Enjoy local gastronomy in the restaurants, bars, cafés and pubs of Malpartida de Plasencia and surroundings.',
    dormirIntro: 'Find your ideal accommodation in Malpartida de Plasencia and the Monfragüe area.',
    comerSectionTitle: 'Restaurants, bars and pubs',
    dormirSectionTitle: 'Tourist accommodation',
    queHacerSectionTitle: 'Explore what to do',
    queHacerCompaniesTitle: 'Active tourism & equestrian centers',
    queHacerActivitiesTitle: 'Trails, nature & heritage',
    filterAll: 'All',
    queHacerFilters: {
      all: 'All',
      turismoActivo: 'Active Tourism',
      centrosHipicos: 'Equestrian Centers',
      rutasNaturaleza: 'Trails & Nature',
      patrimonioCultura: 'Heritage & Culture',
    },
    comerFilters: {
      all: 'All',
      desayuno: 'Breakfast/Café',
      restaurante: 'Restaurant',
      bar: 'Bar/Café',
      pub: 'Pub',
    },
    dormirFilters: {
      all: 'All',
      casaRural: 'Rural House',
      hotelHostal: 'Hotel / Hostel',
      campingCaravanas: 'Campsite / Caravans',
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Pool',
    },
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Pool',
    },
    pendingVerificationBadge: 'Details pending verification',
    actionDirections: 'Directions',
    actionViewRoute: 'View route',
    actionCall: 'Call',
    actionWeb: 'Website',
    favoritesTitle: '❤️ My favorites',
    favoritesEmpty:
      'You have no saved favorites. Add places from What to do?, Where to eat & drink? or Where to stay?.',
    recommenderButton: '🤖 Smart recommender',
    recommenderModalTitle: '🤔 What do you feel like doing?',
    recommenderActivityLabel: '🌿 Type of activity',
    recommenderTimeLabel: '⏱️ Time available',
    recommenderEffortLabel: '💪 Physical effort',
    recommenderClose: 'Close',
    recommenderSubmit: 'Recommend me',
    recommenderResultsTitle: '🌟 We recommend:',
    recommenderClickHint: '🔍 Click to open in guide',
    recommenderActivities: {
      naturaleza: '🌳 Nature and hiking',
      aves: '🦅 Birdwatching',
      cultura: '🏛️ Culture and heritage',
      bici: '🚵 Cycling routes',
      agua: '🛶 Canoeing',
    },
    recommenderTimes: {
      corto: '⬇️ Less than 2 hours',
      medio: '🔄 Between 2 and 5 hours',
      largo: '⬆️ More than 5 hours',
    },
    recommenderEfforts: {
      bajo: '🌿 Low (easy walk)',
      medio: '⚡ Medium (some slope)',
      alto: '⛰️ High (mountain or long distance)',
    },
    footerDisclaimer: 'HORECA Chinata Guide · Local inventory & assets pending validation (specs/02-datos-horeca.md)',
  },
  fr: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guide HORECA Chinata',
    changeLanguageLabel: 'Changer de langue',
    shareLabel: 'Partager',
    shareCopied: 'Lien copié',
    favoritesLabel: 'Favoris',
    heroTitle: 'Découvrez Malpartida de Plasencia',
    heroSubtitle: "Votre guide complet de la gastronomie, de l'hébergement et des expériences",
    backButton: 'Retour',
    readAloud: 'Lire',
    stopReading: 'Arrêter',
    weatherTomorrowShort: 'Dem.',
    weatherLoading: 'Chargement…',
    weatherError: 'Météo indisponible',
    weatherRetry: 'Réessayer',
    weatherTitle: 'Météo à Malpartida de Plasencia',
    weatherConditions: {
      clear: 'Ciel dégagé',
      'partly-cloudy': 'Partiellement nuageux',
      fog: 'Brouillard',
      rain: 'Pluie',
      storm: 'Orage',
      unknown: 'Variable',
    },
    pointsOfInterestTitle: "📍 Points d'intérêt",
    queHacerIntro:
      'Découvrez les meilleures activités de plein air, les prestataires locaux et le patrimoine culturel.',
    comerIntro:
      'Dégustez la gastronomie locale dans les restaurants, bars, cafés et pubs de Malpartida de Plasencia et environs.',
    dormirIntro:
      'Trouvez votre hébergement idéal à Malpartida de Plasencia et autour de Monfragüe.',
    comerSectionTitle: 'Restaurants, bars et pubs',
    dormirSectionTitle: 'Hébergements touristiques',
    queHacerSectionTitle: 'Explorer les activités',
    queHacerCompaniesTitle: 'Tourisme actif et centres équestres',
    queHacerActivitiesTitle: 'Sentiers, nature et patrimoine',
    filterAll: 'Tous',
    queHacerFilters: {
      all: 'Tous',
      turismoActivo: 'Tourisme Actif',
      centrosHipicos: 'Centres Équestres',
      rutasNaturaleza: 'Sentiers et Nature',
      patrimonioCultura: 'Patrimoine et Culture',
    },
    comerFilters: {
      all: 'Tous',
      desayuno: 'Petit-déjeuner/Café',
      restaurante: 'Restaurant',
      bar: 'Bar/Café',
      pub: 'Pub',
    },
    dormirFilters: {
      all: 'Tous',
      casaRural: 'Gîte Rural',
      hotelHostal: 'Hôtel / Auberge',
      campingCaravanas: 'Camping / Caravanes',
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscine',
    },
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscine',
    },
    pendingVerificationBadge: 'Données en attente de validation',
    actionDirections: 'Itinéraire',
    actionViewRoute: "Voir l'itinéraire",
    actionCall: 'Appeler',
    actionWeb: 'Site web',
    favoritesTitle: '❤️ Mes favoris',
    favoritesEmpty:
      "Vous n'avez aucun favori enregistré. Ajoutez des lieux depuis Que faire ?, Où manger ? ou Où dormir ?.",
    recommenderButton: '🤖 Recommandateur intelligent',
    recommenderModalTitle: "🤔 Qu'avez-vous envie de faire ?",
    recommenderActivityLabel: "🌿 Type d'activité",
    recommenderTimeLabel: '⏱️ Temps disponible',
    recommenderEffortLabel: '💪 Effort physique',
    recommenderClose: 'Fermer',
    recommenderSubmit: 'Recommandez-moi',
    recommenderResultsTitle: '🌟 Nous vous recommandons :',
    recommenderClickHint: '🔍 Cliquez pour ouvrir dans le guide',
    recommenderActivities: {
      naturaleza: '🌳 Nature et randonnée',
      aves: '🦅 Observation des oiseaux',
      cultura: '🏛️ Culture et patrimoine',
      bici: '🚵 Itinéraires à vélo',
      agua: '🛶 Canoë',
    },
    recommenderTimes: {
      corto: '⬇️ Moins de 2 heures',
      medio: '🔄 Entre 2 et 5 heures',
      largo: '⬆️ Plus de 5 heures',
    },
    recommenderEfforts: {
      bajo: '🌿 Faible (promenade tranquille)',
      medio: '⚡ Moyen (un peu de dénivelé)',
      alto: '⛰️ Élevé (montagne ou longue distance)',
    },
    footerDisclaimer: 'Guide HORECA Chinata · Inventaire et ressources locales en cours de validation (specs/02-datos-horeca.md)',
  },
  pt: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guia HORECA Chinata',
    changeLanguageLabel: 'Mudar idioma',
    shareLabel: 'Partilhar',
    shareCopied: 'Ligação copiada',
    favoritesLabel: 'Favoritos',
    heroTitle: 'Descubra Malpartida de Plasencia',
    heroSubtitle: 'O seu guia completo de gastronomia, alojamento e experiências',
    backButton: 'Voltar',
    readAloud: 'Ler',
    stopReading: 'Parar',
    weatherTomorrowShort: 'Amanhã',
    weatherLoading: 'A carregar…',
    weatherError: 'Tempo indisponível',
    weatherRetry: 'Tentar novamente',
    weatherTitle: 'Tempo em Malpartida de Plasencia',
    weatherConditions: {
      clear: 'Céu limpo',
      'partly-cloudy': 'Parcialmente nublado',
      fog: 'Nevoeiro',
      rain: 'Chuva',
      storm: 'Trovoada',
      unknown: 'Variável',
    },
    pointsOfInterestTitle: '📍 Pontos de interesse',
    queHacerIntro:
      'Descubra as melhores atividades ao ar livre, empresas locais e património cultural.',
    comerIntro:
      'Desfrute da gastronomia local nos restaurantes, bares, cafés e pubs de Malpartida de Plasencia e arredores.',
    dormirIntro:
      'Encontre o seu alojamento ideal em Malpartida de Plasencia e na região de Monfragüe.',
    comerSectionTitle: 'Restaurantes, bares e pubs',
    dormirSectionTitle: 'Alojamentos turísticos',
    queHacerSectionTitle: 'Explorar o que fazer',
    queHacerCompaniesTitle: 'Turismo ativo e centros hípicos',
    queHacerActivitiesTitle: 'Percursos, natureza e património',
    filterAll: 'Todos',
    queHacerFilters: {
      all: 'Todos',
      turismoActivo: 'Turismo Ativo',
      centrosHipicos: 'Centros Hípicos',
      rutasNaturaleza: 'Percursos e Natureza',
      patrimonioCultura: 'Património e Cultura',
    },
    comerFilters: {
      all: 'Todos',
      desayuno: 'Pequeno-almoço/Café',
      restaurante: 'Restaurante',
      bar: 'Bar/Café',
      pub: 'Pub',
    },
    dormirFilters: {
      all: 'Todos',
      casaRural: 'Casa Rural',
      hotelHostal: 'Hotel / Hostal',
      campingCaravanas: 'Camping / Caravanas',
      parking: 'Estacionamento',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    badgeLabels: {
      parking: 'Estacionamento',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    pendingVerificationBadge: 'Dados pendentes de verificação',
    actionDirections: 'Como chegar',
    actionViewRoute: 'Ver rota',
    actionCall: 'Ligar',
    actionWeb: 'Site',
    favoritesTitle: '❤️ Os meus favoritos',
    favoritesEmpty:
      'Não tem favoritos guardados. Adicione locais em O que fazer?, Onde comer e beber? ou Onde dormir?.',
    recommenderButton: '🤖 Recomendador inteligente',
    recommenderModalTitle: '🤔 O que lhe apetece fazer?',
    recommenderActivityLabel: '🌿 Tipo de atividade',
    recommenderTimeLabel: '⏱️ Tempo disponível',
    recommenderEffortLabel: '💪 Esforço físico',
    recommenderClose: 'Fechar',
    recommenderSubmit: 'Recomendar-me',
    recommenderResultsTitle: '🌟 Recomendamos:',
    recommenderClickHint: '🔍 Clique para abrir no guia',
    recommenderActivities: {
      naturaleza: '🌳 Natureza e caminhadas',
      aves: '🦅 Observação de aves',
      cultura: '🏛️ Cultura e património',
      bici: '🚵 Rotas de bicicleta',
      agua: '🛶 Canoagem',
    },
    recommenderTimes: {
      corto: '⬇️ Menos de 2 horas',
      medio: '🔄 Entre 2 e 5 horas',
      largo: '⬆️ Mais de 5 horas',
    },
    recommenderEfforts: {
      bajo: '🌿 Baixo (passeio tranquilo)',
      medio: '⚡ Médio (algum desnível)',
      alto: '⛰️ Alto (montanha ou longa distância)',
    },
    footerDisclaimer: 'Guia HORECA Chinata · Inventário e recursos locais em validação (specs/02-datos-horeca.md)',
  },
};

export function isSupportedLanguage(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

export function getUiCopy(language?: string): UiDictionary {
  if (isSupportedLanguage(language)) {
    return UI_COPY[language];
  }
  return UI_COPY[DEFAULT_LANGUAGE];
}

export function loadStoredLanguage(): LanguageCode | null {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveStoredLanguage(language: LanguageCode): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignoramos errores de almacenamiento en entornos restringidos.
  }
}
