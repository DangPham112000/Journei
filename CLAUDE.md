# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Journey Planner ("Journei") is a trip-planning web app: a React SPA (`frontend/`) talking to an Express + Apollo GraphQL server (`backend/`) backed by MongoDB. It is a pnpm workspace with those two packages.

The repo uses **pnpm** (migrated from Yarn; see `pnpm-workspace.yaml`, `.npmrc` with `shamefully-hoist=true`). Use `pnpm` for everything.

## Commands

Run from the repo root unless noted.

| Command | What it does |
| --- | --- |
| `pnpm install` | Install all workspace dependencies |
| `pnpm start` | Run backend + frontend in **Mock Mode** (see below) |
| `pnpm start:prod` | Run backend + frontend against a real MongoDB and Clerk (needs `.env` files) |
| `pnpm dev:backend` / `pnpm dev:frontend` | Run one side only (non-mock) |
| `pnpm generate` | Regenerate GraphQL types for both packages |
| `pnpm build:backend` / `pnpm build:frontend` | `tsc` build (backend also copies `schema.gql` to `dist/`); frontend runs `tsc -b && vite build` |
| `pnpm --filter frontend lint` | ESLint (frontend only; the backend has no lint script or ESLint config) |

There is no test suite or test runner configured in either package. The type-check via the build commands and the frontend lint are the only automated checks.

Frontend dev server is `http://localhost:5173`; backend is `http://localhost:4000/graphql`. Vite proxies `/graphql` to the backend, and the Apollo client (`src/lib/apolloClient.ts`) uses the relative `/graphql` URI, so the frontend never needs a backend URL.

## Mock Mode

`pnpm start` sets `MOCK_MODE=true VITE_MOCK_MODE=true` and is the default way to develop without Clerk or Google credentials or a database. It works at two separate layers:

- **Backend** runs `src/mock-index.ts` instead of `src/index.ts`. It starts a `mongodb-memory-server`, points `MONGODB_URI` at it, seeds data via `src/utils/seed.ts`, intercepts Google Calendar HTTP calls with `nock`, and then `require`s `index.ts`. With `MOCK_MODE=true`, the `index.ts` context skips Clerk and treats every request as the "Mock User" (`MOCK_USER` in `src/coreUsers.ts`, Clerk id `user_mock`), which `seed.ts` inserts into the in-memory `core.users`. Data is reset on every backend restart (including nodemon reloads).
- **Frontend** `vite.config.ts` aliases `@clerk/react` to a stub in `src/__mocks__/` when `VITE_MOCK_MODE` is true. The stub is always signed in and sends no token. The map, place search and routes need no key, so Mock Mode uses the real public services (offline, the map is blank and routes are straight lines).

Application code contains no mock branches outside the `index.ts` context function; if you add a new export usage from the aliased package, add it to the stub too. Likewise, new models that need dev data go in `seed.ts`.

## Environment variables

- `backend/.env`: `MONGODB_URI`, `CLERK_SECRET_KEY`, `CLERK_AUTHORIZED_PARTIES` (optional, comma-separated origins allowed to use a session token), `FRONTEND_URL` (CORS origin, defaults to `http://localhost:5173`), `CLERK_PUBLISHABLE_KEY` (MCP OAuth discovery), `PORT`, `LOG_LEVEL`, `EVENT_MANAGER_GRAPHQL_URL` and `EVENT_MANAGER_URL` (calendar sync), `BILL_SPLITTER_GRAPHQL_URL` and `BILL_SPLITTER_URL` (real spending); all four have production defaults.
- `frontend/.env`: `VITE_CLERK_PUBLISHABLE_KEY`. In production it is baked into the image as a Docker build arg read from Doppler (`journei/prd`) with the `DOPPLER_TOKEN` GitHub secret; the Clerk key comes from Doppler's `CLERK_PUBLISHABLE_KEY` (shared with the backend).

## GraphQL workflow

`backend/src/schema.gql` is the single source of truth for the API.

- The backend reads it from disk at startup (`readFileSync` next to the compiled entry point, which is why `build` copies it into `dist/`).
- Backend codegen emits resolver types to `backend/src/__generated__/graphql.ts`.
- Frontend codegen reads the **backend's** schema (`../backend/src/**/*.gql`) plus operation documents in `frontend/src/**/*.gql`, and emits typed Apollo hooks (`useGetMyPlansQuery`, `useMeQuery`, ...) to `frontend/src/__generated__/graphql.ts`.

To change the API: edit `schema.gql`, update `backend/src/graphql/resolvers.ts`, add/adjust operations in `frontend/src/graphql/*.gql`, then run `pnpm generate`. Both `__generated__` files are committed and ESLint-ignored; never edit them by hand. Components should import the generated hooks rather than writing inline `gql` documents.

## Backend architecture

- `src/index.ts` wires Express middleware (pino-http, CORS) and mounts Apollo Server at `/graphql`. The context function resolves the user from the Clerk session token in the `Authorization: Bearer` header (`src/auth.ts`) and exposes `{ user, req, res }`, where `user` is `{ id, email }` (the Mongo user id) or `null`.
- `src/graphql/resolvers.ts` holds all resolvers in one file. Protected resolvers are wrapped in `requireAuth(...)`. Resolvers are currently typed with `any` rather than the generated resolver types.
- **Auth flow**: sign-in, sign-up and sign-out are handled entirely by Clerk on the frontend. The Apollo client attaches the Clerk session token to every request, and `src/auth.ts` verifies it with `@clerk/backend`. There are no auth mutations or REST auth routes.
- **Users (DAN-93)**: Journei has **no user table**. `context.user.id` is the Clerk user id, and `Plan.userId` stores it. Email, name and avatar come from the ecosystem's shared `core.users` (`src/coreUsers.ts`, read-only: only the core-users service in `ecosystem-infra` writes it), with a Clerk API fallback in `getUserByClerkId` when a brand-new user's webhook has not arrived yet. Never write `core`. App-specific per-user data goes in Journei's own database keyed by Clerk id. `src/migrateToClerkIds.ts` rewrote old ObjectId `userId`s on startup and dropped the old `users` collection; a pre-migration dump is in `/opt/journei/backups/pre-dan-93.archive` (made once by `scripts/backup-db.sh` in the deploy).
- **Data model and ownership** (`src/models/`): `Plan` belongs to a user (`userId` = Clerk id) and references many `Destination`s. `Place` belongs to a `Plan` and references one `Destination` and one `Category`. `ScheduledActivity` references a `Place`. Only `Plan` carries `userId`, so authorization for places and activities is done by walking up to the owning plan and comparing `plan.userId` to `context.user.id`; follow that pattern for new resolvers. Deletes cascade manually in the resolver (plan → places → activities, outfits and trip items).
- **MCP server** (`src/mcp/`): Streamable HTTP endpoint at `POST /mcp`, stateless (a fresh `McpServer` per request). Auth is a Clerk **OAuth access token** (`getUserFromOAuthHeader` in `auth.ts`), not a session token; a 401 carries `WWW-Authenticate` pointing at `/.well-known/oauth-protected-resource`, which names Clerk's Frontend API (derived from `CLERK_PUBLISHABLE_KEY`) as the authorization server. `/.well-known/oauth-authorization-server` serves a copy of Clerk's metadata for clients that look on this origin (Gemini), listing only the scopes Clerk grants. A new `.well-known` path also needs a `location` in `nginx/nginx.conf`, or the frontend answers it with its HTML page. Tools in `src/mcp/tools.ts` call the GraphQL resolvers so the plan-ownership checks stay in one place; deletes are exposed since 2026-12-26 (Dang's decision) with `annotations: { destructiveHint: true }`: they return what was deleted, and refuse the first time when more would be lost than the thing named (`confirmed`, or the plan's exact title for `delete_plan`). A delete over MCP cannot reach Event Manager, so its result lists the calendar events that stay (`calendarEventsLeft`). Give a tool that only reads `annotations: { readOnlyHint: true }`. `create_scheduled_activity` and `update_scheduled_activity` refuse a time that overlaps the user's other Journei activities (`src/scheduleConflicts.ts`) unless `allowConflict` is true; the rest of the calendar is not checked, because an OAuth token cannot read Event Manager. Mock Mode treats every `/mcp` request as the mock user.
- **Event Manager calendar sync (DAN-95)**: a plan with `calendarSync` on copies each scheduled activity to the owner's Event Manager calendar. `src/eventManager.ts` calls Event Manager's GraphQL server to server (`EVENT_MANAGER_GRAPHQL_URL`, default `http://event-manager-backend:4000/graphql` on the `ecosystem` network) with the user's own Clerk session token from the request, which works because Journei's origin is in Event Manager's `CLERK_AUTHORIZED_PARTIES`. `src/calendarSync.ts` creates, moves and deletes events from the activity, place, plan mutations, and the activity keeps only a `calendarEvent: { app, id }` reference. Failures are logged and never fail the Journei mutation; MCP requests carry an OAuth token, not a session token, so they do not sync until the user presses "Sync now". `ScheduledActivity.calendarConflicts` and `Query.calendarConflicts` use Event Manager's `conflicts` query to warn about overlaps, leaving out an event that spans the whole trip (`src/tripEvent.ts`), since the activities are part of it.
- **Notes**: `Place.notes` is about the place and shows on every visit; `ScheduledActivity.notes` is about one visit and shows only on that stop. What belongs to one day (check-in, which train) goes in the second, so a place visited on several days stays one place.
- **Wardrobe and outfits (DAN-143)**: `WardrobeItem` (clothes, shoes, electronics) belongs to a user through its own `userId`, not to a plan. `Outfit` belongs to a `Plan`, for one day (`date` is a `yyyy-MM-dd` string) and an optional `occasion`; plan, date and occasion identify it, so `upsertOutfit` replaces. Journei does not choose clothes: the user's agent does, from the MCP tool `get_outfit_context` (stops, Open-Meteo weather from `src/weather.ts`, wardrobe), and saves with `upsert_outfit`. `src/outfitContext.ts` splits the trip into days in the time zone the tool is given, which must be the browser's for the days to match the itinerary.
- **Lost items**: an item the user lost keeps its record, photo and outfits. `WardrobeItem.lostOn` (`yyyy-MM-dd`) and `lostNote` mark it, and null `lostOn` means the user has it. `Query.wardrobe` leaves lost items out unless `lost: true`; `upsertOutfit` refuses an item on days after it was lost.
- **Wardrobe photos (DAN-143)**: optional. The browser shrinks the picture to a JPEG and a thumbnail (`frontend/src/lib/photo.ts`); the thumbnail is a data URL on `WardrobeItem`, the photo is in `WardrobePhoto`, both in MongoDB so they stay private and are in the daily backup. Ask for `WardrobeItem.photo` one item at a time. Requests are capped at 1 MB by nginx and `express.json`. Agents add photos through `create_photo_upload_links` (`src/mcp/photoUpload.ts`): a link per item, good once for 15 minutes and kept in memory, to which they POST the same two JPEGs.
- **Trip lists and Bill Splitter (DAN-144)**: `TripItem` belongs to a `Plan` and is in one of three lists (`PREPARE`, `BUY_BEFORE`, `BUY_DURING`). What was really paid is **never stored here**: `Plan.splitter` and `TripItem.expense` are references into Bill Splitter, and `tripSpending` reads the amounts live, so edits and deletes in either app show in both. `src/billSplitter.ts` is the client (the user's session token, through `src/appClient.ts` like Event Manager), and `src/tripCosts.ts` saves an item's cost with a `requestId`, so a repeated call does not add the expense twice. MCP requests have no session token: the agent adds the expense with Bill Splitter's own tools and passes its id to `update_trip_item`. Mock Mode has no session token either, so connecting Bill Splitter does not work there.
- `Category` and `Destination` are global, shared across users, and `create*` for them is get-or-create by unique name. `recommendedPlaces` intentionally returns places from all users for a destination.
- **Field naming mismatch**: Mongoose stores references as `destinationId` / `categoryId` / `placeId`, while the GraphQL types expose `destination` / `category` / `place`. Queries must `.populate()` those paths and the type-level resolvers (`Place.destination`, `ScheduledActivity.place`, ...) map the populated field across. Dates are stored as `Date` and exposed as `String`.
- Logging uses pino (`src/utils/logger.ts`, pretty-printed outside production) plus an Apollo plugin in `src/utils/graphqlLogger.ts`.

## Frontend architecture

- `src/main.tsx` sets up Apollo, Clerk (`components/auth/ClerkWithRouter.tsx`), and the routes. `/sign-in` and `/sign-up` render Clerk's components (`pages/SignInPage.tsx`); everything else renders inside `RequireAuth` (redirects signed-out users to `/sign-in`) and `layouts/MainLayout.tsx`, which runs the `Me` query and shows Clerk's `UserButton`.
- The main feature lives in `src/pages/plans/` (`ManagePlansPage`, `PlanDetailsPage`) with operations in `src/graphql/plans.gql`.
- **Itinerary map (DAN-67)**: the plan page opens on the Itinerary tab (`src/components/itinerary/`): one card per day next to a map with numbered stops and the way between them. `src/lib/itinerary.ts` turns places and activities into days, stops and legs. The map is **MapLibre with OpenFreeMap tiles, not Google Maps**: Google Maps Platform does not serve billing accounts in Vietnam, so do not bring it back. `useLegRoutes` asks FOSSGIS's public OSRM server for one route per leg (walking up to 1.2 km, driving up to 300 km, unless `ScheduledActivity.travelMode` says how the user gets there; trains and flights have no route), keeps it in `localStorage`, and the map falls back to a dashed straight line. `placeFinder.ts` looks places up by name with Photon (OpenStreetMap data) to fill `Place.location`: `locatePlace` accepts only a match with the same name near the destination, and new places are looked up right after they are added. These services are free, need no key, run in the browser and allow about one request per second, so send requests through `createQueue` (`openMap.ts`) and keep the attribution on the map. Links out to Google Maps are plain URLs and still work.
- **Estimated costs and weather (DAN-67)**: `Place.estimatedCost`, `ScheduledActivity.travelCost` and `Plan.otherCosts` are estimates per person in VND, and the UI always says so; real spending belongs in Bill Splitter. Each place counts once in the totals. `useDayWeather` reads the forecast from Open-Meteo in the browser (no key, 16 days ahead), because Google's Weather API has no data for China.
- **Checklist tab (DAN-144)**: `src/components/checklist/` shows the trip lists and the real spending from Bill Splitter. It reads both again when the user comes back to the tab.
- **Wardrobe (DAN-143)**: `/wardrobe` (`src/pages/wardrobe/`, `src/components/wardrobe/`) edits items in place, and each day card of the itinerary shows its outfits (`DayOutfits`).
- **iPhone Home Screen app**: `public/manifest.json` (`display: standalone`, `scope: /`) and the tags in `index.html` make a pinned Journei open like an app; do not add `apple-mobile-web-app-capable`. It has no reload button, so `PullToRefresh` wraps every signed-in page and calls `refreshApp` (loads a new deploy, otherwise refetches the active queries and the weather; a new deploy waits while a field holds unsaved text). `lockPageBounce` keeps the page still at its top and bottom. All three are copied from Bill Splitter. Leave room with `env(safe-area-inset-*)` on anything fixed or sticky at an edge. iOS reads the icon and manifest only when the icon is added, and a changed icon needs a new file name because Cloudflare and nginx cache images.
- **Links to other sites** take `target="_blank"` and `onClick={openInSafari}` (`src/lib/openInSafari.ts`), so that they open Safari from the iPhone Home Screen app. Show free text that may hold web addresses with `LinkedText`. Both are copied from Event Manager.
- **Editing (DAN-130)**: what is already saved is edited in place, not in a dialog: `InlineText` for one line, `InlineNotes` for notes, `InlineRange` for two dates or times. A form that creates something shows only its required fields; the rest goes behind `MoreOptionsToggle` (`src/lib/moreOptions.ts`), which lists filled values while it is off. Wrap a button that is disabled for a reason the user can fix in `DisabledReason`. `Select` needs `items` (value and label), or it shows the id of the picked item.
- UI primitives in `src/components/ui/` are shadcn components generated with the `base-nova` style, which is built on **Base UI**, not Radix. Composition uses the `render` prop (e.g. `<Button render={<RouterLink to="/plans" />}>`), not `asChild`. Add new primitives with the shadcn CLI per `components.json`.
- `@/` aliases `frontend/src/`. Styling is Tailwind v4 (`@tailwindcss/vite`, no config file); the theme is in `src/index.css`.
- **Look**: the ecosystem's shared "liquid glass" style, light or dark by the system setting. Tokens and the `glass*` utilities in `src/index.css` are copied from Bill Splitter, so keep them in sync. Use tokens (`text-muted-foreground`, `text-warning`, `bg-primary-soft`), never fixed colours such as `gray-*` or `bg-white`, except on the map, which is always light. Cards and panes are `glass rounded-3xl`; only dialogs and pickers blur (`glass-popup`). Links in text use `text-primary-soft-foreground`.
- `tsconfig.app.json` enables `verbatimModuleSyntax`, `erasableSyntaxOnly`, and `noUnusedLocals`/`noUnusedParameters`, so use `import type` for type-only imports and avoid enums and parameter properties; the build fails otherwise.

### Unfinished / legacy areas

- `/app` (`App.tsx` with `JourneyPlanner`, `LocationInput`, `Map`) is the original prototype screen with TODO placeholders for map pins. It is routed but not linked from the nav.
- Google Calendar integration is not implemented (calendar sync goes to Event Manager instead, see above): `Plan.googleEventId` is unused, and `index.ts` only has a TODO for it. With Clerk, a Google access token can be fetched with `clerk.users.getUserOauthAccessToken`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which **deploys to production**: it builds both Docker images (build context is the repo root so the pnpm workspace resolves), pushes them to GHCR, copies `docker-compose.yml` and `nginx/` to the VPS, and restarts the stack. `DEPLOYMENT.md` has the full setup guide.

- Production topology: `nginx-proxy` routes `/graphql` to `backend:4000` and everything else to the `frontend` container (its own nginx with SPA fallback in `frontend/nginx.conf`), with MongoDB on the ecosystem's shared instance (`ecosystem-mongo` from the `ecosystem-infra` repo, DAN-90): the backend joins the external `ecosystem` network and logs in as the `journei` Mongo user with `MONGO_PASSWORD` from Doppler, which can only write the `journey-planner` database. Deploy that stack first. Cloudflare terminates TLS.
- The `Cross-Origin-Opener-Policy: same-origin-allow-popups` header (originally for the Google login popup, kept for Clerk's OAuth popups) is set in three places that must stay in sync: `frontend/vite.config.ts`, `frontend/nginx.conf`, and `nginx/nginx.conf`.
- Every service in `docker-compose.yml` caps its logs with the shared `logging: *logging`; add it to a new service.
- New backend env vars must be added to the `environment:` list in `docker-compose.yml` as well as Doppler `journei/prd`, or the container will not receive them. The VPS has no `.env`: the deploy runs `doppler run -- docker compose up -d` in `/opt/journei`. Clerk keys reference the shared ecosystem Clerk app (`${shared.prd.CLERK_*}`).
- `.github/workflows/clear-mongodb.yml` is a manual workflow that drops every collection in the production `journey-planner` database. It first dumps the database to `/opt/journei/backups/pre-clear-<time>.archive` and stops if that fails. Daily off-VPS backups of every app's database run in `ecosystem-infra` (DAN-64).

## Code style

Prettier config (`.prettierrc`): semicolons, single quotes, trailing commas, 100-column width, 2-space indent.
