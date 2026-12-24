// Calls another ecosystem app's GraphQL API, server to server on the shared `ecosystem` Docker
// network, with the user's own Clerk session token, so that app does its own ownership checks. It
// accepts the token because Journei's origin is in its CLERK_AUTHORIZED_PARTIES.

const TIMEOUT_MS = 8000;

export class AppError extends Error {
  constructor(
    message: string,
    /** GraphQL error code from the app, e.g. NOT_FOUND; undefined when it gave no answer. */
    readonly code?: string,
  ) {
    super(message);
  }
}

export async function callApp<T>(
  app: { name: string; graphqlUrl: string },
  token: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(app.graphqlUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new AppError(`${app.name} is unreachable: ${(error as Error).message}`);
  }
  const body = (await response.json().catch(() => null)) as {
    data?: T;
    errors?: { message: string; extensions?: { code?: string } }[];
  } | null;
  if (body?.errors?.length) {
    const [first] = body.errors;
    throw new AppError(first.message, first.extensions?.code);
  }
  if (!response.ok || !body?.data) {
    throw new AppError(`${app.name} answered HTTP ${response.status}`);
  }
  return body.data;
}
