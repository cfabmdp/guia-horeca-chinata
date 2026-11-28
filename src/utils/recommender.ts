import type {
  LanguageCode,
  LocalizedText,
  RecommenderActivityType,
  RecommenderEffortOption,
  RecommenderTimeOption,
} from '../types/horeca.ts';

export interface RecommenderCriteria {
  readonly tipoActividad: RecommenderActivityType;
  readonly tiempoDisponible: RecommenderTimeOption;
  readonly esfuerzoFisico: RecommenderEffortOption;
}

export interface RecommendationResult {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly targetActivityId: string;
  readonly targetSubKey?: string;
}

interface CatalogEntry extends RecommendationResult {
  readonly activityTypes: readonly RecommenderActivityType[];
  readonly times: readonly RecommenderTimeOption[];
  readonly efforts: readonly RecommenderEffortOption[];
}

export const DEFAULT_RECOMMENDER_CRITERIA: RecommenderCriteria = {
  tipoActividad: 'naturaleza',
  tiempoDisponible: 'corto',
  esfuerzoFisico: 'bajo',
};

const RECOMMENDATION_CATALOG: readonly CatalogEntry[] = [
  {
    id: 'rec-visitantes',
    activityTypes: ['naturaleza', 'cultura', 'aves'],
    times: ['corto', 'medio'],
    efforts: ['bajo'],
    targetActivityId: 'act-centro-visitantes',
    targetSubKey: 'act-centro-visitantes-sub1',
    title: {
      es: '🏞️ Centro de Visitantes Norte de Monfragüe',
      en: '🏞️ Monfragüe North Visitor Centre',
      fr: "🏞️ Centre d'accueil Nord de Monfragüe",
      pt: '🏞️ Centro de Visitantes Norte de Monfragüe',
    },
    description: {
      es: 'Exposiciones, audiovisuales y orientación ideal para empezar con poco esfuerzo.',
      en: 'Exhibitions, audiovisuals and orientation ideal for an easy start.',
      fr: 'Expositions, audiovisuels et orientation idéale pour commencer sans effort.',
      pt: 'Exposições, audiovisuais e orientação ideal para começar com pouco esforço.',
    },
  },
  {
    id: 'rec-turismo-activo',
    activityTypes: ['naturaleza', 'aves', 'bici', 'agua'],
    times: ['medio', 'largo'],
    efforts: ['bajo', 'medio'],
    targetActivityId: 'act-turismo-activo',
    title: {
      es: '🧭 Empresas de Turismo Activo',
      en: '🧭 Active Tourism Operators',
      fr: '🧭 Opérateurs de Tourisme Actif',
      pt: '🧭 Empresas de Turismo Ativo',
    },
    description: {
      es: 'Rutas guiadas y experiencias en Monfragüe con Rutas por Monfragüe, Monfragüe Treasures o Naturlingua.',
      en: 'Guided trails and experiences in Monfragüe with Rutas por Monfragüe, Monfragüe Treasures or Naturlingua.',
      fr: 'Visites guidées à Monfragüe avec Rutas por Monfragüe, Monfragüe Treasures ou Naturlingua.',
      pt: 'Rotas guiadas em Monfragüe com Rutas por Monfragüe, Monfragüe Treasures ou Naturlingua.',
    },
  },
  {
    id: 'rec-hipica',
    activityTypes: ['hipica', 'naturaleza'],
    times: ['corto', 'medio'],
    efforts: ['bajo', 'medio'],
    targetActivityId: 'act-hipica',
    title: {
      es: '🐎 Rutas a caballo y centros hípicos',
      en: '🐎 Horse riding & equestrian centers',
      fr: '🐎 Équitation et centres équestres',
      pt: '🐎 Passeios a cavalo e centros hípicos',
    },
    description: {
      es: 'Paseos a caballo y clases en Centro Hípico La Luz o Equitación San Cristóbal.',
      en: 'Horse riding trails and lessons at Centro Hípico La Luz or Equitación San Cristóbal.',
      fr: 'Balades à cheval et cours au Centro Hípico La Luz ou Equitación San Cristóbal.',
      pt: 'Passeios a cavalo e aulas no Centro Hípico La Luz ou Equitación San Cristóbal.',
    },
  },
  {
    id: 'rec-patrimonio',
    activityTypes: ['cultura'],
    times: ['corto', 'medio'],
    efforts: ['bajo'],
    targetActivityId: 'act-patrimonio',
    targetSubKey: 'act-patrimonio-sub1',
    title: {
      es: '🏛️ Patrimonio Cultural y Monumentos',
      en: '🏛️ Cultural Heritage & Monuments',
      fr: '🏛️ Patrimoine culturel et monuments',
      pt: '🏛️ Património Cultural e Monumentos',
    },
    description: {
      es: 'Iglesia de San Juan Bautista (BIC), Cerro de los Castillejos y ermitas de San Blas, San Gregorio y la Virgen de la Luz.',
      en: 'Church of San Juan Bautista (BIC), Cerro de los Castillejos and hermitages of San Blas, San Gregorio and Virgen de la Luz.',
      fr: 'Église San Juan Bautista (BIC), Cerro de los Castillejos et ermitages de San Blas, San Gregorio et Virgen de la Luz.',
      pt: 'Igreja de São João Batista (BIC), Cerro de los Castillejos e ermidas de São Brás, São Gregório e Virgem da Luz.',
    },
  },
  {
    id: 'rec-senderismo-suave',
    activityTypes: ['naturaleza', 'bici', 'agua'],
    times: ['corto', 'medio'],
    efforts: ['bajo', 'medio'],
    targetActivityId: 'act-senderismo',
    title: {
      es: '🌲 Senderismo: Mirador de Valdeherreros y Horco del Espino',
      en: '🌲 Hiking: Valdeherreros Viewpoint & Horco del Espino',
      fr: '🌲 Randonnée : Mirador de Valdeherreros et Horco del Espino',
      pt: '🌲 Caminhada: Miradouro de Valdeherreros e Horco del Espino',
    },
    description: {
      es: 'Rutas de 3,2 a 4,2 km (49–53 min) por dehesas y el entorno del embalse.',
      en: '3.2 to 4.2 km trails (49–53 min) through dehesas and the reservoir area.',
      fr: 'Parcours de 3,2 à 4,2 km (49–53 min) à travers la dehesa et le réservoir.',
      pt: 'Percursos de 3,2 a 4,2 km (49–53 min) por dehesas e junto à albufeira.',
    },
  },
  {
    id: 'rec-senderismo-largo',
    activityTypes: ['naturaleza', 'bici'],
    times: ['medio', 'largo'],
    efforts: ['medio', 'alto'],
    targetActivityId: 'act-senderismo',
    title: {
      es: '⛰️ Senderismo largo: Cañada Real de San Polo y Tumba de la Princesa',
      en: '⛰️ Longer trails: Cañada Real de San Polo & Tomb of the Princess',
      fr: '⛰️ Randonnée longue : Cañada Real de San Polo et Tombe de la Princesse',
      pt: '⛰️ Percursos longos: Cañada Real de San Polo e Tumba da Princesa',
    },
    description: {
      es: 'Recorridos de 4,7 a 5,3 km (70–74 min) ideales si buscas mayor distancia.',
      en: '4.7 to 5.3 km routes (70–74 min) ideal for longer outdoor walks.',
      fr: 'Itinéraires de 4,7 à 5,3 km (70–74 min) pour une sortie plus longue.',
      pt: 'Percursos de 4,7 a 5,3 km (70–74 min) ideais para maior distância.',
    },
  },
  {
    id: 'rec-aves',
    activityTypes: ['aves'],
    times: ['corto', 'medio', 'largo'],
    efforts: ['bajo', 'medio'],
    targetActivityId: 'act-aves',
    title: {
      es: '🦅 Avistamiento de Aves en Monfragüe',
      en: '🦅 Birdwatching in Monfragüe',
      fr: '🦅 Observation des oiseaux à Monfragüe',
      pt: '🦅 Observação de Aves em Monfragüe',
    },
    description: {
      es: 'Salto del Gitano, Castillo de Monfragüe, Portilla del Tiétar y Ermita de San Gregorio.',
      en: 'Salto del Gitano, Monfragüe Castle, Portilla del Tiétar and San Gregorio.',
      fr: 'Salto del Gitano, Château de Monfragüe, Portilla del Tiétar et San Gregorio.',
      pt: 'Salto del Gitano, Castelo de Monfragüe, Portilla del Tiétar e São Gregório.',
    },
  },
];

export function recommendActivities(criteria: RecommenderCriteria): readonly RecommendationResult[] {
  return RECOMMENDATION_CATALOG.filter((entry) =>
    entry.activityTypes.includes(criteria.tipoActividad)
  )
    .map((entry) => {
      let score = 2; // base: type already matched by filter
      if (entry.activityTypes[0] === criteria.tipoActividad) score += 1; // bonus if primary type
      if (entry.times.includes(criteria.tiempoDisponible)) score += 2;
      if (entry.efforts.includes(criteria.esfuerzoFisico)) score += 2;
      return { entry, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ entry }) => ({
      id: entry.id,
      title: entry.title,
      description: entry.description,
      targetActivityId: entry.targetActivityId,
      targetSubKey: entry.targetSubKey,
    }));
}

export function getSpeechLangCode(language: LanguageCode): string {
  switch (language) {
    case 'es':
      return 'es-ES';
    case 'en':
      return 'en-GB';
    case 'fr':
      return 'fr-FR';
    case 'pt':
      return 'pt-PT';
  }
}
