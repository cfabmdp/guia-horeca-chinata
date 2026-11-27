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
  readonly lat: number;
  readonly lng: number;
}

export const DEFAULT_RECOMMENDER_CRITERIA: RecommenderCriteria = {
  tipoActividad: 'naturaleza',
  tiempoDisponible: 'corto',
  esfuerzoFisico: 'bajo',
};

export function recommendActivities(criteria: RecommenderCriteria): readonly RecommendationResult[] {
  const results: RecommendationResult[] = [];

  if (criteria.tipoActividad === 'naturaleza') {
    results.push({
      id: 'rec-senderismo',
      title: {
        es: '🌲 Senderismo por dehesas y montes',
        en: '🌲 Hiking through dehesas and hills',
        fr: '🌲 Randonnée dans les dehesas et collines',
        pt: '🌲 Caminhadas por dehesas e montes',
      },
      description: {
        es: 'Rutas variadas desde Malpartida de Plasencia hacia San Cristóbal y la dehesa.',
        en: 'Varied trails from Malpartida de Plasencia toward San Cristóbal and the dehesa.',
        fr: 'Itinéraires variés au départ de Malpartida vers San Cristóbal et la dehesa.',
        pt: 'Percursos variados desde Malpartida de Plasencia até San Cristóbal e a dehesa.',
      },
      targetActivityId: 'act-senderismo',
      lat: 39.9923541,
      lng: -6.0106806,
    });

    if (criteria.tiempoDisponible === 'largo') {
      results.push({
        id: 'rec-visitantes',
        title: {
          es: '🏞️ Centro de Visitantes Norte',
          en: '🏞️ North Visitor Centre',
          fr: "🏞️ Centre d'accueil Nord",
          pt: '🏞️ Centro de Visitantes Norte',
        },
        description: {
          es: 'Centro de interpretación de Monfragüe y senderos cercanos.',
          en: 'Monfragüe interpretation centre and nearby trails.',
          fr: "Centre d'interprétation de Monfragüe et sentiers à proximité.",
          pt: 'Centro de interpretação de Monfragüe e trilhos próximos.',
        },
        targetActivityId: 'act-centro-visitantes',
        lat: 39.9443886,
        lng: -6.0809055,
      });
    }
  } else if (criteria.tipoActividad === 'aves') {
    results.push({
      id: 'rec-aves',
      title: {
        es: '🦅 Avistamiento de aves en Monfragüe',
        en: '🦅 Birdwatching in Monfragüe',
        fr: '🦅 Observation des oiseaux à Monfragüe',
        pt: '🦅 Observação de aves em Monfragüe',
      },
      description: {
        es: 'Zona ZEPA de Monfragüe: Salto del Gitano, buitres y águilas.',
        en: 'Monfragüe SPA area: Salto del Gitano, vultures and eagles.',
        fr: 'Zone ZPS de Monfragüe : Salto del Gitano, vautours et aigles.',
        pt: 'Zona ZPE de Monfragüe: Salto del Gitano, abutres e águias.',
      },
      targetActivityId: 'act-aves',
      lat: 39.828463,
      lng: -6.057824,
    });
  } else if (criteria.tipoActividad === 'cultura') {
    results.push({
      id: 'rec-cultura',
      title: {
        es: '🏛️ Patrimonio Cultural',
        en: '🏛️ Cultural Heritage',
        fr: '🏛️ Patrimoine culturel',
        pt: '🏛️ Património Cultural',
      },
      description: {
        es: 'Iglesia de San Juan Bautista, Museo de Albañilería y ermitas.',
        en: 'Church of San Juan Bautista, Masonry Museum and hermitages.',
        fr: 'Église San Juan Bautista, Musée de la Maçonnerie et ermitages.',
        pt: 'Igreja de São João Batista, Museu da Alvenaria e ermidas.',
      },
      targetActivityId: 'act-patrimonio',
      lat: 39.9122,
      lng: -6.0116,
    });
  } else if (criteria.tipoActividad === 'bici') {
    results.push({
      id: 'rec-bici',
      title: {
        es: '🚵 Rutas en bicicleta',
        en: '🚵 Cycling routes',
        fr: '🚵 Itinéraires à vélo',
        pt: '🚵 Rotas de bicicleta',
      },
      description: {
        es: 'Dehesas y caminos públicos como la Cañada Real de San Polo.',
        en: 'Dehesas and public tracks such as Cañada Real de San Polo.',
        fr: 'Dehesas et chemins publics comme la Cañada Real de San Polo.',
        pt: 'Dehesas e caminhos públicos como a Cañada Real de San Polo.',
      },
      targetActivityId: 'act-senderismo',
      lat: 39.9844091,
      lng: -6.0519014,
    });
  } else {
    results.push({
      id: 'rec-agua',
      title: {
        es: '🛶 Piragüismo y entorno de agua',
        en: '🛶 Canoeing & water surroundings',
        fr: '🛶 Canoë et environnement aquatique',
        pt: '🛶 Canoagem e ambiente aquático',
      },
      description: {
        es: 'Entorno del Embalse Horco del Espino y actividades en agua.',
        en: 'Horco del Espino reservoir area and water activities.',
        fr: 'Environs du réservoir Horco del Espino et activités nautiques.',
        pt: 'Envolvente da albufeira Horco del Espino e atividades aquáticas.',
      },
      targetActivityId: 'act-senderismo',
      lat: 40.0018412,
      lng: -6.0103631,
    });
  }

  return results;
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
