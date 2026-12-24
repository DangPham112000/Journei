import type { PlaceLocationInput } from '../__generated__/graphql';
import { distanceMeters, type LatLng } from './itinerary';
import { createQueue } from './openMap';

export interface FoundPlace {
  name: string;
  location: PlaceLocationInput;
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    type?: string;
    housenumber?: string;
    street?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

/** A match further than this from the destination is another place with the same name. */
const NEAR_METERS = 100_000;
const AREA_TYPES = ['district', 'city', 'county', 'state', 'country'];

const TIMEOUT_MS = 10_000;
const LOCAL_SCRIPT = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

const enqueue = createQueue(1000);

/** Photon searches OpenStreetMap by name; it needs no key. */
async function searchPhoton(query: string, limit: number, near?: LatLng): Promise<PhotonFeature[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    // Names come back in the script of the query, so that they can be compared with it.
    lang: LOCAL_SCRIPT.test(query) ? 'default' : 'en',
  });
  if (near) {
    params.set('lat', String(near.lat));
    params.set('lon', String(near.lng));
  }
  const request = async () => {
    const response = await fetch(`https://photon.komoot.io/api/?${params}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Place search failed: ${response.status}`);
    return ((await response.json()) as { features: PhotonFeature[] }).features;
  };
  // The free service drops a connection now and then, so each search gets a second try.
  return enqueue(request).catch(() => enqueue(request));
}

function toFoundPlace({ geometry, properties: p }: PhotonFeature, query: string): FoundPlace {
  const [lng, lat] = geometry.coordinates;
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const address = [street, p.district, p.city, p.county, p.state, p.country]
    .filter((part, i, all) => part && all.indexOf(part) === i)
    .join(', ');
  return { name: p.name ?? (street || query), location: { lat, lng, address: address || null } };
}

/** Searches OpenStreetMap by name or address. */
export async function findPlaces(query: string, limit = 5): Promise<FoundPlace[]> {
  return (await searchPhoton(query, limit)).map((feature) => toFoundPlace(feature, query));
}

/**
 * The names to try for a place, best first: "Ga Jilin (吉林站)" is on the map as 吉林站, and
 * "Wusong Island / 雾凇岛" under either name.
 */
function searchNames(name: string): string[] {
  const parts = name.split(/\s\/\s|[()]/).map((part) => part.trim());
  const local = parts.filter((part) => LOCAL_SCRIPT.test(part));
  const names = [...local, ...parts, name].filter((part) => part.length > 1);
  return [...new Set(names)].slice(0, 3);
}

const normalize = (name: string) =>
  name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

/** Photon also returns loose matches: a street named after an island is not the island. */
function isSameName(query: string, found: string | undefined): boolean {
  const a = normalize(query);
  const b = normalize(found ?? '');
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.length > 1 && long.includes(short) && short.length * 2 >= long.length;
}

const centers = new Map<string, Promise<LatLng | null>>();

function destinationCenter(destination: string): Promise<LatLng | null> {
  let center = centers.get(destination);
  if (!center) {
    center = searchPhoton(destination, 1).then(([found]) =>
      found
        ? { lat: found.geometry.coordinates[1], lng: found.geometry.coordinates[0] }
        : null,
    );
    centers.set(destination, center);
    center.catch(() => centers.delete(destination));
  }
  return center;
}

/** The best match for a place near its destination, or null rather than a doubtful one. */
export async function locatePlace(name: string, destination: string): Promise<FoundPlace | null> {
  const near = await destinationCenter(destination);
  if (!near) return null;
  for (const query of searchNames(name)) {
    const match = (await searchPhoton(query, 5, near)).find(
      ({ geometry: { coordinates }, properties }) =>
        !AREA_TYPES.includes(properties.type ?? '') &&
        isSameName(query, properties.name) &&
        distanceMeters(near, { lat: coordinates[1], lng: coordinates[0] }) <= NEAR_METERS,
    );
    if (match) return toFoundPlace(match, query);
  }
  return null;
}
