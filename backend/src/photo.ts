const DATA_URL_PREFIX = 'data:image/jpeg;base64,';

/** With base64 this stays below the 1 MB that nginx and express.json accept. */
export const MAX_PHOTO_BYTES = 600_000;
export const MAX_THUMBNAIL_BYTES = 20_000;

export const toDataUrl = (jpeg: Buffer) => DATA_URL_PREFIX + jpeg.toString('base64');

/** Reads a JPEG data URL. The app makes these in the browser, from whatever the user picked. */
export function parseJpeg(dataUrl: string, name: string, maxBytes: number): Buffer {
  if (!dataUrl.startsWith(DATA_URL_PREFIX)) throw new Error(`${name} must be a JPEG data URL`);
  const data = Buffer.from(dataUrl.slice(DATA_URL_PREFIX.length), 'base64');
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) throw new Error(`${name} is not a JPEG image`);
  if (data.length > maxBytes) throw new Error(`${name} is larger than ${maxBytes / 1000} KB`);
  return data;
}
