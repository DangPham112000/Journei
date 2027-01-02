import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthUser } from '../auth';
import { resolvers } from '../graphql/resolvers';
import { Outfit } from '../models/Outfit';
import { Place } from '../models/Place';
import { Plan } from '../models/Plan';
import { ScheduledActivity, TRAVEL_MODES, type IScheduledActivity } from '../models/ScheduledActivity';
import { TripItem, TRIP_LISTS } from '../models/TripItem';
import { WARDROBE_ITEM_TYPES, WardrobeItem, WARMTHS } from '../models/WardrobeItem';
import { splitterUrl } from '../billSplitter';
import { buildOutfitDays } from '../outfitContext';
import { findScheduleConflicts, type ScheduleConflict } from '../scheduleConflicts';
import { MAX_PHOTO_BYTES, MAX_THUMBNAIL_BYTES } from '../photo';
import { createPhotoLink, PHOTO_LINK_MINUTES } from './photoUpload';

// Tools reuse the GraphQL resolvers so ownership checks (walking up to the owning plan) stay in
// one place. Deletes cannot be undone, so they return what was deleted, and refuse the first time when
// more would be lost than the one thing the agent named.

const Q: Record<string, any> = resolvers.Query;
const M: Record<string, any> = resolvers.Mutation;

const dateTime = z.string().describe('ISO 8601 date-time, e.g. 2026-12-24T09:00:00+07:00');

const location = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    address: z.string().optional(),
    googlePlaceId: z.string().optional().describe('Google Maps place id, if known'),
  })
  .describe(
    'Coordinates (WGS 84), so the place and the route to it appear on the trip map. Look them up; leave out if unsure, and the user can find the place on the map in the app.',
  );

/** Used when an agent does not say which time zone the user is in. */
export const DEFAULT_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const allowConflict = z
  .boolean()
  .optional()
  .describe(
    'Save even if the time overlaps other activities. Leave out first; if conflicts are reported, ask the user before retrying with true.',
  );

/** Check a time range from an agent; the message is shown to it. */
function parseRange(startTime: string | Date, endTime: string | Date) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('startTime and endTime must be ISO 8601 date-times with an offset.');
  }
  if (end <= start) throw new Error('endTime must be after startTime.');
  return { start, end };
}

const CONFLICT_REASON =
  'The time overlaps other activities in Journei. Ask the user, then retry with allowConflict=true or pick another time.';

const travelMode = z
  .enum(TRAVEL_MODES)
  .describe('How the user gets here from the previous stop. Default: walking when it is near, else driving.');

const cost = z.number().min(0);
const estimatedCost = cost.describe(
  'Estimated cost per person in VND, e.g. 220000. A plan, not money already spent: that belongs in Bill Splitter.',
);
const travelCost = cost.describe(
  'Estimated cost per person in VND of getting here from the previous stop, e.g. a taxi or a train ticket.',
);

const visitNotes = z
  .string()
  .describe(
    'What matters on this visit only, e.g. check-in, which train to take, what to bring that day. Shows only on this stop.',
  );
const placeNotes = z
  .string()
  .describe(
    'About the place itself. Shows on every visit, so what belongs to one day goes in the notes of that scheduled activity.',
  );

const tripItemFields = {
  list: z
    .enum(TRIP_LISTS)
    .describe('PREPARE: to get ready before leaving (documents, bookings, packing). BUY_BEFORE: to buy before leaving. BUY_DURING: to buy on the trip'),
  name: z.string().trim().min(1).max(200).describe('Short, with how many if it matters, e.g. "Heat patches x20"'),
  notes: z.string().describe('Size, shop, link, who asked for it'),
};

const itemFields = {
  name: z.string().trim().min(1).describe('What the user calls it, specific enough to tell it apart, e.g. "Uniqlo black down jacket"'),
  type: z
    .enum(WARDROBE_ITEM_TYPES)
    .describe('BASE_LAYER is thermal underwear; ONE_PIECE a dress or jumpsuit; ACCESSORY hats, scarves, gloves, socks, glasses; ELECTRONICS cameras, chargers, power banks'),
  color: z.string().describe('Main colour, used to match items and the scenery'),
  warmth: z.enum(WARMTHS).describe('How warm it keeps the wearer. Leave out for electronics, bags, or when unsure'),
  waterproof: z.boolean().describe('Keeps rain and wet snow out. Default false'),
  quantity: z.number().int().min(1).describe('How many the user has. Default 1'),
  notes: z.string().describe('Anything else that matters when choosing: material, fit, battery life, occasions it suits'),
};

const newItem = z.object({
  name: itemFields.name,
  type: itemFields.type,
  color: itemFields.color.optional(),
  warmth: itemFields.warmth.optional(),
  waterproof: itemFields.waterproof.optional(),
  quantity: itemFields.quantity.optional(),
  notes: itemFields.notes.optional(),
});

const timeZoneName = z.string().refine((timeZone) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone });
    return true;
  } catch {
    return false;
  }
}, 'Not an IANA time zone');

const itemView = (item: any) => ({
  id: String(item._id),
  name: item.name,
  type: item.type,
  color: item.color,
  warmth: item.warmth,
  waterproof: item.waterproof,
  quantity: item.quantity,
  notes: item.notes,
  hasPhoto: !!item.thumbnail,
  ...(item.lostOn && { lostOn: item.lostOn, lostNote: item.lostNote }),
});

const tripItemView = (item: any) => ({
  id: String(item._id),
  list: item.list,
  name: item.name,
  notes: item.notes,
  done: item.done,
  estimatedCost: item.estimatedCost,
  billSplitterExpense: item.expense ? { id: item.expense.id, personal: item.expense.personal } : null,
});

const outfitView = (outfit: any) => ({
  id: String(outfit._id),
  date: outfit.date,
  occasion: outfit.occasion,
  items: outfit.itemIds.map((i: any) => ({
    id: String(i._id),
    name: i.name,
    ...(i.lostOn && { lostOn: i.lostOn }),
  })),
  note: outfit.note,
});

/** The user's own activity, to fill in the times an update leaves out. */
async function ownActivity(id: string, userId: string) {
  const activity = await ScheduledActivity.findById(id);
  const place = activity && (await Place.findById(activity.placeId));
  if (!activity || !place || !(await Plan.exists({ _id: place.planId, userId }))) {
    throw new Error('Activity not found');
  }
  return activity;
}

/** The user's own place. */
async function ownPlace(id: string, userId: string) {
  const place = await Place.findById(id);
  if (!place || !(await Plan.exists({ _id: place.planId, userId }))) throw new Error('Place not found');
  return place;
}

const activityView = (activity: IScheduledActivity) => ({
  id: String(activity._id),
  startTime: activity.startTime.toISOString(),
  endTime: activity.endTime.toISOString(),
  travelMode: activity.travelMode,
  travelCost: activity.travelCost,
  notes: activity.notes,
});

/** An agent's request cannot reach Event Manager, so say which calendar events a delete leaves. */
const calendarLeftovers = (activities: IScheduledActivity[]) => {
  const eventIds = activities.map((a) => a.calendarEvent?.id).filter((id): id is string => !!id);
  if (eventIds.length === 0) return {};
  return {
    calendarEventsLeft: {
      eventIds,
      note: "These events are still in the user's Event Manager calendar. Delete them with Event Manager's delete_event, or tell the user.",
    },
  };
};

const confirmed = z
  .boolean()
  .optional()
  .describe(
    'Leave out first. If the delete is refused, tell the user what else would be lost, and retry with true only if they agree.',
  );

const NOT_CONFIRMED =
  'Nothing was deleted yet. This cannot be undone and also affects what is listed here. Ask the user, then retry with confirmed=true.';

const toResult = (data: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
});

const toError = (error: unknown) => ({
  isError: true,
  content: [{ type: 'text' as const, text: error instanceof Error ? error.message : String(error) }],
});

export function registerTools(server: McpServer, user: AuthUser, publicOrigin: string) {
  const ctx = { user };
  const run = (fn: () => Promise<unknown>) => async () => {
    try {
      return toResult(await fn());
    } catch (error) {
      return toError(error);
    }
  };
  const runWith = <T>(fn: (args: T) => Promise<unknown>) => async (args: T) => {
    try {
      return toResult(await fn(args));
    } catch (error) {
      return toError(error);
    }
  };

  server.registerTool(
    'list_plans',
    { description: 'List all trip plans of the signed-in user, ordered by start date.', annotations: { readOnlyHint: true } },
    run(() => Q.myPlans(null, {}, ctx)),
  );

  server.registerTool(
    'get_plan',
    {
      description:
        'Get one trip plan with its places and scheduled activities. Fails if the plan is not the signed-in user\'s.',
      inputSchema: { planId: z.string().describe('Plan id from list_plans') },
      annotations: { readOnlyHint: true },
    },
    runWith(async ({ planId }: { planId: string }) => {
      const [plan, places, activities] = await Promise.all([
        Q.plan(null, { id: planId }, ctx),
        Q.placesForPlan(null, { planId }, ctx),
        Q.scheduledActivitiesForPlan(null, { planId }, ctx),
      ]);
      return { plan, places, activities };
    }),
  );

  server.registerTool(
    'list_destinations',
    { description: 'List all known destinations (shared by every user). Use their ids when creating plans and places.', annotations: { readOnlyHint: true } },
    run(() => Q.destinations()),
  );

  server.registerTool(
    'list_categories',
    { description: 'List all place categories (shared by every user), e.g. food or sightseeing.', annotations: { readOnlyHint: true } },
    run(() => Q.categories()),
  );

  server.registerTool(
    'create_destination',
    {
      description:
        'Get or create a destination by name (shared by every user). Call list_destinations first to avoid near-duplicates.',
      inputSchema: { name: z.string().min(1) },
      annotations: { idempotentHint: true },
    },
    runWith(({ name }: { name: string }) => M.createDestination(null, { name }, ctx)),
  );

  server.registerTool(
    'create_category',
    {
      description:
        'Get or create a place category by name (shared by every user). Call list_categories first to avoid near-duplicates.',
      inputSchema: { name: z.string().min(1) },
      annotations: { idempotentHint: true },
    },
    runWith(({ name }: { name: string }) => M.createCategory(null, { name }, ctx)),
  );

  server.registerTool(
    'recommended_places',
    {
      description:
        'Places other travellers saved for a destination, as inspiration. Personal notes are omitted.',
      inputSchema: { destinationId: z.string() },
      annotations: { readOnlyHint: true },
    },
    runWith(async ({ destinationId }: { destinationId: string }) => {
      const places = await Q.recommendedPlaces(null, { destinationId }, ctx);
      return places.map((p: InstanceType<typeof Place>) => {
        const { notes: _notes, planId: _planId, ...rest } = p.toJSON();
        return rest;
      });
    }),
  );

  server.registerTool(
    'create_plan',
    {
      description: 'Create a trip plan for the signed-in user.',
      inputSchema: {
        title: z.string().min(1),
        startDate: z.string().describe('ISO 8601 date, e.g. 2026-12-24'),
        endDate: z.string().describe('ISO 8601 date, e.g. 2026-12-28'),
        destinationIds: z.array(z.string()).min(1).describe('Destination ids from list_destinations'),
      },
    },
    runWith((args: { title: string; startDate: string; endDate: string; destinationIds: string[] }) =>
      M.createPlan(null, args, ctx),
    ),
  );

  server.registerTool(
    'update_plan',
    {
      description: 'Update a trip plan. Only the fields you pass are changed.',
      inputSchema: {
        planId: z.string(),
        title: z.string().min(1).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        destinationIds: z.array(z.string()).min(1).optional().describe('Replaces the whole list'),
        otherCosts: z
          .array(z.object({ name: z.string().min(1), amount: estimatedCost }))
          .optional()
          .describe('Estimated costs that belong to no place, such as flights or a visa. Replaces the whole list'),
      },
    },
    runWith(({ planId, ...rest }: { planId: string; [k: string]: unknown }) =>
      M.updatePlan(null, { id: planId, ...rest }, ctx),
    ),
  );

  server.registerTool(
    'create_place',
    {
      description:
        'Add a place (restaurant, sight, hotel, station...) to one of the user\'s plans. Status starts as PLANNED. Do not add a taxi, train or flight as a place: the app draws the way between stops, see travelMode of create_scheduled_activity.',
      inputSchema: {
        planId: z.string(),
        name: z.string().min(1),
        destinationId: z.string().describe('Destination id from list_destinations'),
        categoryId: z.string().describe('Category id from list_categories'),
        priceRange: z.string().optional(),
        reviewLinks: z.array(z.string()).optional(),
        notes: placeNotes.optional(),
        location: location.optional(),
        estimatedCost: estimatedCost.optional(),
      },
    },
    runWith((args: Record<string, unknown>) => M.createPlace(null, args, ctx)),
  );

  server.registerTool(
    'update_place',
    {
      description: 'Update a place. Only the fields you pass are changed. Set visitStatus to VISITED once the user has been there.',
      inputSchema: {
        placeId: z.string(),
        name: z.string().min(1).optional(),
        categoryId: z.string().optional(),
        priceRange: z.string().optional(),
        reviewLinks: z.array(z.string()).optional().describe('Replaces the whole list'),
        notes: placeNotes.optional(),
        visitStatus: z.enum(['PLANNED', 'VISITED']).optional(),
        location: location.nullable().optional().describe('Where the place is on the trip map; null removes it'),
        estimatedCost: estimatedCost.nullable().optional(),
      },
    },
    runWith(({ placeId, ...rest }: { placeId: string; [k: string]: unknown }) =>
      M.updatePlace(null, { id: placeId, ...rest }, ctx),
    ),
  );

  server.registerTool(
    'check_schedule_conflicts',
    {
      description:
        "The user's activities, in any of their plans, that overlap a time range. Checks Journei only: for the rest of the user's calendar, use Event Manager's check_availability when it is connected.",
      inputSchema: {
        startTime: dateTime,
        endTime: dateTime,
        excludeActivityId: z.string().optional().describe('The activity being moved, so it does not conflict with itself'),
      },
      annotations: { readOnlyHint: true },
    },
    runWith(async (args: { startTime: string; endTime: string; excludeActivityId?: string }) => {
      const { start, end } = parseRange(args.startTime, args.endTime);
      const conflicts = await findScheduleConflicts(user.id, start, end, args.excludeActivityId);
      return { free: conflicts.length === 0, conflicts };
    }),
  );

  server.registerTool(
    'create_scheduled_activity',
    {
      description:
        "Schedule a visit to a place at a given time window. Refuses and lists the overlapping activities if the time is taken, unless allowConflict is true.",
      inputSchema: {
        placeId: z.string(),
        startTime: dateTime,
        endTime: dateTime,
        travelMode: travelMode.optional(),
        travelCost: travelCost.optional(),
        notes: visitNotes.optional(),
        allowConflict,
      },
    },
    runWith(
      async ({ allowConflict, ...args }: {
        placeId: string;
        startTime: string;
        endTime: string;
        allowConflict?: boolean;
        [k: string]: unknown;
      }) => {
        const { start, end } = parseRange(args.startTime, args.endTime);
        const conflicts = await findScheduleConflicts(user.id, start, end);
        if (conflicts.length > 0 && !allowConflict) {
          return { created: false, reason: CONFLICT_REASON, conflicts };
        }
        const activity = await M.createScheduledActivity(null, args, ctx);
        return { created: true, activity, ...(conflicts.length > 0 && { overlapsWith: conflicts }) };
      },
    ),
  );

  server.registerTool(
    'update_scheduled_activity',
    {
      description:
        'Move or retime a scheduled activity, or change its notes. Only the fields you pass are changed. When the time changes, refuses on overlap unless allowConflict is true.',
      inputSchema: {
        activityId: z.string(),
        placeId: z.string().optional(),
        startTime: dateTime.optional(),
        endTime: dateTime.optional(),
        travelMode: travelMode.nullable().optional().describe('How the user gets here from the previous stop; null goes back to the default'),
        travelCost: travelCost.nullable().optional(),
        notes: visitNotes.nullable().optional().describe('Replaces the notes of this visit; null removes them. The place has its own notes, see update_place'),
        allowConflict,
      },
    },
    runWith(
      async ({ activityId, allowConflict, ...rest }: {
        activityId: string;
        startTime?: string;
        endTime?: string;
        allowConflict?: boolean;
        [k: string]: unknown;
      }) => {
        let conflicts: ScheduleConflict[] = [];
        if (rest.startTime || rest.endTime) {
          const current = await ownActivity(activityId, user.id);
          const { start, end } = parseRange(rest.startTime ?? current.startTime, rest.endTime ?? current.endTime);
          conflicts = await findScheduleConflicts(user.id, start, end, activityId);
          if (conflicts.length > 0 && !allowConflict) {
            return { updated: false, reason: CONFLICT_REASON, conflicts };
          }
        }
        const activity = await M.updateScheduledActivity(null, { id: activityId, ...rest }, ctx);
        return { updated: true, activity, ...(conflicts.length > 0 && { overlapsWith: conflicts }) };
      },
    ),
  );

  server.registerTool(
    'list_wardrobe_items',
    {
      description:
        "List what the signed-in user owns and may take on a trip: clothes, shoes, accessories, bags and electronics. Lost items are left out; pass lost=true to list those instead, with when and how they were lost.",
      inputSchema: {
        lost: z.boolean().optional().describe('true lists only what was lost, latest first. Default false'),
      },
      annotations: { readOnlyHint: true },
    },
    runWith(async ({ lost }: { lost?: boolean }) => (await Q.wardrobe(null, { lost }, ctx)).map(itemView)),
  );

  server.registerTool(
    'create_wardrobe_items',
    {
      description:
        'Add one or more items to the wardrobe, for example from a list or photos the user sent. Only add what the user really owns. An item with the same name as an existing one is skipped and returned under duplicates; send it again with allowDuplicate only if the user says it is a different one.',
      inputSchema: {
        items: z.array(newItem).min(1).max(100),
        allowDuplicate: z.boolean().optional().describe('Default false'),
      },
    },
    runWith(async ({ items, allowDuplicate }: { items: z.infer<typeof newItem>[]; allowDuplicate?: boolean }) => {
      const keyOf = (name: string) => name.trim().toLowerCase();
      const known = new Set<string>((await Q.wardrobe(null, {}, ctx)).map((i: any) => keyOf(i.name)));
      const created = [];
      const duplicates = [];
      for (const item of items) {
        if (!allowDuplicate && known.has(keyOf(item.name))) {
          duplicates.push(item.name);
          continue;
        }
        created.push(itemView(await M.createWardrobeItem(null, item, ctx)));
        known.add(keyOf(item.name));
      }
      return { created, duplicates };
    }),
  );

  server.registerTool(
    'get_wardrobe_item_photos',
    {
      description:
        "See the photos of wardrobe items, to judge colour, style and how pieces go together. Only for items with hasPhoto true. To add photos, use create_photo_upload_links.",
      inputSchema: { itemIds: z.array(z.string()).min(1).max(6).describe('Item ids from list_wardrobe_items') },
      annotations: { readOnlyHint: true },
    },
    async ({ itemIds }: { itemIds: string[] }) => {
      try {
        const content = [];
        for (const id of itemIds) {
          const item = await Q.wardrobeItem(null, { id }, ctx);
          const photo: string | null = await resolvers.WardrobeItem.photo(item);
          content.push({ type: 'text' as const, text: `${item.name} (${id})${photo ? '' : ': no photo'}` });
          if (photo) {
            content.push({ type: 'image' as const, data: photo.slice(photo.indexOf(',') + 1), mimeType: 'image/jpeg' });
          }
        }
        return { content };
      } catch (error) {
        return toError(error);
      }
    },
  );

  server.registerTool(
    'create_photo_upload_links',
    {
      description: `Add or replace photos of wardrobe items, from pictures the user sent. Needs a way to run code and reach the web; without one, ask the user to add the photos in the app. Returns one link per item, which works once within ${PHOTO_LINK_MINUTES} minutes. POST JSON {"photo", "thumbnail"} to it, both as "data:image/jpeg;base64,..." strings: photo is the whole picture, at most 1024 px on its longest side and ${MAX_PHOTO_BYTES / 1000} KB; thumbnail is a square crop of the item, 128 x 128 px, at most ${MAX_THUMBNAIL_BYTES / 1000} KB. Turn the picture upright and drop its metadata (EXIF) first. Do not replace a photo the user did not ask to change.`,
      inputSchema: { itemIds: z.array(z.string()).min(1).max(30).describe('Item ids from list_wardrobe_items') },
    },
    runWith(async ({ itemIds }: { itemIds: string[] }) => {
      const items = [];
      for (const id of new Set(itemIds)) items.push(await Q.wardrobeItem(null, { id }, ctx));
      return items.map((item) => ({
        itemId: String(item._id),
        name: item.name,
        hasPhoto: !!item.thumbnail,
        uploadUrl: publicOrigin + createPhotoLink(user, String(item._id)),
      }));
    }),
  );

  server.registerTool(
    'update_wardrobe_item',
    {
      description:
        'Update a wardrobe item. Only the fields you pass are changed. When the user lost an item, set lostOn instead of deleting it: it leaves the wardrobe, and stays with its photo and past outfits under Lost items. Set lostOn to null when it was found. When only some of several were lost, lower quantity instead.',
      inputSchema: {
        itemId: z.string().describe('Item id from list_wardrobe_items'),
        name: itemFields.name.optional(),
        type: itemFields.type.optional(),
        color: itemFields.color.nullable().optional(),
        warmth: itemFields.warmth.nullable().optional(),
        waterproof: itemFields.waterproof.optional(),
        quantity: itemFields.quantity.optional(),
        notes: itemFields.notes.nullable().optional(),
        lostOn: z
          .string()
          .nullable()
          .optional()
          .describe('Day it was lost as yyyy-MM-dd; today when the user does not say. null: found again, which clears lostNote too'),
        lostNote: z.string().nullable().optional().describe('Where or how it was lost. Only for a lost item'),
      },
    },
    runWith(async ({ itemId, ...rest }: { itemId: string; [k: string]: unknown }) =>
      itemView(await M.updateWardrobeItem(null, { id: itemId, ...rest }, ctx)),
    ),
  );

  server.registerTool(
    'get_outfit_context',
    {
      description:
        "Everything needed to choose what to wear on a trip, in one call: each day's stops with their notes, the weather there (with feels-like temperature, wind, snow and UV), the outfits already saved, and the wardrobe without lost items. An outfit item with lostOn was lost on that day: suggest a replacement on later days. weather is null more than 16 days ahead, in the past, or when no stop is on the map; then go by the usual climate and tell the user it is a guess.",
      inputSchema: {
        planId: z.string().describe('Plan id from list_plans'),
        timeZone: timeZoneName
          .optional()
          .describe("The user's own IANA time zone, which the app uses to split the trip into days. Default " + DEFAULT_TIME_ZONE),
      },
      annotations: { readOnlyHint: true },
    },
    runWith(async ({ planId, timeZone = DEFAULT_TIME_ZONE }: { planId: string; timeZone?: string }) => {
      const plan = await Q.plan(null, { id: planId }, ctx);
      if (!plan) throw new Error('Plan not found');
      const [activities, outfits, wardrobe] = await Promise.all([
        Q.scheduledActivitiesForPlan(null, { planId }, ctx),
        Q.outfitsForPlan(null, { planId }, ctx),
        Q.wardrobe(null, {}, ctx),
      ]);
      const days = await buildOutfitDays(plan, activities, timeZone);
      return {
        plan: { id: planId, title: plan.title, destinations: plan.destinations.map((d: any) => d.name) },
        timeZone,
        weatherSource: 'Open-Meteo.com',
        days: days.map((day) => ({
          ...day,
          outfits: outfits.filter((o: any) => o.date === day.date).map(outfitView),
        })),
        wardrobe: wardrobe.map(itemView),
      };
    }),
  );

  server.registerTool(
    'upsert_outfit',
    {
      description:
        "Save what the user wears and carries on one day of a plan; the app shows it on that day. Call get_outfit_context first, and use only items from the user's wardrobe. An outfit with the same date and occasion is replaced, so ask before replacing one the user did not ask to change.",
      inputSchema: {
        planId: z.string(),
        date: z.string().describe('Day of the plan as yyyy-MM-dd, from get_outfit_context'),
        occasion: z
          .string()
          .optional()
          .describe('Only when a day needs more than one outfit, e.g. "Skiing" and "Dinner". Default: the whole day'),
        itemIds: z.array(z.string()).min(1).describe('Item ids: every layer, shoes, accessories and electronics for the day'),
        note: z
          .string()
          .optional()
          .describe("One or two sentences in the user's language: why it suits the weather and scenery, and what is missing from the wardrobe"),
      },
      annotations: { idempotentHint: true },
    },
    runWith(async (args: Record<string, unknown>) => outfitView(await M.upsertOutfit(null, args, ctx))),
  );

  server.registerTool(
    'list_trip_items',
    {
      description:
        "A plan's lists: things to prepare, to buy before the trip and to buy on it, with what is done. billSplitter is the splitter in Bill Splitter that holds the trip's real spending, or null when none is connected.",
      inputSchema: { planId: z.string().describe('Plan id from list_plans') },
      annotations: { readOnlyHint: true },
    },
    runWith(async ({ planId }: { planId: string }) => {
      const [plan, items] = await Promise.all([
        Q.plan(null, { id: planId }, ctx),
        Q.tripItems(null, { planId }, ctx),
      ]);
      return {
        billSplitter: plan.splitter ? { splitterId: plan.splitter.id, url: splitterUrl(plan.splitter.id) } : null,
        items: items.map(tripItemView),
      };
    }),
  );

  server.registerTool(
    'create_trip_items',
    {
      description:
        'Add one or more things to prepare or buy for a trip. An item whose name is already in the same list is skipped and returned under duplicates; send it again with allowDuplicate only if the user wants it twice.',
      inputSchema: {
        planId: z.string(),
        items: z
          .array(
            z.object({
              list: tripItemFields.list,
              name: tripItemFields.name,
              notes: tripItemFields.notes.optional(),
              estimatedCost: estimatedCost.optional(),
            }),
          )
          .min(1)
          .max(100),
        allowDuplicate: z.boolean().optional().describe('Default false'),
      },
    },
    runWith(
      async ({ planId, items, allowDuplicate }: {
        planId: string;
        items: { list: string; name: string; notes?: string; estimatedCost?: number }[];
        allowDuplicate?: boolean;
      }) => {
        const keyOf = (item: { list: string; name: string }) => `${item.list}:${item.name.trim().toLowerCase()}`;
        const known = new Set<string>((await Q.tripItems(null, { planId }, ctx)).map(keyOf));
        const created = [];
        const duplicates = [];
        for (const item of items) {
          if (!allowDuplicate && known.has(keyOf(item))) {
            duplicates.push(item.name);
            continue;
          }
          created.push(tripItemView(await M.createTripItem(null, { planId, ...item }, ctx)));
          known.add(keyOf(item));
        }
        return { created, duplicates };
      },
    ),
  );

  server.registerTool(
    'update_trip_item',
    {
      description:
        "Change a thing to prepare or buy, or tick it off with done. Only the fields you pass are changed. To record what the user paid: add the expense with Bill Splitter's own tools to the splitter from list_trip_items, then pass its id here as billSplitterExpense, so both apps show it.",
      inputSchema: {
        itemId: z.string().describe('Item id from list_trip_items'),
        list: tripItemFields.list.optional(),
        name: tripItemFields.name.optional(),
        notes: tripItemFields.notes.nullable().optional(),
        done: z.boolean().optional(),
        estimatedCost: estimatedCost.nullable().optional(),
        billSplitterExpense: z
          .object({
            id: z.string().describe('Expense id returned by Bill Splitter'),
            personal: z.boolean().describe('True for add_personal_expense, false for add_expense'),
          })
          .nullable()
          .optional()
          .describe('What was really paid. Null disconnects it, without deleting it in Bill Splitter'),
      },
    },
    runWith(async ({ itemId, billSplitterExpense, ...rest }: { itemId: string; billSplitterExpense?: unknown; [k: string]: unknown }) =>
      tripItemView(await M.updateTripItem(null, { id: itemId, expense: billSplitterExpense, ...rest }, ctx)),
    ),
  );

  server.registerTool(
    'link_plan_to_splitter',
    {
      description:
        "Connect a plan to the splitter in Bill Splitter that holds the trip's real spending. Find or create the splitter with Bill Splitter's own tools. Refused when the plan already has another one: the user changes that in the app.",
      inputSchema: { planId: z.string(), splitterId: z.string().describe('Splitter id from Bill Splitter') },
      annotations: { idempotentHint: true },
    },
    runWith(async ({ planId, splitterId }: { planId: string; splitterId: string }) => {
      const plan = await Q.plan(null, { id: planId }, ctx);
      if (!plan) throw new Error('Plan not found');
      if (plan.splitter && plan.splitter.id !== splitterId) {
        return {
          linked: false,
          reason: 'The plan is already connected to another splitter. The user can change it in the app.',
          splitterId: plan.splitter.id,
        };
      }
      await M.setPlanSplitter(null, { planId, splitterId }, ctx);
      return { linked: true, splitterId, url: splitterUrl(splitterId) };
    }),
  );

  const deletes = { destructiveHint: true };

  server.registerTool(
    'delete_plan',
    {
      description:
        "Delete a whole plan with its places, activities, outfits and trip lists. This cannot be undone. Only when the user asked to delete this plan: call it without confirmTitle to see what would be lost, tell the user, and retry only if they agree. The wardrobe and Bill Splitter are not touched.",
      inputSchema: {
        planId: z.string().describe('Plan id from list_plans'),
        confirmTitle: z
          .string()
          .optional()
          .describe("The plan's exact title. Leave out first, and pass it only after the user agreed to lose what was listed"),
      },
      annotations: deletes,
    },
    runWith(async ({ planId, confirmTitle }: { planId: string; confirmTitle?: string }) => {
      const plan = await Plan.findOne({ _id: planId, userId: user.id });
      if (!plan) throw new Error('Plan not found');
      const placeIds = (await Place.find({ planId }).select('_id')).map((p) => p._id);
      const [activities, outfits, tripItems] = await Promise.all([
        ScheduledActivity.find({ placeId: { $in: placeIds } }),
        Outfit.countDocuments({ planId }),
        TripItem.countDocuments({ planId }),
      ]);
      const contents = {
        id: String(plan._id),
        title: plan.title,
        places: placeIds.length,
        activities: activities.length,
        outfits,
        tripItems,
      };
      if (confirmTitle?.trim() !== plan.title.trim()) {
        return {
          deleted: false,
          reason:
            "Nothing was deleted yet. This cannot be undone. Tell the user what would be lost, then retry with confirmTitle set to the plan's exact title if they agree.",
          wouldDelete: contents,
        };
      }
      await M.deletePlan(null, { id: planId }, ctx);
      return { deleted: true, plan: contents, ...calendarLeftovers(activities) };
    }),
  );

  server.registerTool(
    'delete_place',
    {
      description:
        'Delete a place from a plan. Refuses when the place is on the schedule, because its activities are deleted too, unless confirmed is true. This cannot be undone. To take it off the schedule and keep the place, use delete_scheduled_activity.',
      inputSchema: { placeId: z.string().describe('Place id from get_plan'), confirmed },
      annotations: deletes,
    },
    runWith(async ({ placeId, confirmed }: { placeId: string; confirmed?: boolean }) => {
      const place = await ownPlace(placeId, user.id);
      const activities = await ScheduledActivity.find({ placeId }).sort({ startTime: 1 });
      const contents = {
        id: String(place._id),
        name: place.name,
        notes: place.notes,
        estimatedCost: place.estimatedCost,
        location: place.location,
        activities: activities.map(activityView),
      };
      if (activities.length > 0 && !confirmed) {
        return { deleted: false, reason: NOT_CONFIRMED, wouldDelete: contents };
      }
      await M.deletePlace(null, { id: placeId }, ctx);
      return { deleted: true, place: contents, ...calendarLeftovers(activities) };
    }),
  );

  server.registerTool(
    'delete_scheduled_activity',
    {
      description: 'Take one activity off the schedule. The place stays in the plan. To change its time, use update_scheduled_activity.',
      inputSchema: { activityId: z.string().describe('Activity id from get_plan') },
      annotations: deletes,
    },
    runWith(async ({ activityId }: { activityId: string }) => {
      const activity = await ownActivity(activityId, user.id);
      await M.deleteScheduledActivity(null, { id: activityId }, ctx);
      return {
        deleted: true,
        activity: { ...activityView(activity), placeId: String(activity.placeId) },
        ...calendarLeftovers([activity]),
      };
    }),
  );

  server.registerTool(
    'delete_wardrobe_item',
    {
      description:
        "Delete something from the user's wardrobe for good, e.g. because it was sold, given away or added by mistake. For something lost, use update_wardrobe_item with lostOn instead, which keeps it on record. Refuses when outfits use it or it has a photo, because it is taken out of those outfits, past ones too, and the photo is deleted, unless confirmed is true. This cannot be undone.",
      inputSchema: { itemId: z.string().describe('Item id from list_wardrobe_items'), confirmed },
      annotations: deletes,
    },
    runWith(async ({ itemId, confirmed }: { itemId: string; confirmed?: boolean }) => {
      const item = await WardrobeItem.findOne({ _id: itemId, userId: user.id });
      if (!item) throw new Error('Wardrobe item not found');
      const outfits = await Outfit.find({ itemIds: itemId }).sort({ date: 1 });
      const contents = {
        ...itemView(item),
        usedInOutfits: outfits.map((o) => ({ id: String(o._id), date: o.date, occasion: o.occasion })),
      };
      if ((outfits.length > 0 || item.thumbnail) && !confirmed) {
        return { deleted: false, reason: NOT_CONFIRMED, wouldDelete: contents };
      }
      await M.deleteWardrobeItem(null, { id: itemId }, ctx);
      return { deleted: true, item: contents };
    }),
  );

  server.registerTool(
    'delete_wardrobe_item_photo',
    {
      description: "Delete a wardrobe item's photo and keep the item. To replace the photo, upload a new one instead. This cannot be undone.",
      inputSchema: { itemId: z.string().describe('Item id from list_wardrobe_items') },
      annotations: deletes,
    },
    runWith(async ({ itemId }: { itemId: string }) =>
      itemView(await M.removeWardrobeItemPhoto(null, { id: itemId }, ctx)),
    ),
  );

  server.registerTool(
    'delete_outfit',
    {
      description:
        'Delete the outfit of one day or occasion. The items stay in the wardrobe. To change what is worn, use upsert_outfit.',
      inputSchema: { outfitId: z.string().describe('Outfit id from get_outfit_context') },
      annotations: deletes,
    },
    runWith(async ({ outfitId }: { outfitId: string }) => {
      const outfit = await Outfit.findById(outfitId).populate('itemIds');
      await M.deleteOutfit(null, { id: outfitId }, ctx);
      return { deleted: true, outfit: outfitView(outfit) };
    }),
  );

  server.registerTool(
    'delete_trip_item',
    {
      description:
        "Delete an item from a plan's lists. When it is done or bought, tick it off with update_trip_item instead. An expense connected to it stays in Bill Splitter.",
      inputSchema: { itemId: z.string().describe('Item id from list_trip_items') },
      annotations: deletes,
    },
    runWith(async ({ itemId }: { itemId: string }) => {
      const item = await TripItem.findById(itemId);
      await M.deleteTripItem(null, { id: itemId }, ctx);
      return { deleted: true, item: tripItemView(item) };
    }),
  );
}
