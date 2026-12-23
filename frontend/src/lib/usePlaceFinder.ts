import { useMemo } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import type { PlaceLocationInput } from '../__generated__/graphql';

export interface FoundPlace {
  name: string;
  location: PlaceLocationInput;
}

/** Searches Google Maps by text; null while Google Maps is not loaded. */
export function usePlaceFinder(): ((query: string, limit?: number) => Promise<FoundPlace[]>) | null {
  const library = useMapsLibrary('places');

  return useMemo(() => {
    if (!library) return null;
    return async (query, limit = 5) => {
      const { places } = await library.Place.searchByText({
        textQuery: query,
        fields: ['displayName', 'formattedAddress', 'location'],
        maxResultCount: limit,
      });
      return places.flatMap((p) =>
        p.location
          ? [
              {
                name: p.displayName ?? query,
                location: {
                  lat: p.location.lat(),
                  lng: p.location.lng(),
                  address: p.formattedAddress ?? null,
                  googlePlaceId: p.id,
                },
              },
            ]
          : [],
      );
    };
  }, [library]);
}
