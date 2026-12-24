import { useEffect, useState } from 'react';
import type { LatLng, Leg } from './itinerary';
import { createQueue } from './openMap';

export interface LegRoute {
  path: LatLng[];
  meters: number;
  durationMs: number | null;
}

/** Null when there is no road route, or the routing service is not available. */
export type LegRoutes = Record<string, LegRoute | null>;

interface OsrmResponse {
  code: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
  }[];
}

const STORAGE_PREFIX = 'journei:route:v1:';
/** Longer routes are stored with fewer points. */
const DETAILED_UP_TO_METERS = 30_000;

const enqueue = createQueue(1000);
// A leg is asked for once per page load, and its route is kept in the browser after that.
const requests = new Map<string, Promise<LegRoute | null>>();

function readStored(key: string): LegRoute | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_PREFIX + key) ?? 'null') as LegRoute | null;
  } catch {
    return null;
  }
}

function store(key: string, route: LegRoute) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(route));
  } catch {
    // Storage is full or blocked: the route is asked for again next time.
  }
}

/** FOSSGIS runs OSRM on OpenStreetMap data for the public; it needs no key. */
async function fetchRoute(leg: Leg): Promise<LegRoute | null> {
  if (leg.mode !== 'WALKING' && leg.mode !== 'DRIVING') return null;
  const stored = readStored(leg.key);
  if (stored) return stored;

  const profile = leg.mode === 'WALKING' ? 'foot' : 'car';
  const points = [leg.from, leg.to].map(({ lat, lng }) => `${lng},${lat}`).join(';');
  const overview = leg.straightMeters <= DETAILED_UP_TO_METERS ? 'full' : 'simplified';
  try {
    const { code, routes } = await enqueue(async () => {
      const response = await fetch(
        `https://routing.openstreetmap.de/routed-${profile}/route/v1/driving/${points}?overview=${overview}&geometries=geojson`,
      );
      return (await response.json()) as OsrmResponse;
    });
    const found = routes?.[0];
    if (code !== 'Ok' || !found) return null;
    const route: LegRoute = {
      path: found.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
      meters: found.distance,
      durationMs: found.duration * 1000,
    };
    store(leg.key, route);
    return route;
  } catch (error) {
    console.warn('No road route for a leg; drawing a straight line instead.', error);
    return null;
  }
}

/** Road routes of the legs, by leg key. A key is missing while its route is loading. */
export function useLegRoutes(legs: Leg[]): LegRoutes {
  const [routes, setRoutes] = useState<LegRoutes>({});

  useEffect(() => {
    let active = true;
    for (const leg of legs) {
      let request = requests.get(leg.key);
      if (!request) requests.set(leg.key, (request = fetchRoute(leg)));
      void request.then((route) => {
        if (active) setRoutes((prev) => (leg.key in prev ? prev : { ...prev, [leg.key]: route }));
      });
    }
    return () => {
      active = false;
    };
  }, [legs]);

  return routes;
}
