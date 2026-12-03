export type LanguageCode = 'es' | 'en' | 'fr' | 'pt';

export type BlockId =
  | 'conoce-malpartida'
  | 'que-hacer'
  | 'donde-comer-y-beber'
  | 'donde-dormir';

export type LocalizedText = Record<LanguageCode, string>;

export interface BlockDefinition {
  readonly id: BlockId;
  readonly colorHex: string;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
}

export interface SlideItem {
  readonly id: string;
  readonly imagePath: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
}

export interface PointOfInterest {
  readonly id: string;
  readonly icon: string;
  readonly name: LocalizedText;
  readonly lat?: number;
  readonly lng?: number;
  readonly address?: string;
  readonly mapsUrl?: string;
}

export interface ActivityLinkItem {
  readonly label: LocalizedText;
  readonly detail?: LocalizedText;
  readonly lat?: number;
  readonly lng?: number;
  readonly externalUrl?: string;
}

export interface VisualActivityCard {
  readonly id: string;
  readonly title: LocalizedText;
  readonly badge: LocalizedText;
  readonly description: LocalizedText;
  readonly imagePath: string;
  readonly lat?: number;
  readonly lng?: number;
  readonly externalUrl?: string;
  readonly phone?: string;
  readonly address?: string;
}

export interface ActivitySubSection {
  readonly title: LocalizedText;
  readonly summary?: LocalizedText;
  readonly bullets?: Record<LanguageCode, readonly string[]>;
  readonly links?: readonly ActivityLinkItem[];
  readonly cards?: readonly VisualActivityCard[];
}

export interface ActivityBlock {
  readonly id: string;
  readonly categoryKey: 'rutas-naturaleza' | 'patrimonio-cultura';
  readonly imagePath: string;
  readonly title: LocalizedText;
  readonly sub1: ActivitySubSection;
  readonly sub2?: ActivitySubSection;
  readonly directCards?: readonly VisualActivityCard[];
}

export type EntityBadgeTone =
  | 'restaurante'
  | 'bar'
  | 'pub'
  | 'alojamiento'
  | 'turismo-activo'
  | 'centro-hipico';

export interface EntityServices {
  readonly parking?: boolean;
  readonly wifi?: boolean;
  readonly pool?: boolean;
}

export interface EntityCardItem {
  readonly id: string;
  readonly blockId: 'que-hacer' | 'donde-comer-y-beber' | 'donde-dormir';
  readonly name: string;
  readonly categoryKey: string;
  readonly categoryLabel: LocalizedText;
  readonly badgeTone: EntityBadgeTone;
  readonly description: LocalizedText;
  readonly imagePath: string;
  readonly services?: EntityServices;
  readonly lat?: number;
  readonly lng?: number;
  readonly phone?: string;
  readonly webUrl?: string;
  /** True cuando el contacto/coordenadas/servicios están pendientes de validar en specs/02-datos-horeca.md. */
  readonly address?: string;
  readonly mapsSearchName?: string;
  readonly isPendingVerification: boolean;
  /** Zona o entorno geográfico del establecimiento (derivada de datos existentes). */
  readonly zone?: LocalizedText;
  /** Aspectos destacados en una línea (derivados de la descripción existente). */
  readonly highlights?: LocalizedText;
}

export interface AiAssistantItem {
  readonly id: string;
  readonly reason: string;
}

export interface AiAssistantResult {
  readonly items: readonly AiAssistantItem[];
  readonly summary: string;
  readonly suggestions: readonly string[];
}

export interface ConversationTurn {
  readonly query: string;
  readonly result: AiAssistantResult;
}

export type AiNavTarget =
  | { readonly kind: 'block'; readonly blockId: BlockId }
  | { readonly kind: 'activity'; readonly activityId: string; readonly subKey?: string };

export type RecommenderActivityType = 'naturaleza' | 'aves' | 'cultura' | 'hipica' | 'bici' | 'agua';
export type RecommenderTimeOption = 'corto' | 'medio' | 'largo';
export type RecommenderEffortOption = 'bajo' | 'medio' | 'alto';

export type WeatherConditionKey =
  | 'clear'
  | 'partly-cloudy'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'unknown';

export interface WeatherData {
  readonly temperatureC: number;
  readonly tomorrowMaxC: number | null;
  readonly windKmh: number;
  readonly weatherCode: number;
  readonly condition: WeatherConditionKey;
  readonly isDay: boolean;
  readonly updatedAtIso: string;
}

export type WeatherState =
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: WeatherData }
  | { readonly status: 'error' };
