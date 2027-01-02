import { addDays, differenceInCalendarDays, format, startOfDay } from 'date-fns';
import type {
  GetPlacesForPlanQuery,
  GetScheduledActivitiesForPlanQuery,
  TravelMode,
} from '../__generated__/graphql';

export type PlanPlace = GetPlacesForPlanQuery['placesForPlan'][number];
type Activity = GetScheduledActivitiesForPlanQuery['scheduledActivitiesForPlan'][number];

export interface LatLng {
  lat: number;
  lng: number;
}

/** A scheduled visit to a place. */
export interface Stop {
  id: string;
  /** Position in the day, from 1; the same number is on the map marker. */
  number: number;
  start: Date;
  end: Date;
  /** Chosen way to get here; null picks by distance. */
  travelMode: TravelMode | null;
  travelCost: number | null;
  /** About this visit only; the place has its own notes. */
  notes: string | null;
  place: PlanPlace;
}

/** WALKING and DRIVING legs follow roads; the others are a straight line. */
export type LegMode = TravelMode | 'FAR';

/** The way from the previous stop that is on the map to `toStopId`. */
export interface Leg {
  key: string;
  toStopId: string;
  /** The mode the user chose, or null when `mode` was picked by distance. */
  chosenMode: TravelMode | null;
  from: LatLng;
  to: LatLng;
  mode: LegMode;
  straightMeters: number;
}

export interface ItineraryDay {
  key: string;
  /** Day of the trip, from 1; null for an activity outside the plan's dates. */
  number: number | null;
  date: Date;
  color: string;
  stops: Stop[];
  legs: Leg[];
  /** Estimated cost per person in VND. A place visited again later is not counted twice. */
  estimatedCost: number;
}

const DAY_COLORS = [
  '#ea580c',
  '#2563eb',
  '#16a34a',
  '#9333ea',
  '#db2777',
  '#0d9488',
  '#b45309',
  '#4f46e5',
];

const WALK_UP_TO_METERS = 1200;
const DRIVE_UP_TO_METERS = 300_000;
const SAME_SPOT_METERS = 30;

export function distanceMeters(a: LatLng, b: LatLng): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

const legMode = (meters: number): LegMode => {
  if (meters <= WALK_UP_TO_METERS) return 'WALKING';
  return meters <= DRIVE_UP_TO_METERS ? 'DRIVING' : 'FAR';
};

const toLatLng = ({ lat, lng }: LatLng): LatLng => ({ lat, lng });

function buildLegs(stops: Stop[]): Leg[] {
  const located = stops.flatMap((s) =>
    s.place.location ? [{ id: s.id, chosenMode: s.travelMode, at: toLatLng(s.place.location) }] : [],
  );
  return located.slice(1).flatMap((stop, i) => {
    const from = located[i].at;
    const straightMeters = distanceMeters(from, stop.at);
    if (straightMeters < SAME_SPOT_METERS) return [];
    const mode = stop.chosenMode ?? legMode(straightMeters);
    return [
      {
        key: `${mode}:${from.lat},${from.lng}>${stop.at.lat},${stop.at.lng}`,
        toStopId: stop.id,
        chosenMode: stop.chosenMode,
        from,
        to: stop.at,
        mode,
        straightMeters,
      },
    ];
  });
}

/** Every day of the plan, plus any day outside its dates that has an activity, in order. */
export function buildDays(
  startDate: string,
  endDate: string,
  places: PlanPlace[],
  activities: Activity[],
): ItineraryDay[] {
  const first = startOfDay(new Date(startDate));
  const length = Math.max(0, differenceInCalendarDays(new Date(endDate), first)) + 1;
  const placeById = new Map(places.map((p) => [p.id, p]));
  const byDay = new Map<string, { date: Date; stops: Stop[] }>();
  const dayOf = (date: Date) => {
    const key = format(date, 'yyyy-MM-dd');
    let day = byDay.get(key);
    if (!day) byDay.set(key, (day = { date: startOfDay(date), stops: [] }));
    return day;
  };

  for (let i = 0; i < length; i++) dayOf(addDays(first, i));

  const sorted = [...activities].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  );
  for (const activity of sorted) {
    const place = placeById.get(activity.place.id);
    if (!place) continue;
    const start = new Date(activity.startTime);
    const { stops } = dayOf(start);
    stops.push({
      id: activity.id,
      number: stops.length + 1,
      start,
      end: new Date(activity.endTime),
      travelMode: activity.travelMode ?? null,
      travelCost: activity.travelCost ?? null,
      notes: activity.notes ?? null,
      place,
    });
  }

  const counted = new Set<string>();
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { date, stops }], index) => {
      const offset = differenceInCalendarDays(date, first);
      return {
        key,
        number: offset >= 0 && offset < length ? offset + 1 : null,
        date,
        color: DAY_COLORS[index % DAY_COLORS.length],
        stops,
        legs: buildLegs(stops),
        estimatedCost: stops.reduce((sum, { place, travelCost }) => {
          const placeCost = counted.has(place.id) ? 0 : (place.estimatedCost ?? 0);
          counted.add(place.id);
          return sum + placeCost + (travelCost ?? 0);
        }, 0),
      };
    });
}

/** From the last stop of a day to the first of the next one, where they are not the same spot. */
export function overnightMoves(days: ItineraryDay[]): { key: string; from: LatLng; to: LatLng }[] {
  const spots = days.flatMap((day) => {
    const located = day.stops.flatMap((s) => (s.place.location ? [toLatLng(s.place.location)] : []));
    return located.length > 0 ? [{ key: day.key, first: located[0], last: located.at(-1)! }] : [];
  });
  return spots
    .slice(1)
    .map((spot, i) => ({ key: spot.key, from: spots[i].last, to: spot.first }))
    .filter(({ from, to }) => distanceMeters(from, to) >= SAME_SPOT_METERS);
}

export const formatDistance = (meters: number) =>
  meters < 1000
    ? `${Math.round(meters / 10) * 10} m`
    : `${(meters / 1000).toFixed(meters < 10_000 ? 1 : 0)} km`;

export function formatDuration(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}

/** Google Maps page of one place. */
export function placeUrl(place: PlanPlace): string | null {
  if (!place.location) return null;
  const { lat, lng, googlePlaceId } = place.location;
  const params = new URLSearchParams({ api: '1', query: `${lat},${lng}` });
  if (googlePlaceId) params.set('query_place_id', googlePlaceId);
  return `https://www.google.com/maps/search/?${params}`;
}

/** Google Maps takes at most 9 waypoints between the start and the end. */
const MAX_WAYPOINTS = 9;

/** Google Maps directions through a day's stops, or null when a link cannot hold them all. */
export function dayDirectionsUrl(day: ItineraryDay): string | null {
  if (day.legs.length === 0 || day.legs.length - 1 > MAX_WAYPOINTS) return null;
  const points = [day.legs[0].from, ...day.legs.map((l) => l.to)].map((p) => `${p.lat},${p.lng}`);
  const params = new URLSearchParams({
    api: '1',
    origin: points[0],
    destination: points[points.length - 1],
  });
  if (points.length > 2) params.set('waypoints', points.slice(1, -1).join('|'));
  return `https://www.google.com/maps/dir/?${params}`;
}

/** Reads "lat, lng" or a full Google Maps link. Short links (maps.app.goo.gl) hold no coordinates. */
export function parseCoordinates(text: string): LatLng | null {
  const number = '(-?\\d{1,3}(?:\\.\\d+)?)';
  const patterns = [
    new RegExp(`^\\s*${number}\\s*,\\s*${number}\\s*$`),
    // The place's own pin comes before the map's centre (@lat,lng).
    new RegExp(`!3d${number}!4d${number}`),
    new RegExp(`[?&](?:q|query|ll)=${number}(?:,|%2C)\\+?${number}`, 'i'),
    new RegExp(`@${number},${number}`),
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match) continue;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }
  return null;
}

/**
 * Where to look up each day's weather, by day key: the stop where most time is spent, or the last
 * known spot before a day with no stop on the map.
 */
export function weatherSpots(days: ItineraryDay[]): Record<string, LatLng> {
  const spots: Record<string, LatLng> = {};
  let last: LatLng | null = null;
  for (const day of days) {
    const located = day.stops.filter((s) => s.place.location);
    const longest = located.reduce<Stop | null>(
      (best, s) =>
        !best || s.end.getTime() - s.start.getTime() > best.end.getTime() - best.start.getTime()
          ? s
          : best,
      null,
    );
    const spot: LatLng | null = longest?.place.location ? toLatLng(longest.place.location) : last;
    if (spot) spots[day.key] = spot;
    const end = located.at(-1)?.place.location;
    if (end) last = toLatLng(end);
  }
  return spots;
}
