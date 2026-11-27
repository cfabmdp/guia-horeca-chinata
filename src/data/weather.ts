import type { WeatherConditionKey, WeatherData } from '../types/horeca.ts';

const MALPARTIDA_LAT = 39.9808;
const MALPARTIDA_LON = -6.0436;

export const OPEN_METEO_ENDPOINT =
  `https://api.open-meteo.com/v1/forecast?latitude=${MALPARTIDA_LAT}&longitude=${MALPARTIDA_LON}` +
  '&current=temperature_2m,wind_speed_10m,weather_code,is_day&daily=temperature_2m_max&forecast_days=2&timezone=Europe%2FMadrid';

export function mapWeatherCodeToCondition(code: number): WeatherConditionKey {
  if (code === 0) return 'clear';
  if (code >= 1 && code <= 3) return 'partly-cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95 && code <= 99) return 'storm';
  return 'unknown';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseOpenMeteoResponse(payload: unknown): WeatherData {
  if (!isRecord(payload) || !isRecord(payload.current)) {
    throw new Error('Invalid weather response shape');
  }

  const { temperature_2m, wind_speed_10m, weather_code, is_day, time } = payload.current;

  if (
    typeof temperature_2m !== 'number' ||
    !Number.isFinite(temperature_2m) ||
    typeof wind_speed_10m !== 'number' ||
    !Number.isFinite(wind_speed_10m) ||
    typeof weather_code !== 'number' ||
    !Number.isFinite(weather_code)
  ) {
    throw new Error('Invalid weather metrics');
  }

  let tomorrowMaxC: number | null = null;
  if (isRecord(payload.daily) && Array.isArray(payload.daily.temperature_2m_max)) {
    const tomorrowValue = payload.daily.temperature_2m_max[1];
    if (typeof tomorrowValue === 'number' && Number.isFinite(tomorrowValue)) {
      tomorrowMaxC = Math.round(tomorrowValue);
    }
  }

  return {
    temperatureC: Math.round(temperature_2m),
    tomorrowMaxC,
    windKmh: Math.round(wind_speed_10m),
    weatherCode: weather_code,
    condition: mapWeatherCodeToCondition(weather_code),
    isDay: is_day === 1,
    updatedAtIso: typeof time === 'string' ? time : new Date().toISOString(),
  };
}

export async function fetchLocalWeather(signal?: AbortSignal): Promise<WeatherData> {
  const response = await fetch(OPEN_METEO_ENDPOINT, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }
  const payload: unknown = await response.json();
  return parseOpenMeteoResponse(payload);
}
