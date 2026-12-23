import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import type { DayWeather } from '@/lib/useDayWeather';

/** WMO weather codes, by the highest code of each group. */
const CONDITIONS: [upTo: number, label: string, Icon: LucideIcon][] = [
  [0, 'Clear', Sun],
  [2, 'Partly cloudy', CloudSun],
  [3, 'Cloudy', Cloud],
  [48, 'Fog', CloudFog],
  [57, 'Drizzle', CloudDrizzle],
  [67, 'Rain', CloudRain],
  [77, 'Snow', CloudSnow],
  [82, 'Showers', CloudRain],
  [86, 'Snow showers', CloudSnow],
  [99, 'Thunderstorm', CloudLightning],
];

export function WeatherLine({ weather }: { weather: DayWeather }) {
  const [, label, Icon] = CONDITIONS.find(([upTo]) => weather.code <= upTo) ?? CONDITIONS[2];
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground">
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {label}, {Math.round(weather.min)}° to {Math.round(weather.max)}°C
      {!!weather.precipitation && ` · ${weather.precipitation}% rain or snow`}
    </span>
  );
}
