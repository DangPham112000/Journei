import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import type { AuthUser } from '../auth';
import { resolvers } from '../graphql/resolvers';
import { logger } from '../utils/logger';

// A tool call cannot carry a photo: the model would have to write out every byte. So an agent asks
// for a link per item (create_photo_upload_links) and sends the file there with its own HTTP client.

/** Under /mcp, which nginx already routes to the backend. */
export const PHOTO_UPLOAD_PATH = '/mcp/photos';
export const PHOTO_LINK_MINUTES = 15;

interface PhotoLink {
  user: AuthUser;
  itemId: string;
  expires: number;
}

/** Kept in memory: there is one backend, and after a restart the agent asks for new links. */
const links = new Map<string, PhotoLink>();

/** The caller must have checked that the item belongs to the user. */
export function createPhotoLink(user: AuthUser, itemId: string): string {
  const now = Date.now();
  for (const [token, link] of links) if (link.expires < now) links.delete(token);
  const token = randomBytes(32).toString('base64url');
  links.set(token, { user, itemId, expires: now + PHOTO_LINK_MINUTES * 60_000 });
  return `${PHOTO_UPLOAD_PATH}/${token}`;
}

/** The link is the credential: it sets the photo of one item, once. */
export async function receivePhoto(req: Request, res: Response) {
  const token = String(req.params.token);
  const link = links.get(token);
  // Taken before the first await, so that two requests cannot both use it.
  links.delete(token);
  if (!link || link.expires < Date.now()) {
    res.status(404).json({ error: 'This link has expired or was already used. Ask for a new one.' });
    return;
  }
  const { photo, thumbnail } = req.body ?? {};
  try {
    if (typeof photo !== 'string' || typeof thumbnail !== 'string') {
      throw new Error('Send JSON with photo and thumbnail, both JPEG data URLs');
    }
    await (resolvers.Mutation as Record<string, any>).setWardrobeItemPhoto(
      null,
      { id: link.itemId, photo, thumbnail },
      { user: link.user },
      null,
    );
    res.json({ saved: true, itemId: link.itemId });
  } catch (error) {
    logger.warn({ err: error }, 'Photo upload failed');
    links.set(token, link); // Nothing was saved, so the agent may correct the picture and retry.
    res.status(400).json({ error: error instanceof Error ? error.message : 'The photo was not saved' });
  }
}
