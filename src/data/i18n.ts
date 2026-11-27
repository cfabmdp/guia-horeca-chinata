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
  readonly welcomeTitle: string;
  readonly welcomeSubtitle: string;
  readonly selectLanguagePrompt: string;
  readonly welcomeProvisionalNote: string;
  readonly brandTitle: string;
  readonly brandSubtitle: string;
  readonly provisionalBanner: string;
  readonly skipToContent: string;
  readonly languageSelectorLabel: string;
  readonly changeLanguageLabel: string;
  readonly shareLabel: string;
  readonly shareCopied: string;
  readonly navAllBlocks: string;
  readonly navFavorites: string;
  readonly navRecommender: string;
  readonly heroEyebrow: string;
  readonly heroTitle: string;
  readonly heroDescription: string;
  readonly backButton: string;
  readonly readAloud: string;
  readonly stopReading: string;
  readonly filterSectionTitle: string;
  readonly filterAllCategories: string;
  readonly actionDirections: string;
  readonly actionCall: string;
  readonly actionWeb: string;
  readonly provisionalActionFeedback: string;
  readonly provisionalBadge: string;
  readonly viewDetails: string;
  readonly closeModal: string;
  readonly addFavorite: string;
  readonly removeFavorite: string;
  readonly zoneLabel: string;
  readonly scheduleLabel: string;
  readonly durationLabel: string;
  readonly durationValues: Record<'corta' | 'media' | 'completa', string>;
  readonly weatherSuitabilityLabel: string;
  readonly weatherSuitabilityValues: Record<'cualquiera' | 'exterior' | 'interior', string>;
  readonly weatherTitle: string;
  readonly weatherLocation: string;
  readonly weatherTomorrowShort: string;
  readonly weatherLoading: string;
  readonly weatherError: string;
  readonly weatherRetry: string;
  readonly weatherWindLabel: string;
  readonly weatherConditions: Record<WeatherConditionKey, string>;
  readonly favoritesTitle: string;
  readonly favoritesSubtitle: string;
  readonly favoritesEmptyTitle: string;
  readonly favoritesEmptyBody: string;
  readonly recommenderTitle: string;
  readonly recommenderSubtitle: string;
  readonly recommenderBlockLabel: string;
  readonly recommenderAllBlocksOption: string;
  readonly recommenderDurationLabel: string;
  readonly recommenderAnyDurationOption: string;
  readonly recommenderWeatherLabel: string;
  readonly recommenderAnyWeatherOption: string;
  readonly recommenderReset: string;
  readonly recommenderExactTitle: string;
  readonly recommenderFallbackNote: string;
  readonly recommenderEmpty: string;
  readonly footerNote: string;
  readonly footerProvisionalDisclaimer: string;
}

export const UI_COPY: Record<LanguageCode, UiDictionary> = {
  es: {
    welcomeTitle: 'GUÍA HORECA CHINATA',
    welcomeSubtitle: 'MALPARTIDA DE PLASENCIA',
    selectLanguagePrompt: 'Select your language',
    welcomeProvisionalNote: 'Prototipo inicial · Datos e imágenes provisionales',
    brandTitle: 'Guía HORECA Chinata',
    brandSubtitle: 'Malpartida de Plasencia',
    provisionalBanner:
      'Prototipo inicial: los datos, fichas e imágenes mostrados son provisionales hasta validación posterior.',
    skipToContent: 'Saltar al contenido principal',
    languageSelectorLabel: 'Seleccionar idioma',
    changeLanguageLabel: 'Cambiar idioma',
    shareLabel: 'Compartir guía',
    shareCopied: 'Enlace copiado',
    navAllBlocks: 'Todos los bloques',
    navFavorites: 'Favoritos',
    navRecommender: 'Recomendador',
    heroEyebrow: 'Guía local interactiva',
    heroTitle: 'Descubre Malpartida de Plasencia',
    heroDescription:
      'Explora los cuatro bloques de la localidad, consulta el clima, guarda tus favoritos y obtén recomendaciones rápidas.',
    backButton: '← Volver',
    readAloud: 'Leer',
    stopReading: 'Parar',
    filterSectionTitle: 'EXPLORAR CATEGORÍAS',
    filterAllCategories: 'Todas',
    actionDirections: 'Cómo llegar',
    actionCall: 'Llamar',
    actionWeb: 'Web',
    provisionalActionFeedback: 'Acción provisional de demostración (datos reales en fase 02).',
    provisionalBadge: 'Provisional',
    viewDetails: 'Ver ficha',
    closeModal: 'Cerrar',
    addFavorite: 'Guardar en favoritos',
    removeFavorite: 'Quitar de favoritos',
    zoneLabel: 'Zona',
    scheduleLabel: 'Referencia horaria',
    durationLabel: 'Duración estimada',
    durationValues: {
      corta: 'Menos de 2 h',
      media: '2 a 4 h',
      completa: 'Media jornada / noche',
    },
    weatherSuitabilityLabel: 'Entorno',
    weatherSuitabilityValues: {
      cualquiera: 'Exterior o interior',
      exterior: 'Exterior',
      interior: 'Interior',
    },
    weatherTitle: 'Clima en Malpartida',
    weatherLocation: 'Malpartida de Plasencia',
    weatherTomorrowShort: 'Mañ.',
    weatherLoading: '…',
    weatherError: 'Clima n/d',
    weatherRetry: 'Reintentar',
    weatherWindLabel: 'Viento',
    weatherConditions: {
      clear: 'Despejado',
      'partly-cloudy': 'Parcialmente nuboso',
      fog: 'Niebla',
      rain: 'Lluvia',
      storm: 'Tormenta',
      unknown: 'Variable',
    },
    favoritesTitle: 'Tus favoritos guardados',
    favoritesSubtitle: 'Se conservan en este navegador mediante localStorage.',
    favoritesEmptyTitle: 'Aún no tienes favoritos guardados',
    favoritesEmptyBody:
      'Pulsa el corazón en cualquier tarjeta de los 4 bloques para tenerla a mano aquí.',
    recommenderTitle: 'Recomendador rápido',
    recommenderSubtitle: 'Elige hasta tres criterios sencillos para obtener ideas de visita.',
    recommenderBlockLabel: 'Bloque',
    recommenderAllBlocksOption: 'Cualquier bloque',
    recommenderDurationLabel: 'Tiempo disponible',
    recommenderAnyDurationOption: 'Cualquier duración',
    recommenderWeatherLabel: 'Preferencia de entorno',
    recommenderAnyWeatherOption: 'Indiferente',
    recommenderReset: 'Limpiar filtros',
    recommenderExactTitle: 'Sugerencias para tu plan',
    recommenderFallbackNote:
      'No hay coincidencia exacta con todos los filtros; mostramos las opciones más cercanas.',
    recommenderEmpty: 'No hay sugerencias disponibles para esta combinación.',
    footerNote: 'Guía HORECA Chinata · Base MVP estática lista para Netlify',
    footerProvisionalDisclaimer:
      'Datos, logos e imágenes provisionales del prototipo inicial (pendientes de validación en specs/02-datos-horeca.md).',
  },
  en: {
    welcomeTitle: 'HORECA CHINATA GUIDE',
    welcomeSubtitle: 'MALPARTIDA DE PLASENCIA',
    selectLanguagePrompt: 'Select your language',
    welcomeProvisionalNote: 'Initial prototype · Provisional data and images',
    brandTitle: 'Guía HORECA Chinata',
    brandSubtitle: 'Malpartida de Plasencia',
    provisionalBanner:
      'Initial prototype: displayed listings, details, and images are provisional pending later validation.',
    skipToContent: 'Skip to main content',
    languageSelectorLabel: 'Select language',
    changeLanguageLabel: 'Change language',
    shareLabel: 'Share guide',
    shareCopied: 'Link copied',
    navAllBlocks: 'All sections',
    navFavorites: 'Favorites',
    navRecommender: 'Recommender',
    heroEyebrow: 'Interactive local guide',
    heroTitle: 'Discover Malpartida de Plasencia',
    heroDescription:
      'Browse the four local sections, check live weather, save favorites on your device, and get quick visit ideas.',
    backButton: '← Back',
    readAloud: 'Read',
    stopReading: 'Stop',
    filterSectionTitle: 'BROWSE CATEGORIES',
    filterAllCategories: 'All',
    actionDirections: 'Directions',
    actionCall: 'Call',
    actionWeb: 'Web',
    provisionalActionFeedback: 'Provisional demo action (verified data in phase 02).',
    provisionalBadge: 'Provisional',
    viewDetails: 'View details',
    closeModal: 'Close',
    addFavorite: 'Save to favorites',
    removeFavorite: 'Remove from favorites',
    zoneLabel: 'Area',
    scheduleLabel: 'Schedule note',
    durationLabel: 'Estimated duration',
    durationValues: {
      corta: 'Under 2 hours',
      media: '2 to 4 hours',
      completa: 'Half day / overnight',
    },
    weatherSuitabilityLabel: 'Setting',
    weatherSuitabilityValues: {
      cualquiera: 'Indoor or outdoor',
      exterior: 'Outdoor',
      interior: 'Indoor',
    },
    weatherTitle: 'Weather in Malpartida',
    weatherLocation: 'Malpartida de Plasencia',
    weatherTomorrowShort: 'Tom.',
    weatherLoading: '…',
    weatherError: 'Weather n/a',
    weatherRetry: 'Retry',
    weatherWindLabel: 'Wind',
    weatherConditions: {
      clear: 'Clear sky',
      'partly-cloudy': 'Partly cloudy',
      fog: 'Fog',
      rain: 'Rain',
      storm: 'Thunderstorm',
      unknown: 'Variable',
    },
    favoritesTitle: 'Saved favorites',
    favoritesSubtitle: 'Stored locally in this browser via localStorage.',
    favoritesEmptyTitle: 'No favorites saved yet',
    favoritesEmptyBody:
      'Tap the heart icon on any card across the 4 sections to keep it handy here.',
    recommenderTitle: 'Quick recommender',
    recommenderSubtitle: 'Pick up to three simple preferences to get tailored visit ideas.',
    recommenderBlockLabel: 'Section',
    recommenderAllBlocksOption: 'Any section',
    recommenderDurationLabel: 'Available time',
    recommenderAnyDurationOption: 'Any duration',
    recommenderWeatherLabel: 'Setting preference',
    recommenderAnyWeatherOption: 'Any setting',
    recommenderReset: 'Reset filters',
    recommenderExactTitle: 'Suggestions for your plan',
    recommenderFallbackNote:
      'No exact match for all filters; showing the closest available options.',
    recommenderEmpty: 'No suggestions available for this combination.',
    footerNote: 'HORECA Chinata Guide · Static MVP ready for Netlify',
    footerProvisionalDisclaimer:
      'Provisional prototype data, logos, and images (pending verified data in specs/02-datos-horeca.md).',
  },
  fr: {
    welcomeTitle: 'GUIDE HORECA CHINATA',
    welcomeSubtitle: 'MALPARTIDA DE PLASENCIA',
    selectLanguagePrompt: 'Select your language',
    welcomeProvisionalNote: 'Prototype initial · Données et images provisoires',
    brandTitle: 'Guía HORECA Chinata',
    brandSubtitle: 'Malpartida de Plasencia',
    provisionalBanner:
      'Prototype initial : les données, fiches et images affichées sont provisoires jusqu’à validation ultérieure.',
    skipToContent: 'Aller au contenu principal',
    languageSelectorLabel: 'Choisir la langue',
    changeLanguageLabel: 'Changer de langue',
    shareLabel: 'Partager le guide',
    shareCopied: 'Lien copié',
    navAllBlocks: 'Tous les blocs',
    navFavorites: 'Favoris',
    navRecommender: 'Recommandation',
    heroEyebrow: 'Guide local interactif',
    heroTitle: 'Découvrez Malpartida de Plasencia',
    heroDescription:
      'Parcourez les quatre blocs de la commune, consultez la météo, enregistrez vos favoris et obtenez des suggestions.',
    backButton: '← Retour',
    readAloud: 'Lire',
    stopReading: 'Arrêter',
    filterSectionTitle: 'EXPLORER LES CATÉGORIES',
    filterAllCategories: 'Toutes',
    actionDirections: 'Itinéraire',
    actionCall: 'Appeler',
    actionWeb: 'Web',
    provisionalActionFeedback: 'Action de démonstration provisoire (données vérifiées en phase 02).',
    provisionalBadge: 'Provisoire',
    viewDetails: 'Voir la fiche',
    closeModal: 'Fermer',
    addFavorite: 'Ajouter aux favoris',
    removeFavorite: 'Retirer des favoris',
    zoneLabel: 'Zone',
    scheduleLabel: 'Horaires indicatifs',
    durationLabel: 'Durée estimée',
    durationValues: {
      corta: 'Moins de 2 h',
      media: '2 à 4 h',
      completa: 'Demi-journée / nuit',
    },
    weatherSuitabilityLabel: 'Cadre',
    weatherSuitabilityValues: {
      cualquiera: 'Extérieur ou intérieur',
      exterior: 'Extérieur',
      interior: 'Intérieur',
    },
    weatherTitle: 'Météo à Malpartida',
    weatherLocation: 'Malpartida de Plasencia',
    weatherTomorrowShort: 'Dem.',
    weatherLoading: '…',
    weatherError: 'Météo n/d',
    weatherRetry: 'Réessayer',
    weatherWindLabel: 'Vent',
    weatherConditions: {
      clear: 'Ciel dégagé',
      'partly-cloudy': 'Partiellement nuageux',
      fog: 'Brouillard',
      rain: 'Pluie',
      storm: 'Orage',
      unknown: 'Variable',
    },
    favoritesTitle: 'Vos favoris enregistrés',
    favoritesSubtitle: 'Conservés localement dans ce navigateur via localStorage.',
    favoritesEmptyTitle: 'Aucun favori enregistré',
    favoritesEmptyBody:
      'Cliquez sur le cœur de n’importe quelle fiche des 4 blocs pour la retrouver ici.',
    recommenderTitle: 'Recommandation rapide',
    recommenderSubtitle: 'Choisissez jusqu’à trois critères simples pour obtenir des idées.',
    recommenderBlockLabel: 'Bloc',
    recommenderAllBlocksOption: 'Tous les blocs',
    recommenderDurationLabel: 'Temps disponible',
    recommenderAnyDurationOption: 'Toute durée',
    recommenderWeatherLabel: 'Cadre souhaité',
    recommenderAnyWeatherOption: 'Indifférent',
    recommenderReset: 'Réinitialiser',
    recommenderExactTitle: 'Suggestions pour votre visite',
    recommenderFallbackNote:
      'Aucune correspondance exacte ; voici les options les plus proches.',
    recommenderEmpty: 'Aucune suggestion disponible pour cette combinaison.',
    footerNote: 'Guide HORECA Chinata · Base MVP statique prête pour Netlify',
    footerProvisionalDisclaimer:
      'Données, logos et images provisoires du prototype initial (validation prévue dans specs/02-datos-horeca.md).',
  },
  pt: {
    welcomeTitle: 'GUIA HORECA CHINATA',
    welcomeSubtitle: 'MALPARTIDA DE PLASENCIA',
    selectLanguagePrompt: 'Select your language',
    welcomeProvisionalNote: 'Protótipo inicial · Dados e imagens provisórios',
    brandTitle: 'Guía HORECA Chinata',
    brandSubtitle: 'Malpartida de Plasencia',
    provisionalBanner:
      'Protótipo inicial: os dados, fichas e imagens apresentados são provisórios até validação posterior.',
    skipToContent: 'Ir para o conteúdo principal',
    languageSelectorLabel: 'Selecionar idioma',
    changeLanguageLabel: 'Mudar idioma',
    shareLabel: 'Partilhar guia',
    shareCopied: 'Ligação copiada',
    navAllBlocks: 'Todos os blocos',
    navFavorites: 'Favoritos',
    navRecommender: 'Recomendador',
    heroEyebrow: 'Guia local interativo',
    heroTitle: 'Descubra Malpartida de Plasencia',
    heroDescription:
      'Explore os quatro blocos da localidade, consulte o tempo, guarde favoritos e obtenha sugestões rápidas.',
    backButton: '← Voltar',
    readAloud: 'Ler',
    stopReading: 'Parar',
    filterSectionTitle: 'EXPLORAR CATEGORIAS',
    filterAllCategories: 'Todas',
    actionDirections: 'Como chegar',
    actionCall: 'Ligar',
    actionWeb: 'Web',
    provisionalActionFeedback: 'Ação provisória de demonstração (dados reais na fase 02).',
    provisionalBadge: 'Provisório',
    viewDetails: 'Ver ficha',
    closeModal: 'Fechar',
    addFavorite: 'Guardar nos favoritos',
    removeFavorite: 'Remover dos favoritos',
    zoneLabel: 'Zona',
    scheduleLabel: 'Referência horária',
    durationLabel: 'Duração estimada',
    durationValues: {
      corta: 'Menos de 2 h',
      media: '2 a 4 h',
      completa: 'Meio dia / noite',
    },
    weatherSuitabilityLabel: 'Ambiente',
    weatherSuitabilityValues: {
      cualquiera: 'Exterior ou interior',
      exterior: 'Exterior',
      interior: 'Interior',
    },
    weatherTitle: 'Tempo em Malpartida',
    weatherLocation: 'Malpartida de Plasencia',
    weatherTomorrowShort: 'Amanhã',
    weatherLoading: '…',
    weatherError: 'Tempo n/d',
    weatherRetry: 'Tentar novamente',
    weatherWindLabel: 'Vento',
    weatherConditions: {
      clear: 'Céu limpo',
      'partly-cloudy': 'Parcialmente nublado',
      fog: 'Nevoeiro',
      rain: 'Chuva',
      storm: 'Trovoada',
      unknown: 'Variável',
    },
    favoritesTitle: 'Os seus favoritos guardados',
    favoritesSubtitle: 'Guardados localmente neste navegador através de localStorage.',
    favoritesEmptyTitle: 'Ainda não tem favoritos guardados',
    favoritesEmptyBody:
      'Clique no coração em qualquer ficha dos 4 blocos para a ter sempre à mão.',
    recommenderTitle: 'Recomendador rápido',
    recommenderSubtitle: 'Escolha até três critérios simples para receber sugestões.',
    recommenderBlockLabel: 'Bloco',
    recommenderAllBlocksOption: 'Qualquer bloco',
    recommenderDurationLabel: 'Tempo disponível',
    recommenderAnyDurationOption: 'Qualquer duração',
    recommenderWeatherLabel: 'Preferência de ambiente',
    recommenderAnyWeatherOption: 'Indiferente',
    recommenderReset: 'Limpar filtros',
    recommenderExactTitle: 'Sugestões para o seu plano',
    recommenderFallbackNote:
      'Sem correspondência exata para todos os filtros; mostramos as opções mais próximas.',
    recommenderEmpty: 'Não existem sugestões disponíveis para esta combinação.',
    footerNote: 'Guia HORECA Chinata · Base MVP estática pronta para Netlify',
    footerProvisionalDisclaimer:
      'Dados, logótipos e imagens provisórios do protótipo inicial (pendentes de validação em specs/02-datos-horeca.md).',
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
