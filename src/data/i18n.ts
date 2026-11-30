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
  readonly queHacerTurismoActivoTitle: string;
  readonly queHacerHipicaTitle: string;
  readonly filterAll: string;
  readonly comerFilters: {
    readonly all: string;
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
  readonly comerFiltersClear: string;
  readonly dormirFiltersClear: string;
  readonly badgeLabels: {
    readonly parking: string;
    readonly wifi: string;
    readonly pool: string;
  };
  readonly pendingVerificationBadge: string;
  readonly actionDirections: string;
  readonly actionViewRoute: string;
  readonly actionWikiloc: string;
  readonly actionCall: string;
  readonly actionWeb: string;
  readonly favoritesTitle: string;
  readonly favoritesEmpty: string;
  readonly recommenderButton: string;
  readonly recommenderModalTitle: string;
  readonly recommenderActivityLabel: string;
  readonly recommenderTimeLabel: string;
  readonly recommenderEffortLabel: string;
  readonly recommenderResultsTitle: string;
  readonly recommenderClickHint: string;
  readonly recommenderNoResults: string;
  readonly recommenderActivities: {
    readonly naturaleza: string;
    readonly aves: string;
    readonly cultura: string;
    readonly hipica: string;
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
  readonly aiButton: string;
  readonly aiModalTitle: string;
  readonly aiInputPlaceholder: string;
  readonly aiSubmit: string;
  readonly aiResultsTitle: string;
  readonly aiNoResults: string;
  readonly aiLoading: string;
  readonly aiShortLabel: string;
  readonly aiSuggestionsLabel: string;
  readonly lineaVerdeShortLabel: string;
  readonly lineaVerdeTitle: string;
  readonly lineaVerdeSubtitle: string;
  readonly lineaVerdeMenuLabel: string;
  readonly lineaVerdeLoading: string;
  readonly lineaVerdeError: string;
  readonly lineaVerdeDevHint: string;
  readonly lineaVerdeRefresh: string;
  readonly lineaVerdeReadMore: string;
  readonly lineaVerdeOpenOriginal: string;
  readonly lineaVerdeNoImage: string;
  readonly lineaVerdeLoadMore: string;
  readonly lineaVerdeLoadMoreError: string;
  readonly lineaVerdeDownloadImage: string;
  readonly detailClose: string;
  readonly detailZoneLabel: string;
  readonly detailHighlightsLabel: string;
  readonly detailAskAssistant: string;
}

export const UI_COPY: Record<LanguageCode, UiDictionary> = {
  es: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guía HORECA Chinata',
    changeLanguageLabel: 'Cambiar idioma',
    shareLabel: 'Compartir',
    shareCopied: 'Enlace copiado',
    favoritesLabel: 'Favoritos',
    heroTitle: 'Descubre\nMalpartida de Plasencia',
    heroSubtitle: 'Tu guía completa de gastronomía,\nalojamiento y experiencias',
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
    queHacerTurismoActivoTitle: 'Turismo activo',
    queHacerHipicaTitle: 'Rutas a Caballo',
    filterAll: 'Todos',
    comerFilters: {
      all: 'Todos',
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
    comerFiltersClear: 'Limpiar filtros',
    dormirFiltersClear: 'Limpiar filtros',
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    pendingVerificationBadge: 'Datos pendientes de verificación',
    actionDirections: 'Cómo llegar',
    actionViewRoute: 'Ver ruta',
    actionWikiloc: 'Ver en Wikiloc',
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
    recommenderResultsTitle: '🌟 Te recomendamos:',
    recommenderClickHint: '🔍 Pulsa para abrir en la guía',
    recommenderNoResults: 'No hemos encontrado actividades que coincidan exactamente. Prueba con otros criterios.',
    recommenderActivities: {
      naturaleza: '🌳 Naturaleza y senderismo',
      aves: '🦅 Avistamiento de aves',
      cultura: '🏛️ Cultura y patrimonio',
      hipica: '🐎 Rutas a caballo / Hípica',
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
    aiButton: 'Pregunta a la guía',
    aiModalTitle: '¿Qué buscas en Malpartida?',
    aiInputPlaceholder: '¿Qué buscas? p. ej. «restaurante para cenar», «dónde dormir con piscina»',
    aiSubmit: 'Buscar',
    aiResultsTitle: '🌟 Resultados:',
    aiNoResults: 'No hemos encontrado nada para esa búsqueda. Prueba con otras palabras.',
    aiLoading: 'Buscando…',
    aiShortLabel: 'Consulta\ninteligente',
    aiSuggestionsLabel: 'Seguir explorando:',
    lineaVerdeShortLabel: 'Noticias',
    lineaVerdeTitle: '🌿 Línea Verde',
    lineaVerdeSubtitle: 'Noticias y comunicaciones del municipio de Malpartida de Plasencia',
    lineaVerdeMenuLabel: '🌿 Noticias del municipio',
    lineaVerdeLoading: 'Cargando noticias…',
    lineaVerdeError: 'No se pudieron cargar las noticias.',
    lineaVerdeDevHint: 'En desarrollo local ejecuta «netlify dev» para que la función responda.',
    lineaVerdeRefresh: 'Actualizar',
    lineaVerdeReadMore: 'Leer noticia',
    lineaVerdeOpenOriginal: 'Ver en Línea Verde',
    lineaVerdeNoImage: 'Sin imagen',
    lineaVerdeLoadMore: 'Cargar más noticias',
    lineaVerdeLoadMoreError: 'Error al cargar más noticias. Inténtalo de nuevo.',
    lineaVerdeDownloadImage: 'Descargar imagen',
    detailClose: 'Cerrar',
    detailZoneLabel: 'Zona',
    detailHighlightsLabel: 'Destacados',
    detailAskAssistant: 'Consultar asistente',
  },
  en: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'HORECA Chinata Guide',
    changeLanguageLabel: 'Change language',
    shareLabel: 'Share',
    shareCopied: 'Link copied',
    favoritesLabel: 'Favorites',
    heroTitle: 'Discover\nMalpartida de Plasencia',
    heroSubtitle: 'Your complete guide to gastronomy,\naccommodation and experiences',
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
    queHacerTurismoActivoTitle: 'Active tourism',
    queHacerHipicaTitle: 'Horse routes',
    filterAll: 'All',
    comerFilters: {
      all: 'All',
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
    comerFiltersClear: 'Clear filters',
    dormirFiltersClear: 'Clear filters',
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Pool',
    },
    pendingVerificationBadge: 'Details pending verification',
    actionDirections: 'Directions',
    actionViewRoute: 'View route',
    actionWikiloc: 'View on Wikiloc',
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
    recommenderResultsTitle: '🌟 We recommend:',
    recommenderClickHint: '🔍 Click to open in guide',
    recommenderNoResults: 'No activities matched exactly. Try adjusting your criteria.',
    recommenderActivities: {
      naturaleza: '🌳 Nature and hiking',
      aves: '🦅 Birdwatching',
      cultura: '🏛️ Culture and heritage',
      hipica: '🐎 Horse riding / Equestrian',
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
    aiButton: 'Ask the guide',
    aiModalTitle: 'What are you looking for in Malpartida?',
    aiInputPlaceholder: 'What are you looking for? e.g. «restaurant for dinner», «accommodation with pool»',
    aiSubmit: 'Search',
    aiResultsTitle: '🌟 Results:',
    aiNoResults: 'Nothing found for that search. Try different words.',
    aiLoading: 'Searching…',
    aiShortLabel: 'Smart\nsearch',
    aiSuggestionsLabel: 'Keep exploring:',
    lineaVerdeShortLabel: 'News',
    lineaVerdeTitle: '🌿 Línea Verde',
    lineaVerdeSubtitle: 'News and announcements from Malpartida de Plasencia',
    lineaVerdeMenuLabel: '🌿 Municipal news',
    lineaVerdeLoading: 'Loading news…',
    lineaVerdeError: 'Could not load news.',
    lineaVerdeDevHint: 'In local development run «netlify dev» so the function can respond.',
    lineaVerdeRefresh: 'Refresh',
    lineaVerdeReadMore: 'Read article',
    lineaVerdeOpenOriginal: 'View on Línea Verde',
    lineaVerdeNoImage: 'No image',
    lineaVerdeLoadMore: 'Load more news',
    lineaVerdeLoadMoreError: 'Could not load more news. Please try again.',
    lineaVerdeDownloadImage: 'Download image',
    detailClose: 'Close',
    detailZoneLabel: 'Area',
    detailHighlightsLabel: 'Highlights',
    detailAskAssistant: 'Ask assistant',
  },
  fr: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guide HORECA Chinata',
    changeLanguageLabel: 'Changer de langue',
    shareLabel: 'Partager',
    shareCopied: 'Lien copié',
    favoritesLabel: 'Favoris',
    heroTitle: 'Découvrez\nMalpartida de Plasencia',
    heroSubtitle: "Votre guide complet de la gastronomie,\nde l'hébergement et des expériences",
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
    queHacerTurismoActivoTitle: 'Tourisme actif',
    queHacerHipicaTitle: 'Promenades à cheval',
    filterAll: 'Tous',
    comerFilters: {
      all: 'Tous',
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
    comerFiltersClear: 'Effacer les filtres',
    dormirFiltersClear: 'Effacer les filtres',
    badgeLabels: {
      parking: 'Parking',
      wifi: 'WiFi',
      pool: 'Piscine',
    },
    pendingVerificationBadge: 'Données en attente de validation',
    actionDirections: 'Itinéraire',
    actionViewRoute: "Voir l'itinéraire",
    actionWikiloc: 'Voir sur Wikiloc',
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
    recommenderResultsTitle: '🌟 Nous vous recommandons :',
    recommenderClickHint: '🔍 Cliquez pour ouvrir dans le guide',
    recommenderNoResults: "Aucune activité ne correspond exactement. Essayez d'autres critères.",
    recommenderActivities: {
      naturaleza: '🌳 Nature et randonnée',
      aves: '🦅 Observation des oiseaux',
      cultura: '🏛️ Culture et patrimoine',
      hipica: '🐎 Équitation',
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
    aiButton: 'Interrogez le guide',
    aiModalTitle: 'Que cherchez-vous à Malpartida ?',
    aiInputPlaceholder: 'Que cherchez-vous ? ex. «restaurant pour dîner», «hébergement avec piscine»',
    aiSubmit: 'Rechercher',
    aiResultsTitle: '🌟 Résultats :',
    aiNoResults: 'Rien trouvé pour cette recherche. Essayez d\'autres mots.',
    aiLoading: 'Recherche en cours…',
    aiShortLabel: 'Consultation\nintelligente',
    aiSuggestionsLabel: 'Explorer encore :',
    lineaVerdeShortLabel: 'Actualités',
    lineaVerdeTitle: '🌿 Línea Verde',
    lineaVerdeSubtitle: 'Actualités et communications de la commune de Malpartida de Plasencia',
    lineaVerdeMenuLabel: '🌿 Actualités municipales',
    lineaVerdeLoading: 'Chargement des actualités…',
    lineaVerdeError: 'Impossible de charger les actualités.',
    lineaVerdeDevHint: 'En développement local, lancez «netlify dev» pour que la fonction réponde.',
    lineaVerdeRefresh: 'Actualiser',
    lineaVerdeReadMore: "Lire l'article",
    lineaVerdeOpenOriginal: 'Voir sur Línea Verde',
    lineaVerdeNoImage: 'Sans image',
    lineaVerdeLoadMore: "Charger plus d'actualités",
    lineaVerdeLoadMoreError: "Impossible de charger plus d'actualités. Réessayez.",
    lineaVerdeDownloadImage: "Télécharger l'image",
    detailClose: 'Fermer',
    detailZoneLabel: 'Zone',
    detailHighlightsLabel: 'Points forts',
    detailAskAssistant: "Consulter l'assistant",
  },
  pt: {
    selectLanguagePrompt: 'Select your language',
    brandTitle: 'Guia HORECA Chinata',
    changeLanguageLabel: 'Mudar idioma',
    shareLabel: 'Partilhar',
    shareCopied: 'Ligação copiada',
    favoritesLabel: 'Favoritos',
    heroTitle: 'Descubra\nMalpartida de Plasencia',
    heroSubtitle: 'O seu guia completo de gastronomia,\nalojamento e experiências',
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
    queHacerTurismoActivoTitle: 'Turismo ativo',
    queHacerHipicaTitle: 'Passeios a cavalo',
    filterAll: 'Todos',
    comerFilters: {
      all: 'Todos',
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
    comerFiltersClear: 'Limpar filtros',
    dormirFiltersClear: 'Limpar filtros',
    badgeLabels: {
      parking: 'Estacionamento',
      wifi: 'WiFi',
      pool: 'Piscina',
    },
    pendingVerificationBadge: 'Dados pendentes de verificação',
    actionDirections: 'Como chegar',
    actionViewRoute: 'Ver rota',
    actionWikiloc: 'Ver no Wikiloc',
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
    recommenderResultsTitle: '🌟 Recomendamos:',
    recommenderClickHint: '🔍 Clique para abrir no guia',
    recommenderNoResults: 'Nenhuma atividade correspondeu exatamente. Experimente outros critérios.',
    recommenderActivities: {
      naturaleza: '🌳 Natureza e caminhadas',
      aves: '🦅 Observação de aves',
      cultura: '🏛️ Cultura e património',
      hipica: '🐎 Hipismo / Passeios a cavalo',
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
    aiButton: 'Pergunte ao guia',
    aiModalTitle: 'O que procura em Malpartida?',
    aiInputPlaceholder: 'O que procura? ex. «restaurante para jantar», «alojamento com piscina»',
    aiSubmit: 'Pesquisar',
    aiResultsTitle: '🌟 Resultados:',
    aiNoResults: 'Nada encontrado para essa pesquisa. Experimente outras palavras.',
    aiLoading: 'A pesquisar…',
    aiShortLabel: 'Consulta\ninteligente',
    aiSuggestionsLabel: 'Continuar a explorar:',
    lineaVerdeShortLabel: 'Notícias',
    lineaVerdeTitle: '🌿 Línea Verde',
    lineaVerdeSubtitle: 'Notícias e comunicações do município de Malpartida de Plasencia',
    lineaVerdeMenuLabel: '🌿 Notícias do município',
    lineaVerdeLoading: 'A carregar notícias…',
    lineaVerdeError: 'Não foi possível carregar as notícias.',
    lineaVerdeDevHint: 'Em desenvolvimento local execute «netlify dev» para que a função responda.',
    lineaVerdeRefresh: 'Atualizar',
    lineaVerdeReadMore: 'Ler notícia',
    lineaVerdeOpenOriginal: 'Ver na Línea Verde',
    lineaVerdeNoImage: 'Sem imagem',
    lineaVerdeLoadMore: 'Carregar mais notícias',
    lineaVerdeLoadMoreError: 'Não foi possível carregar mais notícias. Tente novamente.',
    lineaVerdeDownloadImage: 'Transferir imagem',
    detailClose: 'Fechar',
    detailZoneLabel: 'Zona',
    detailHighlightsLabel: 'Destaques',
    detailAskAssistant: 'Consultar assistente',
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
