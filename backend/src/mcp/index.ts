import type { Request, Response, Router } from 'express';
import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { getUserFromOAuthHeader, type AuthUser } from '../auth';
import { MOCK_USER } from '../coreUsers';
import { logger } from '../utils/logger';
import { PHOTO_UPLOAD_PATH, receivePhoto } from './photoUpload';
import { DEFAULT_TIME_ZONE, registerTools } from './tools';

/** Public origin of the app (nginx serves the frontend and /mcp on the same origin). */
const publicOrigin = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

/** What an agent has to know before it picks a tool. */
const instructions = (user: AuthUser, now = new Date()) =>
  [
    `Journei: the trip plans, trip lists and wardrobe of ${user.name} (${user.email}).`,
    `Current time: ${now.toISOString()} (${new Intl.DateTimeFormat('en-GB', { timeZone: DEFAULT_TIME_ZONE, dateStyle: 'full', timeStyle: 'short' }).format(now)} in ${DEFAULT_TIME_ZONE}). Unless the user says otherwise, interpret times in ${DEFAULT_TIME_ZONE}, but the times of a trip's activities in the time zone of the place.`,
    'Always send times as ISO 8601 with an offset.',
    "Before scheduling or moving an activity, the create/update tools check for overlaps with the user's other activities and refuse when there are any; tell the user which ones and only retry with allowConflict=true if they agree. For the rest of the user's calendar, ask Event Manager's check_availability when it is connected.",
    'Activities added or changed here reach the Event Manager calendar only when the user presses "Sync now" in the app.',
    'A place visited on several days is one place with several scheduled activities: put what belongs to one day in the notes of that activity, and only what is true on every visit in the notes of the place.',
    'Costs are estimates per person in VND; money already spent belongs in Bill Splitter.',
    'Each plan has lists of things to prepare, to buy before the trip and to buy on it: list_trip_items, create_trip_items, update_trip_item. When the user bought something, add what they paid in Bill Splitter (shared, or personal when it is just for them), then tick the item off here with that expense.',
    'To suggest what to wear: call get_outfit_context, choose from the wardrobe for each day by feels-like temperature, rain or snow, wind, what the stops involve (walking, skiing, a nice dinner) and colours that look good in the scenery, tell the user, then save with upsert_outfit.',
    'Dress in layers where outdoor cold meets heated rooms, mind that few clothes means wearing them again, and include the electronics the day needs. Say plainly when the wardrobe lacks something the weather calls for; never invent items.',
    'When the user lost something they own, mark it with update_wardrobe_item (lostOn, lostNote) instead of deleting it. To look back at lost things, call list_wardrobe_items with lost=true.',
    'Delete only what the user asked to delete, never as a side effect of tidying up. A delete cannot be undone: when a delete tool refuses, tell the user what would be lost and retry only if they agree. Its result holds what was deleted, for adding it again by hand.',
  ].join('\n');

/**
 * The Clerk Frontend API host, which is the OAuth authorization server. It is encoded in the
 * publishable key (base64 of "<host>$").
 */
function clerkIssuer(): string | null {
  const key = process.env.CLERK_PUBLISHABLE_KEY;
  if (!key) return null;
  const host = Buffer.from(key.split('_').slice(2).join('_'), 'base64').toString('utf8').replace(/\$$/, '');
  return host ? `https://${host}` : null;
}

/**
 * Scopes the shared Clerk app grants to MCP clients (Clerk → OAuth applications → Settings). Clerk's
 * own metadata also lists others, such as private_metadata, and refuses a client that asks for them.
 */
const CLIENT_SCOPES = ['profile', 'email', 'offline_access'];

let cachedServerMetadata: { value: Record<string, unknown>; expires: number } | null = null;

/** Clerk's OAuth server metadata, with only the scopes a client can really get. */
async function authorizationServerMetadata(issuer: string) {
  if (!cachedServerMetadata || cachedServerMetadata.expires < Date.now()) {
    const response = await fetch(`${issuer}/.well-known/oauth-authorization-server`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Clerk returned ${response.status}`);
    const metadata = (await response.json()) as Record<string, unknown>;
    cachedServerMetadata = {
      value: { ...metadata, scopes_supported: CLIENT_SCOPES },
      expires: Date.now() + 60 * 60 * 1000,
    };
  }
  return cachedServerMetadata.value;
}

async function authenticate(req: Request): Promise<AuthUser | null> {
  if (process.env.MOCK_MODE === 'true') {
    // Mock Mode has no Clerk: every request is the seeded mock user.
    return { id: MOCK_USER.clerkId, email: MOCK_USER.email, name: MOCK_USER.name ?? '' };
  }
  return getUserFromOAuthHeader(req.headers.authorization);
}

export function createMcpRouter(): Router {
  const router = express.Router();
  const metadataUrl = `${publicOrigin()}/.well-known/oauth-protected-resource/mcp`;

  // RFC 9728: tells MCP clients which authorization server to use.
  const protectedResource = (_req: Request, res: Response) => {
    const issuer = clerkIssuer();
    res.set('Access-Control-Allow-Origin', '*').json({
      resource: `${publicOrigin()}/mcp`,
      ...(issuer && { authorization_servers: [issuer] }),
      bearer_methods_supported: ['header'],
      // Without this, clients ask for every scope Clerk advertises, including ones it does not
      // grant them, and Clerk turns the sign-in down.
      scopes_supported: ['profile', 'email'],
      resource_name: 'Journei',
    });
  };
  router.get('/.well-known/oauth-protected-resource', protectedResource);
  router.get('/.well-known/oauth-protected-resource/mcp', protectedResource);

  // Clients such as Gemini look for the sign-in server's metadata on this origin instead of
  // following the document above. Event Manager and Bill Splitter serve the same copy.
  const authorizationServer = async (_req: Request, res: Response) => {
    const issuer = clerkIssuer();
    if (!issuer) {
      res.status(404).json({ error: 'OAuth is not configured' });
      return;
    }
    try {
      const metadata = await authorizationServerMetadata(issuer);
      res.set('Access-Control-Allow-Origin', '*').json(metadata);
    } catch (error) {
      logger.error({ err: error }, 'Could not fetch Clerk OAuth metadata');
      res.status(502).json({ error: 'Authorization server metadata unavailable' });
    }
  };
  router.get('/.well-known/oauth-authorization-server', authorizationServer);
  router.get('/.well-known/oauth-authorization-server/mcp', authorizationServer);

  const handle = async (req: Request, res: Response) => {
    const user = await authenticate(req);
    if (!user) {
      res
        .status(401)
        .set('WWW-Authenticate', `Bearer resource_metadata="${metadataUrl}"`)
        .json({ jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized' }, id: null });
      return;
    }

    // Stateless: a fresh server per request, so nothing is shared between users.
    const server = new McpServer({ name: 'journei', version: '1.0.0' }, { instructions: instructions(user) });
    registerTools(server, user, publicOrigin());
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      logger.error({ err: error }, 'MCP request failed');
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
      }
    }
  };

  router.post('/mcp', handle);
  router.post(`${PHOTO_UPLOAD_PATH}/:token`, receivePhoto);
  // Stateless mode has no server-to-client stream or session to delete.
  const notAllowed = (_req: Request, res: Response) => {
    res
      .status(405)
      .json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null });
  };
  router.get('/mcp', notAllowed);
  router.delete('/mcp', notAllowed);

  return router;
}
