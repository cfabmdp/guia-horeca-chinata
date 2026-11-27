export type LanguageCode = 'es' | 'en' | 'fr' | 'pt';

export type BlockId =
  | 'conoce-malpartida'
  | 'que-hacer'
  | 'donde-comer-y-beber'
  | 'donde-dormir';

export type DurationOption = 'corta' | 'media' | 'completa';

export type WeatherSuitability = 'cualquiera' | 'exterior' | 'interior';

export type LocalizedText = Record<LanguageCode, string>;

export type LocalizedTags = Record<LanguageCode, readonly string[]>;

export interface BlockDefinition {
  readonly id: BlockId;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly badge: LocalizedText;
}

export interface GuideItem {
  readonly id: string;
  readonly blockId: BlockId;
  /** Todos los elementos del prototipo inicial son provisionales hasta validar specs/02-datos-horeca.md. */
  readonly isProvisional: true;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly description: LocalizedText;
  readonly zone: LocalizedText;
  readonly scheduleNote: LocalizedText;
  readonly imagePath: string;
  readonly imageAlt: LocalizedText;
  readonly duration: DurationOption;
  readonly weatherSuitability: WeatherSuitability;
  readonly tags: LocalizedTags;
}

export type WeatherConditionKey =
  | 'clear'
  | 'partly-cloudy'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'unknown';

export interface WeatherData {
  readonly temperatureC: number;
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
