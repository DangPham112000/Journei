import { useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import type { LatLng, Leg } from './itinerary';

export interface LegRoute {
  path: LatLng[];
  meters: number;
  durationMs: number | null;
}

/** Null when Google has no road route, or the Routes API is not available. */
export type LegRoutes = Record<string, LegRoute | null>;

// Each request is billed, so a leg is asked for once per page load.
const requests = new Map<string, Promise<LegRoute | null>>();

async function fetchRoute(library: google.maps.RoutesLibrary, leg: Leg): Promise<LegRoute | null> {
  if (leg.mode !== 'WALKING' && leg.mode !== 'DRIVING') return null;
  try {
    const { routes } = await library.Route.computeRoutes({
      origin: leg.from,
      destination: leg.to,
      travelMode: leg.mode,
      fields: ['path', 'distanceMeters', 'durationMillis'],
    });
    const route = routes?.[0];
    if (!route?.path?.length) return null;
    return {
      path: route.path.map(({ lat, lng }) => ({ lat, lng })),
      meters: route.distanceMeters ?? leg.straightMeters,
      durationMs: route.durationMillis ?? null,
    };
  } catch (error) {
    console.warn('No road route for a leg; drawing a straight line instead.', error);
    return null;
  }
}

/** Road routes of the legs, by leg key. A key is missing while its route is loading. */
export function useLegRoutes(legs: Leg[]): LegRoutes {
  const library = useMapsLibrary('routes');
  const [routes, setRoutes] = useState<LegRoutes>({});

  useEffect(() => {
    if (!library) return;
    let active = true;
    for (const leg of legs) {
      let request = requests.get(leg.key);
      if (!request) requests.set(leg.key, (request = fetchRoute(library, leg)));
      void request.then((route) => {
        if (active) setRoutes((prev) => (leg.key in prev ? prev : { ...prev, [leg.key]: route }));
      });
    }
    return () => {
      active = false;
    };
  }, [library, legs]);

  return routes;
}
