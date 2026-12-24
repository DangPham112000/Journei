import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AttributionControl,
  FullscreenControl,
  Layer,
  Map as MapLibre,
  Marker,
  NavigationControl,
  Source,
  useMap,
} from '@vis.gl/react-maplibre';
import type { FeatureCollection, LineString } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cn } from '@/lib/utils';
import {
  overnightMoves,
  type ItineraryDay,
  type LatLng,
  type PlanPlace,
  type Stop,
} from '@/lib/itinerary';
import { BLANK_MAP_STYLE, MAP_STYLE_URL } from '@/lib/openMap';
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

type Bounds = [[west: number, south: number], [east: number, north: number]];

const toBounds = (points: LatLng[]): Bounds | null =>
  points.length === 0
    ? null
    : [
        [Math.min(...points.map((p) => p.lng)), Math.min(...points.map((p) => p.lat))],
        [Math.max(...points.map((p) => p.lng)), Math.max(...points.map((p) => p.lat))],
      ];

const FIT = { padding: 56, maxZoom: 15 };

function CameraControl({ points, active }: { points: LatLng[]; active: LatLng | null }) {
  const { current: map } = useMap();
  // A new array on every render must not move the map back while the user is dragging it.
  const pointsKey = JSON.stringify(points);

  useEffect(() => {
    const bounds = toBounds(JSON.parse(pointsKey) as LatLng[]);
    if (map && bounds) map.fitBounds(bounds, FIT);
  }, [map, pointsKey]);

  const lat = active?.lat;
  const lng = active?.lng;
  useEffect(() => {
    if (map && lat !== undefined && lng !== undefined) map.panTo([lng, lat]);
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

interface LineProperties {
  kind: 'road' | 'straight' | 'overnight';
  color: string;
  muted: boolean;
}

/** The way between stops; a leg without a road route (yet) is a straight line. */
function toLines(
  days: ItineraryDay[],
  routes: LegRoutes,
  openDay: ItineraryDay | undefined,
): FeatureCollection<LineString, LineProperties> {
  const line = (path: LatLng[], properties: LineProperties) => ({
    type: 'Feature' as const,
    properties,
    geometry: { type: 'LineString' as const, coordinates: path.map((p) => [p.lng, p.lat]) },
  });
  const overnight = openDay
    ? []
    : overnightMoves(days).map(({ from, to }) =>
        line([from, to], { kind: 'overnight', color: '#4b5563', muted: false }),
      );
  const legs = days.flatMap((day) => {
    const muted = openDay !== undefined && day !== openDay;
    return day.legs.map((leg) => {
      const route = routes[leg.key];
      return line(route?.path ?? [leg.from, leg.to], {
        kind: route ? 'road' : 'straight',
        color: day.color,
        muted,
      });
    });
  });
  return { type: 'FeatureCollection', features: [...overnight, ...legs] };
}

const ARROW_IMAGE = 'way-arrow';

/** A white chevron pointing right, which the map turns along the line. */
function drawArrow(): ImageData {
  const size = 24;
  const context = Object.assign(document.createElement('canvas'), {
    width: size,
    height: size,
  }).getContext('2d')!;
  context.strokeStyle = '#ffffff';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.moveTo(8, 6);
  context.lineTo(16, 12);
  context.lineTo(8, 18);
  context.stroke();
  return context.getImageData(0, 0, size, size);
}

/** Adds the arrow whenever the map style asks for it, also after the style changed. */
function ArrowImage() {
  const { current: map } = useMap();
  useEffect(() => {
    if (!map) return;
    const add = ({ id }: { id: string }) => {
      if (id === ARROW_IMAGE && !map.hasImage(id)) map.addImage(id, drawArrow(), { pixelRatio: 2 });
    };
    map.on('styleimagemissing', add);
    return () => {
      map.off('styleimagemissing', add);
    };
  }, [map]);
  return null;
}

const ROUND = { 'line-cap': 'round', 'line-join': 'round' } as const;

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
  const styleLoaded = useRef(false);
  const [styleFailed, setStyleFailed] = useState(false);

  const allPoints = useMemo(
    () =>
      [...days.flatMap((d) => d.stops.map((s) => s.place)), ...unscheduled].flatMap((p) =>
        p.location ? [{ lat: p.location.lat, lng: p.location.lng }] : [],
      ),
    [days, unscheduled],
  );
  const lines = useMemo(() => toLines(days, routes, openDay), [days, routes, openDay]);
  const openPoints = (openDay?.stops ?? []).flatMap((s) =>
    s.place.location ? [{ lat: s.place.location.lat, lng: s.place.location.lng }] : [],
  );
  const activeLocation = activeStop?.place.location;
  const bounds = toBounds(allPoints);

  return (
    <MapLibre
      initialViewState={
        bounds ? { bounds, fitBoundsOptions: FIT } : { latitude: 16, longitude: 107, zoom: 4 }
      }
      mapStyle={styleFailed ? BLANK_MAP_STYLE : MAP_STYLE_URL}
      onStyleData={() => (styleLoaded.current = true)}
      onError={({ error }) => {
        console.warn('Map error', error);
        if (!styleLoaded.current) setStyleFailed(true);
      }}
      onLoad={({ target }) => {
        // Open, the credits would cover a third of a phone's map; the "i" button shows them.
        if (target.getContainer().clientWidth < 640) {
          target
            .getContainer()
            .querySelector('.maplibregl-ctrl-attrib')
            ?.classList.remove('maplibregl-compact-show');
        }
      }}
      attributionControl={false}
      dragRotate={false}
      touchPitch={false}
    >
      <AttributionControl
        compact
        customAttribution='Routes by <a href="https://routing.openstreetmap.de/about.html" target="_blank">FOSSGIS OSRM</a> | <a href="https://www.openstreetmap.org/fixthemap" target="_blank">Fix the map</a>'
      />
      <FullscreenControl />
      <NavigationControl showCompass={false} />
      <ArrowImage />
      <CameraControl
        points={openPoints.length > 0 ? openPoints : allPoints}
        active={activeLocation ? { lat: activeLocation.lat, lng: activeLocation.lng } : null}
      />

      <Source id="ways" type="geojson" data={lines}>
        <Layer
          id="ways-overnight"
          type="line"
          filter={['==', ['get', 'kind'], 'overnight']}
          paint={{ 'line-color': '#4b5563', 'line-opacity': 0.7, 'line-width': 2, 'line-dasharray': [2, 2] }}
        />
        <Layer
          id="ways-straight"
          type="line"
          filter={['==', ['get', 'kind'], 'straight']}
          paint={{
            'line-color': ['get', 'color'],
            'line-opacity': ['case', ['get', 'muted'], 0.3, 0.9],
            'line-width': 3,
            'line-dasharray': [2, 1.5],
          }}
        />
        <Layer
          id="ways-road-muted"
          type="line"
          filter={['all', ['==', ['get', 'kind'], 'road'], ['get', 'muted']]}
          layout={ROUND}
          paint={{ 'line-color': ['get', 'color'], 'line-opacity': 0.3, 'line-width': 3 }}
        />
        <Layer
          id="ways-road-casing"
          type="line"
          filter={['all', ['==', ['get', 'kind'], 'road'], ['!', ['get', 'muted']]]}
          layout={ROUND}
          paint={{ 'line-color': '#ffffff', 'line-opacity': 0.9, 'line-width': 10 }}
        />
        <Layer
          id="ways-road"
          type="line"
          filter={['all', ['==', ['get', 'kind'], 'road'], ['!', ['get', 'muted']]]}
          layout={ROUND}
          paint={{ 'line-color': ['get', 'color'], 'line-opacity': 0.95, 'line-width': 6 }}
        />
        <Layer
          id="ways-road-arrows"
          type="symbol"
          filter={['all', ['==', ['get', 'kind'], 'road'], ['!', ['get', 'muted']]]}
          layout={{
            'symbol-placement': 'line',
            'symbol-spacing': 90,
            'icon-image': ARROW_IMAGE,
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
          }}
        />
      </Source>

      {unscheduled.map(
        (place) =>
          place.location && (
            <Marker
              key={place.id}
              latitude={place.location.lat}
              longitude={place.location.lng}
              style={{ zIndex: 1 }}
            >
              <div
                title={`${place.name} (not scheduled)`}
                className="size-3.5 rounded-full border-2 border-gray-500 bg-white"
              />
            </Marker>
          ),
      )}

      {days.map((day) => {
        const muted = openDay !== undefined && day !== openDay;
        return groupBySpot(day.stops).map(([spot, { at, stops }]) => {
          const active = stops.some((s) => s.id === activeStopId);
          return (
            <Marker
              key={`${day.key}:${spot}`}
              latitude={at.lat}
              longitude={at.lng}
              style={{ zIndex: active ? 100 : muted ? 2 : 50 }}
            >
              <button
                type="button"
                title={stops[0].place.name}
                aria-label={stops[0].place.name}
                onClick={() => onStopClick(day.key, stops[0].id)}
                className="relative flex cursor-pointer justify-center"
              >
                <span
                  className={cn(
                    'flex items-center justify-center rounded-full border-2 border-white font-semibold text-white shadow-md transition-transform',
                    muted ? 'h-5 min-w-5 px-1 text-[10px] opacity-50' : 'h-7 min-w-7 px-1.5 text-xs',
                    active && 'scale-125',
                  )}
                  style={{ backgroundColor: day.color }}
                >
                  {stops.map((s) => s.number).join('·')}
                </span>
                {day === openDay && (
                  <span className="absolute top-full mt-1 w-max max-w-40 truncate rounded-full bg-white/95 px-1.5 py-0.5 text-xs font-medium text-gray-900 shadow">
                    {stops[0].place.name}
                  </span>
                )}
              </button>
            </Marker>
          );
        });
      })}
    </MapLibre>
  );
}
