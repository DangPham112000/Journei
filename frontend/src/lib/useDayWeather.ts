import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { addDays, format } from 'date-fns';
import { weatherSpots, type ItineraryDay, type LatLng } from './itinerary';

export interface DayWeather {
  /** WMO weather code. */
  code: number;
  min: number;
  max: number;
  /** Chance of rain or snow in percent. */
  precipitation: number | null;
}

// Open-Meteo rather than Google's Weather API, which has no data for China.
const FORECAST_DAYS = 16;

interface OpenMeteoResponse {
  daily: {
    time: string[];
    weather_code: (number | null)[];
    temperature_2m_min: (number | null)[];
    temperature_2m_max: (number | null)[];
    precipitation_probability_max: (number | null)[];
  };
}

/** Forecast by date (yyyy-MM-dd, local to the spot). */
type Forecast = Record<string, DayWeather>;

// Asked once per spot and page load, also when it fails, so editing a plan does not repeat it.
const requests = new Map<string, Promise<Forecast>>();

// Counts the refreshes, so that the hook asks again after each one.
let refreshes = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Asks for the forecasts on screen again; the old ones stay until the new ones arrive. */
export function refreshWeather() {
  requests.clear();
  refreshes++;
  listeners.forEach((listener) => listener());
}

async function fetchForecast({ lat, lng }: LatLng): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    daily: 'weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: String(FORECAST_DAYS),
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  const { daily } = (await response.json()) as OpenMeteoResponse;
  const forecast: Forecast = {};
  daily.time.forEach((date, i) => {
    const code = daily.weather_code[i];
    const min = daily.temperature_2m_min[i];
    const max = daily.temperature_2m_max[i];
    if (code === null || min === null || max === null) return;
    forecast[date] = { code, min, max, precipitation: daily.precipitation_probability_max[i] };
  });
  return forecast;
}

/** Weather by day key, for the days the forecast reaches (16 days ahead). */
export function useDayWeather(days: ItineraryDay[]): Record<string, DayWeather> {
  const [weather, setWeather] = useState<Record<string, DayWeather>>({});
  const refresh = useSyncExternalStore(subscribe, () => refreshes);
  const wanted = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const last = format(addDays(new Date(), FORECAST_DAYS - 1), 'yyyy-MM-dd');
    return Object.entries(weatherSpots(days))
      .filter(([date]) => date >= today && date <= last)
      .map(([date, { lat, lng }]) => ({
        date,
        // About 1 km: stops near each other share one request.
        spot: { lat: Number(lat.toFixed(2)), lng: Number(lng.toFixed(2)) },
      }));
  }, [days]);

  useEffect(() => {
    let active = true;
    for (const { date, spot } of wanted) {
      const key = `${spot.lat},${spot.lng}`;
      let request = requests.get(key);
      if (!request) requests.set(key, (request = fetchForecast(spot)));
      request
        .then((forecast) => {
          const day = forecast[date];
          if (active && day) setWeather((prev) => ({ ...prev, [date]: day }));
        })
        .catch((error) => console.warn('No weather forecast.', error));
    }
    return () => {
      active = false;
    };
  }, [wanted, refresh]);

  return weather;
}
