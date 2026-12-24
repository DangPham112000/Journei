import { useEffect, useMemo } from 'react';
import { AdvancedMarker, Map as GoogleMap, Polyline, useMap } from '@vis.gl/react-google-maps';
import { cn } from '@/lib/utils';
import {
  overnightMoves,
  type ItineraryDay,
  type LatLng,
  type PlanPlace,
  type Stop,
} from '@/lib/itinerary';
import type { LegRoutes } from '@/lib/useLegRoutes';

interface ItineraryMapProps {
  days: ItineraryDay[];
  /** Places of the plan with no visit yet. */
  unscheduled: PlanPlace[];
  routes: LegRoutes;
  /** The open day, drawn on top of the others; null shows the whole trip alike. */
  openDayKey: string | null;
  activeStopId: string | null;
  onStopClick: (dayKey: string, stopId: string) => void;
}

// SVG paths rather than google.maps.SymbolPath, which exists only once Google Maps has loaded.
const ARROW = 'M -2,1.5 L 0,-1.5 L 2,1.5';
const DASH = 'M 0,-1 0,1';

const toBounds = (points: LatLng[]): google.maps.LatLngBoundsLiteral | null =>
  points.length === 0
    ? null
    : {
        north: Math.max(...points.map((p) => p.lat)),
        south: Math.min(...points.map((p) => p.lat)),
        east: Math.max(...points.map((p) => p.lng)),
        west: Math.min(...points.map((p) => p.lng)),
      };

function CameraControl({ points, active }: { points: LatLng[]; active: LatLng | null }) {
  const map = useMap();
  // A new array on every render must not move the map back while the user is dragging it.
  const pointsKey = JSON.stringify(points);

  useEffect(() => {
    const bounds = toBounds(JSON.parse(pointsKey) as LatLng[]);
    if (!map || !bounds) return;
    if (bounds.north === bounds.south && bounds.east === bounds.west) {
      map.setCenter({ lat: bounds.north, lng: bounds.east });
      map.setZoom(15);
    } else {
      map.fitBounds(bounds, 56);
    }
  }, [map, pointsKey]);

  const lat = active?.lat;
  const lng = active?.lng;
  useEffect(() => {
    if (map && lat !== undefined && lng !== undefined) map.panTo({ lat, lng });
  }, [map, lat, lng]);

  return null;
}

/** Stops at the same spot share one marker, e.g. leaving the hotel and coming back to it. */
function groupBySpot(stops: Stop[]) {
  const spots = new Map<string, { at: LatLng; stops: Stop[] }>();
  for (const stop of stops) {
    if (!stop.place.location) continue;
    const { lat, lng } = stop.place.location;
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    const spot = spots.get(key);
    if (spot) spot.stops.push(stop);
    else spots.set(key, { at: { lat, lng }, stops: [stop] });
  }
  return [...spots.entries()];
}

function DayRoute({ day, routes, muted }: { day: ItineraryDay; routes: LegRoutes; muted: boolean }) {
  const zIndex = muted ? 1 : 10;
  return day.legs.map((leg) => {
    const route = routes[leg.key];
    if (!route) {
      // Loading, too far to drive, or no road route: a dashed straight line.
      return (
        <Polyline
          key={leg.toStopId}
          path={[leg.from, leg.to]}
          strokeOpacity={0}
          zIndex={zIndex}
          clickable={false}
          icons={[
            {
              icon: {
                path: DASH,
                strokeColor: day.color,
                strokeOpacity: muted ? 0.3 : 0.9,
                strokeWeight: 3,
                scale: 2,
              },
              offset: '0',
              repeat: '12px',
            },
          ]}
        />
      );
    }
    return [
      !muted && (
        <Polyline
          key={`${leg.toStopId}-casing`}
          path={route.path}
          strokeColor="#ffffff"
          strokeWeight={9}
          strokeOpacity={0.9}
          zIndex={zIndex}
          clickable={false}
        />
      ),
      <Polyline
        key={leg.toStopId}
        path={route.path}
        strokeColor={day.color}
        strokeWeight={muted ? 3 : 5}
        strokeOpacity={muted ? 0.3 : 0.95}
        zIndex={zIndex + 1}
        clickable={false}
        icons={
          muted
            ? []
            : [
                {
                  icon: { path: ARROW, strokeColor: '#ffffff', strokeWeight: 2, scale: 1.4 },
                  offset: '40px',
                  repeat: '90px',
                },
              ]
        }
      />,
    ];
  });
}

export function ItineraryMap({
  days,
  unscheduled,
  routes,
  openDayKey,
  activeStopId,
  onStopClick,
}: ItineraryMapProps) {
  const openDay = days.find((d) => d.key === openDayKey);
  const activeStop = openDay?.stops.find((s) => s.id === activeStopId);

  const allPoints = useMemo(
    () =>
      [...days.flatMap((d) => d.stops.map((s) => s.place)), ...unscheduled].flatMap((p) =>
        p.location ? [{ lat: p.location.lat, lng: p.location.lng }] : [],
      ),
    [days, unscheduled],
  );
  const openPoints = (openDay?.stops ?? []).flatMap((s) =>
    s.place.location ? [{ lat: s.place.location.lat, lng: s.place.location.lng }] : [],
  );
  const activeLocation = activeStop?.place.location;

  return (
    <GoogleMap
      defaultBounds={toBounds(allPoints) ?? undefined}
      defaultCenter={{ lat: 16, lng: 107 }}
      defaultZoom={5}
      mapId="DEMO_MAP_ID" // Required for AdvancedMarker
      gestureHandling="greedy"
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl
    >
      <CameraControl
        points={openPoints.length > 0 ? openPoints : allPoints}
        active={activeLocation ? { lat: activeLocation.lat, lng: activeLocation.lng } : null}
      />

      {!openDay &&
        overnightMoves(days).map(({ key, from, to }) => (
          <Polyline
            key={key}
            path={[from, to]}
            strokeOpacity={0}
            zIndex={1}
            clickable={false}
            icons={[
              {
                icon: { path: DASH, strokeColor: '#4b5563', strokeOpacity: 0.7, strokeWeight: 2, scale: 1.5 },
                offset: '0',
                repeat: '10px',
              },
            ]}
          />
        ))}

      {days.map((day) => (
        <DayRoute
          key={day.key}
          day={day}
          routes={routes}
          muted={openDay !== undefined && day !== openDay}
        />
      ))}

      {unscheduled.map(
        (place) =>
          place.location && (
            <AdvancedMarker
              key={place.id}
              position={{ lat: place.location.lat, lng: place.location.lng }}
              title={`${place.name} (not scheduled)`}
              zIndex={1}
            >
              <div className="size-3.5 translate-y-1/2 rounded-full border-2 border-gray-500 bg-white" />
            </AdvancedMarker>
          ),
      )}

      {days.map((day) => {
        const muted = openDay !== undefined && day !== openDay;
        return groupBySpot(day.stops).map(([spot, { at, stops }]) => {
          const active = stops.some((s) => s.id === activeStopId);
          return (
            <AdvancedMarker
              key={`${day.key}:${spot}`}
              position={at}
              title={stops[0].place.name}
              zIndex={active ? 100 : muted ? 2 : 50}
              onClick={() => onStopClick(day.key, stops[0].id)}
            >
              {/* The marker's bottom edge is on the spot, so half of the circle moves below it. */}
              <div className="relative flex translate-y-1/2 justify-center">
                <div
                  className={cn(
                    'flex items-center justify-center rounded-full border-2 border-white font-semibold text-white shadow-md transition-transform',
                    muted ? 'h-5 min-w-5 px-1 text-[10px] opacity-50' : 'h-7 min-w-7 px-1.5 text-xs',
                    active && 'scale-125',
                  )}
                  style={{ backgroundColor: day.color }}
                >
                  {stops.map((s) => s.number).join('·')}
                </div>
                {day === openDay && (
                  <span className="absolute top-full mt-1 max-w-40 truncate rounded bg-white/95 px-1.5 py-0.5 text-xs font-medium text-gray-900 shadow">
                    {stops[0].place.name}
                  </span>
                )}
              </div>
            </AdvancedMarker>
          );
        });
      })}
    </GoogleMap>
  );
}
