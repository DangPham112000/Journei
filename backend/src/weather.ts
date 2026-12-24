import { logger } from './utils/logger';

/** Forecast of one day at one spot, with what matters for choosing clothes. */
export interface DayForecast {
  condition: string;
  minC: number;
  maxC: number;
  /** With wind and humidity taken into account. */
  feelsLikeMinC: number | null;
  feelsLikeMaxC: number | null;
  precipitationChancePercent: number | null;
  snowfallCm: number | null;
  maxWindKmh: number | null;
  maxUvIndex: number | null;
}

export type Forecast = Record<string, DayForecast>;

const FORECAST_DAYS = 16;
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 8000;

/** WMO weather codes, by the highest code of each group. */
const CONDITIONS: [upTo: number, label: string][] = [
  [0, 'Clear'],
  [2, 'Partly cloudy'],
  [3, 'Cloudy'],
  [48, 'Fog'],
  [57, 'Drizzle'],
  [67, 'Rain'],
  [77, 'Snow'],
  [82, 'Showers'],
  [86, 'Snow showers'],
  [99, 'Thunderstorm'],
];

const cache = new Map<string, { at: number; forecast: Promise<Forecast> }>();

async function fetchForecast(lat: string, lng: string): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: [
      'weather_code',
      'temperature_2m_min',
      'temperature_2m_max',
      'apparent_temperature_min',
      'apparent_temperature_max',
      'precipitation_probability_max',
      'snowfall_sum',
      'wind_speed_10m_max',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: String(FORECAST_DAYS),
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  const { daily } = (await response.json()) as {
    daily: { time: string[] } & Record<string, (number | null)[]>;
  };
  const forecast: Forecast = {};
  daily.time.forEach((date, i) => {
    const code = daily.weather_code[i];
    const minC = daily.temperature_2m_min[i];
    const maxC = daily.temperature_2m_max[i];
    if (code === null || minC === null || maxC === null) return;
    forecast[date] = {
      condition: CONDITIONS.find(([upTo]) => code <= upTo)?.[1] ?? 'Unknown',
      minC,
      maxC,
      feelsLikeMinC: daily.apparent_temperature_min[i],
      feelsLikeMaxC: daily.apparent_temperature_max[i],
      precipitationChancePercent: daily.precipitation_probability_max[i],
      snowfallCm: daily.snowfall_sum[i],
      maxWindKmh: daily.wind_speed_10m_max[i],
      maxUvIndex: daily.uv_index_max[i],
    };
  });
  return forecast;
}

/**
 * Forecast by date (yyyy-MM-dd, local to the spot), up to 16 days ahead. Empty when Open-Meteo
 * does not answer. Open-Meteo is what the itinerary uses too; it needs no key.
 */
export async function getForecast({ lat, lng }: { lat: number; lng: number }): Promise<Forecast> {
  // About 1 km: stops near each other share one request.
  const spot = [lat.toFixed(2), lng.toFixed(2)] as const;
  const key = spot.join(',');
  const now = Date.now();
  for (const [k, { at }] of cache) if (now - at > CACHE_MS) cache.delete(k);
  let entry = cache.get(key);
  if (!entry) cache.set(key, (entry = { at: now, forecast: fetchForecast(...spot) }));
  try {
    return await entry.forecast;
  } catch (error) {
    cache.delete(key);
    logger.warn({ err: error }, 'No weather forecast');
    return {};
  }
}
