import type { StyleSpecification } from 'maplibre-gl';

/** OpenFreeMap: OpenStreetMap data, no key and no request limit. */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

/** Used when the map style cannot be loaded, so stops and routes still show. */
export const BLANK_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e8eef0' } }],
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs requests one after another, at least `gapMs` apart. The public OpenStreetMap services
 * are free but ask for at most one request per second.
 */
export function createQueue(gapMs: number) {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(request: () => Promise<T>): Promise<T> => {
    const result = last.then(request);
    last = result.then(
      () => wait(gapMs),
      () => wait(gapMs),
    );
    return result;
  };
}
