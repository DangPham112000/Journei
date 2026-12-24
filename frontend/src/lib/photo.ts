/** A picture ready to be saved: JPEG data URLs, small enough for the backend. */
export interface Photo {
  photo: string;
  thumbnail: string;
}

const PHOTO_PIXELS = 1024;
const THUMBNAIL_PIXELS = 128;
/** The backend takes 600 KB, which base64 turns into 800,000 characters. */
const MAX_PHOTO_CHARACTERS = 790_000;

function toJpeg(image: ImageBitmap, crop: { x: number; y: number; w: number; h: number }, maxSide: number, quality: number) {
  const scale = Math.min(1, maxSide / Math.max(crop.w, crop.h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(crop.w * scale));
  canvas.height = Math.max(1, Math.round(crop.h * scale));
  const context = canvas.getContext('2d')!;
  // JPEG has no transparency; without this a cut-out picture gets a black background.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Shrinks a picked picture. Drawing it anew also drops its metadata, such as where it was taken. */
export async function readPhoto(file: File): Promise<Photo> {
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('This file cannot be opened as a picture. Choose a JPEG, PNG or WebP.');
  }
  try {
    const { width, height } = image;
    const whole = { x: 0, y: 0, w: width, h: height };
    const side = Math.min(width, height);
    const middle = { x: (width - side) / 2, y: (height - side) / 2, w: side, h: side };
    let photo = toJpeg(image, whole, PHOTO_PIXELS, 0.82);
    if (photo.length > MAX_PHOTO_CHARACTERS) photo = toJpeg(image, whole, PHOTO_PIXELS, 0.5);
    return { photo, thumbnail: toJpeg(image, middle, THUMBNAIL_PIXELS, 0.75) };
  } finally {
    image.close();
  }
}
