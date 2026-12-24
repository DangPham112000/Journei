/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { createContext, useContext } from 'react';

// Stand-in for Google Maps in Mock Mode: markers and lines are drawn on a blank canvas that spans
// `defaultBounds`. It does not pan or zoom.

type LatLng = { lat: number; lng: number };
type Bounds = { north: number; south: number; east: number; west: number };

const BoundsContext = createContext<Bounds>({ north: 1, south: 0, east: 1, west: 0 });

/** Position in percent of the canvas. */
const project = (b: Bounds, { lat, lng }: LatLng) => ({
  x: 10 + (80 * (lng - b.west)) / (b.east - b.west || 1),
  y: 10 + (80 * (b.north - lat)) / (b.north - b.south || 1),
});

export const APIProvider: React.FC<{ apiKey: string; children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const Map: React.FC<any> = ({ children, defaultBounds }) => {
  return (
    <BoundsContext.Provider value={defaultBounds ?? { north: 1, south: 0, east: 1, west: 0 }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#e8eef0' }}>
        {children}
        <p style={{ position: 'absolute', bottom: 4, right: 8, fontSize: '0.75rem', color: '#64748b' }}>
          Mock map (MOCK_MODE)
        </p>
      </div>
    </BoundsContext.Provider>
  );
};

export const AdvancedMarker: React.FC<any> = ({ position, children, onClick, title, zIndex }) => {
  const { x, y } = project(useContext(BoundsContext), position);
  return (
    <div
      title={title}
      onClick={onClick}
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -100%)',
        zIndex,
        cursor: onClick && 'pointer',
      }}
    >
      {children}
    </div>
  );
};

export const Polyline: React.FC<any> = ({ path, strokeColor, strokeOpacity, strokeWeight, icons, zIndex }) => {
  const bounds = useContext(BoundsContext);
  const dash = strokeOpacity === 0 ? icons?.[0]?.icon : null;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex, pointerEvents: 'none' }}
    >
      <polyline
        points={path.map((p: LatLng) => Object.values(project(bounds, p)).join(',')).join(' ')}
        fill="none"
        vectorEffect="non-scaling-stroke"
        stroke={dash?.strokeColor ?? strokeColor}
        strokeOpacity={dash?.strokeOpacity ?? strokeOpacity}
        strokeWidth={dash?.strokeWeight ?? strokeWeight}
        strokeDasharray={dash ? '6 6' : undefined}
      />
    </svg>
  );
};

export const useMap = () => null;

const libraries: Record<string, unknown> = {
  routes: {
    Route: {
      // Along the street grid: first east-west, then north-south.
      computeRoutes: async ({ origin, destination }: { origin: LatLng; destination: LatLng }) => {
        const meters =
          111_000 * (Math.abs(origin.lat - destination.lat) + Math.abs(origin.lng - destination.lng));
        return {
          routes: [
            {
              path: [origin, { lat: origin.lat, lng: destination.lng }, destination],
              distanceMeters: meters,
              durationMillis: (meters / 8) * 1000,
            },
          ],
        };
      },
    },
  },
  places: {
    Place: {
      searchByText: async ({ textQuery }: { textQuery: string }) => ({
        places: [
          {
            id: 'mock-place-id',
            displayName: textQuery.split(',')[0],
            formattedAddress: `${textQuery} (mock address)`,
            location: { lat: () => 11.9432, lng: () => 108.437 },
          },
        ],
      }),
    },
  },
};

export const useMapsLibrary = (name: string): any => libraries[name] ?? null;
