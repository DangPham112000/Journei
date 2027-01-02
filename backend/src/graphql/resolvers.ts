import { getUserByClerkId } from '../auth';
import { Category } from '../models/Category';
import { Destination } from '../models/Destination';
import { Plan } from '../models/Plan';
import { Place } from '../models/Place';
import { ScheduledActivity } from '../models/ScheduledActivity';
import { Outfit } from '../models/Outfit';
import { WardrobeItem } from '../models/WardrobeItem';
import { TripItem } from '../models/TripItem';
import { WardrobePhoto } from '../models/WardrobePhoto';
import { MAX_PHOTO_BYTES, MAX_THUMBNAIL_BYTES, parseJpeg, toDataUrl } from '../photo';
import { removeActivityEvents, sessionToken, syncActivity, syncPlan } from '../calendarSync';
import { eventUrl, findConflicts, logEventManagerFailure, type CalendarEvent } from '../eventManager';
import { createSplitter, getSpending, listSplitters, splitterUrl } from '../billSplitter';
import { localTime } from '../outfitContext';
import { removeItemCost, saveItemCost } from '../tripCosts';
import { isTripEvent } from '../tripEvent';
import dotenv from 'dotenv';
dotenv.config();

const requireAuth = (resolver: any) => async (parent: any, args: any, context: any, info: any) => {
  if (!context.user) throw new Error('Not authenticated');
  return resolver(parent, args, context, info);
};

const toCalendarEvents = (events: CalendarEvent[]) =>
  events.map((e) => ({ ...e, url: eventUrl(e.id) }));

/**
 * Event Manager events overlapping a range, other than the plan's own trip event; empty without a
 * session token or on failure.
 */
async function calendarConflicts(
  context: any,
  startTime: string,
  endTime: string,
  { excludeEventId, planId }: { excludeEventId?: string; planId?: unknown },
) {
  const token = sessionToken(context);
  if (!token) return [];
  try {
    const events = await findConflicts(token, startTime, endTime, excludeEventId);
    if (!events.length || !planId) return toCalendarEvents(events);
    const plan = await Plan.findOne({ _id: planId, userId: context.user.id });
    return toCalendarEvents(plan ? events.filter((e) => !isTripEvent(e, plan)) : events);
  } catch (error) {
    logEventManagerFailure(error, 'checking conflicts');
    return [];
  }
}

/** Activities of the given places, with their calendar links, before they are deleted. */
const activitiesOfPlaces = (placeIds: unknown[]) =>
  ScheduledActivity.find({ placeId: { $in: placeIds } }).select('calendarEvent');

const requireOwnPlan = async (planId: unknown, context: any) => {
  const plan = await Plan.findById(planId);
  if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');
  return plan;
};

const requireOwnItem = async (id: string, context: any) => {
  const item = await WardrobeItem.findOne({ _id: id, userId: context.user.id });
  if (!item) throw new Error('Wardrobe item not found');
  return item;
};

/** An item of a trip's lists, and the user's own plan it is in. */
const requireOwnTripItem = async (id: string, context: any) => {
  const item = await TripItem.findById(id);
  if (!item) throw new Error('Item not found');
  return { item, plan: await requireOwnPlan(item.planId, context) };
};

/** Bill Splitter is called with the user's session token, which MCP requests do not have. */
const requireBrowserToken = (context: any) => {
  const token = sessionToken(context);
  if (!token) throw new Error('Bill Splitter needs a signed-in browser session');
  return token;
};

/** An item needs the plan's splitter before it can have an expense. */
const requireSplitter = (plan: { splitter?: { id: string } | null }) => {
  if (!plan.splitter) throw new Error('Connect the plan to Bill Splitter first');
  return plan.splitter.id;
};

const OBJECT_ID = /^[0-9a-f]{24}$/i;

/** Check an expense an item is about to be connected to. */
async function checkExpense(expense: { id: string; personal: boolean }, item: any, plan: any, context: any) {
  const splitterId = requireSplitter(plan);
  if (!OBJECT_ID.test(expense.id)) throw new Error('That is not a Bill Splitter expense id');
  if (await TripItem.exists({ planId: plan._id, _id: { $ne: item._id }, 'expense.id': expense.id })) {
    throw new Error('That expense already belongs to another item');
  }
  // Without a token (an agent) it cannot be looked up; one that is not there shows as deleted.
  const token = sessionToken(context);
  if (!token) return;
  const { expenses } = await getSpending(token, splitterId);
  if (!expenses.some((e) => e.id === expense.id && e.personal === expense.personal)) {
    throw new Error("That expense is not in the plan's splitter");
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The UTC start of a day written as yyyy-MM-dd. */
function parseDay(value: string, field: string) {
  const day = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(day.getTime()) || !day.toISOString().startsWith(value)) {
    throw new Error(`${field} must be a real day written as yyyy-MM-dd`);
  }
  return day;
}

/** Plan dates are instants, so the user's time zone can put a day one off the UTC date. */
function checkPlanDay(date: string, plan: { startDate: Date; endDate: Date }) {
  const day = parseDay(date, 'date');
  if (day.getTime() < plan.startDate.getTime() - DAY_MS || day.getTime() > plan.endDate.getTime() + DAY_MS) {
    throw new Error("date must be within the plan's dates");
  }
}

export const resolvers = {
  Query: {
    hello: () => 'Hello from GraphQL!',
    me: async (_: any, __: any, context: any) => {
      if (!context.user) {
        return null;
      }
      return await getUserByClerkId(context.user.id);
    },

    categories: async () => {
      return await Category.find().sort({ name: 1 });
    },

    destinations: async () => {
      return await Destination.find().sort({ name: 1 });
    },

    myPlans: requireAuth(async (_: any, __: any, context: any) => {
      return await Plan.find({ userId: context.user.id })
        .populate('destinations')
        .sort({ startDate: 1 });
    }),

    plan: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const plan = await Plan.findById(id).populate('destinations');
      if (!plan) return null;
      if (plan.userId.toString() !== context.user.id) {
         throw new Error('Not authorized to view this plan');
      }
      return plan;
    }),

    placesForPlan: requireAuth(async (_: any, { planId }: { planId: string }, context: any) => {
      const plan = await Plan.findById(planId);
      if (!plan || plan.userId.toString() !== context.user.id) {
         throw new Error('Not authorized');
      }
      return await Place.find({ planId })
        .populate('destinationId')
        .populate('categoryId')
        .sort({ createdAt: -1 });
    }),

    recommendedPlaces: requireAuth(async (_: any, { destinationId }: { destinationId: string }) => {
      // Find all places globally for this destination
      return await Place.find({ destinationId })
        .populate('destinationId')
        .populate('categoryId')
        .sort({ createdAt: -1 });
    }),

    scheduledActivitiesForPlan: requireAuth(async (_: any, { planId }: { planId: string }, context: any) => {
      const plan = await Plan.findById(planId);
      if (!plan || plan.userId.toString() !== context.user.id) {
         throw new Error('Not authorized');
      }
      const places = await Place.find({ planId }).select('_id');
      const placeIds = places.map(p => p._id);

      return await ScheduledActivity.find({ placeId: { $in: placeIds } })
        .populate({
           path: 'placeId',
           populate: [{ path: 'destinationId' }, { path: 'categoryId' }]
        })
        .sort({ startTime: 1 });
    }),

    wardrobe: requireAuth(async (_: any, { lost }: { lost?: boolean | null }, context: any) => {
      const userId = context.user.id;
      if (lost) return await WardrobeItem.find({ userId, lostOn: { $ne: null } }).sort({ lostOn: -1, name: 1 });
      return await WardrobeItem.find({ userId, lostOn: null }).sort({ type: 1, name: 1 });
    }),

    wardrobeItem: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      return await requireOwnItem(id, context);
    }),

    outfitsForPlan: requireAuth(async (_: any, { planId }: { planId: string }, context: any) => {
      await requireOwnPlan(planId, context);
      return await Outfit.find({ planId }).populate('itemIds').sort({ date: 1, createdAt: 1 });
    }),

    tripItems: requireAuth(async (_: any, { planId }: { planId: string }, context: any) => {
      await requireOwnPlan(planId, context);
      return await TripItem.find({ planId }).sort({ createdAt: 1, _id: 1 });
    }),

    tripSpending: requireAuth(async (_: any, { planId }: { planId: string }, context: any) => {
      const plan = await requireOwnPlan(planId, context);
      if (!plan.splitter) return null;
      return await getSpending(requireBrowserToken(context), plan.splitter.id);
    }),

    splitters: requireAuth(async (_: any, __: any, context: any) => {
      return await listSplitters(requireBrowserToken(context));
    }),

    calendarConflicts: requireAuth(async (_: any, args: any, context: any) => {
      let excludeEventId: string | undefined;
      if (args.excludeActivityId) {
        const activity = await ScheduledActivity.findById(args.excludeActivityId);
        excludeEventId = activity?.calendarEvent?.id;
      }
      return calendarConflicts(context, args.startTime, args.endTime, {
        excludeEventId,
        planId: args.planId,
      });
    }),
  },

  Plan: {
    id: (parent: any) => parent._id || parent.id,
    calendarSync: (parent: any) => !!parent.calendarSync,
    otherCosts: (parent: any) => parent.otherCosts ?? [],
    splitter: (parent: any) =>
      parent.splitter?.id
        ? { app: parent.splitter.app, id: parent.splitter.id, url: splitterUrl(parent.splitter.id) }
        : null,
    // A Date would be serialized as milliseconds ("1793491200000"), which the browser cannot parse.
    startDate: (parent: any) => new Date(parent.startDate).toISOString(),
    endDate: (parent: any) => new Date(parent.endDate).toISOString(),
  },

  Place: {
    id: (parent: any) => parent._id || parent.id,
    destination: (parent: any) => parent.destinationId,
    category: (parent: any) => parent.categoryId,
  },

  WardrobeItem: {
    id: (parent: any) => parent._id || parent.id,
    photo: async (parent: any) => {
      if (!parent.thumbnail) return null;
      const photo = await WardrobePhoto.findOne({ itemId: parent._id });
      return photo ? toDataUrl(photo.data) : null;
    },
  },

  TripItem: {
    id: (parent: any) => parent._id || parent.id,
  },

  Outfit: {
    id: (parent: any) => parent._id || parent.id,
    items: (parent: any) => parent.itemIds,
  },

  ScheduledActivity: {
    id: (parent: any) => parent._id || parent.id,
    place: (parent: any) => parent.placeId,
    startTime: (parent: any) => parent.startTime.toISOString(),
    endTime: (parent: any) => parent.endTime.toISOString(),
    calendarEvent: (parent: any) =>
      parent.calendarEvent?.id
        ? { app: parent.calendarEvent.app, id: parent.calendarEvent.id, url: eventUrl(parent.calendarEvent.id) }
        : null,
    calendarConflicts: (parent: any, _: any, context: any) =>
      calendarConflicts(
        context,
        parent.startTime.toISOString(),
        parent.endTime.toISOString(),
        { excludeEventId: parent.calendarEvent?.id, planId: parent.placeId?.planId },
      ),
  },

  Mutation: {
    createCategory: requireAuth(async (_: any, { name }: { name: string }) => {
      const existing = await Category.findOne({ name });
      if (existing) return existing;
      return await Category.create({ name });
    }),

    createDestination: requireAuth(async (_: any, { name }: { name: string }) => {
      const existing = await Destination.findOne({ name });
      if (existing) return existing;
      return await Destination.create({ name });
    }),

    createPlan: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await Plan.create({
        title: args.title,
        startDate: args.startDate,
        endDate: args.endDate,
        destinations: args.destinationIds,
        userId: context.user.id,
      });
      return await Plan.findById(plan._id).populate('destinations');
    }),

    updatePlan: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await Plan.findById(args.id);
      if (!plan) throw new Error('Plan not found');
      if (plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      const titleChanged = !!args.title && args.title !== plan.title;
      if (args.title) plan.title = args.title;
      if (args.startDate) plan.startDate = args.startDate;
      if (args.endDate) plan.endDate = args.endDate;
      if (args.destinationIds) plan.destinations = args.destinationIds;
      if (args.otherCosts) plan.otherCosts = args.otherCosts;

      await plan.save();
      // The plan's title is in each event's description.
      if (titleChanged && plan.calendarSync) await syncPlan(plan._id, sessionToken(context));
      return await Plan.findById(plan._id).populate('destinations');
    }),

    deletePlan: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const plan = await Plan.findById(id);
      if (!plan) throw new Error('Plan not found');
      if (plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      // delete all places and activities related to this plan
      const places = await Place.find({ planId: id });
      const placeIds = places.map(p => p._id);
      await removeActivityEvents(await activitiesOfPlaces(placeIds), sessionToken(context));
      await ScheduledActivity.deleteMany({ placeId: { $in: placeIds } });
      await Place.deleteMany({ planId: id });
      await Outfit.deleteMany({ planId: id });
      await TripItem.deleteMany({ planId: id });
      await Plan.findByIdAndDelete(id);
      return true;
    }),

    setPlanCalendarSync: requireAuth(async (_: any, { planId, enabled }: { planId: string; enabled: boolean }, context: any) => {
      const plan = await Plan.findById(planId);
      if (!plan) throw new Error('Plan not found');
      if (plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      const token = sessionToken(context);
      if (!token) throw new Error('Calendar sync needs a signed-in browser session');
      plan.calendarSync = enabled;
      await plan.save();
      const failed = await syncPlan(plan._id, token);
      if (failed) throw new Error(`${failed} activities could not be synced with Event Manager. Try again later.`);
      return await Plan.findById(plan._id).populate('destinations');
    }),

    createPlace: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await Plan.findById(args.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      const place = await Place.create({
        name: args.name,
        planId: args.planId,
        destinationId: args.destinationId,
        categoryId: args.categoryId,
        priceRange: args.priceRange,
        reviewLinks: args.reviewLinks || [],
        notes: args.notes,
        visitStatus: 'PLANNED',
        location: args.location ?? null,
        estimatedCost: args.estimatedCost ?? null,
      });

      return await Place.findById(place._id)
        .populate('destinationId')
        .populate('categoryId');
    }),

    updatePlace: requireAuth(async (_: any, args: any, context: any) => {
      const place = await Place.findById(args.id);
      if (!place) throw new Error('Place not found');
      const plan = await Plan.findById(place.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      if (args.name !== undefined) place.name = args.name;
      if (args.categoryId !== undefined) place.categoryId = args.categoryId;
      if (args.priceRange !== undefined) place.priceRange = args.priceRange;
      if (args.reviewLinks !== undefined) place.reviewLinks = args.reviewLinks;
      if (args.notes !== undefined) place.notes = args.notes;
      if (args.visitStatus !== undefined) place.visitStatus = args.visitStatus;
      if (args.location !== undefined) place.location = args.location;
      if (args.estimatedCost !== undefined) place.estimatedCost = args.estimatedCost;
      const nameChanged = place.isModified('name');

      await place.save();
      // The place's name is its activities' event title.
      if (nameChanged && plan.calendarSync) {
        const activities = await ScheduledActivity.find({ placeId: place._id }).select('_id');
        for (const activity of activities) await syncActivity(activity._id, sessionToken(context));
      }
      return await Place.findById(place._id)
        .populate('destinationId')
        .populate('categoryId');
    }),

    deletePlace: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const place = await Place.findById(id);
      if (!place) throw new Error('Place not found');
      const plan = await Plan.findById(place.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      await removeActivityEvents(await activitiesOfPlaces([id]), sessionToken(context));
      await ScheduledActivity.deleteMany({ placeId: id });
      await Place.findByIdAndDelete(id);
      return true;
    }),

    createScheduledActivity: requireAuth(async (_: any, args: any, context: any) => {
      const place = await Place.findById(args.placeId);
      if (!place) throw new Error('Place not found');
      const plan = await Plan.findById(place.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      const activity = await ScheduledActivity.create({
        placeId: args.placeId,
        startTime: args.startTime,
        endTime: args.endTime,
        travelMode: args.travelMode ?? null,
        travelCost: args.travelCost ?? null,
        notes: args.notes?.trim() || null,
      });
      await syncActivity(activity._id, sessionToken(context));

      return await ScheduledActivity.findById(activity._id)
        .populate({
           path: 'placeId',
           populate: [{ path: 'destinationId' }, { path: 'categoryId' }]
        });
    }),

    updateScheduledActivity: requireAuth(async (_: any, args: any, context: any) => {
      const activity = await ScheduledActivity.findById(args.id);
      if (!activity) throw new Error('Activity not found');

      // Check authorization
      const place = await Place.findById(activity.placeId);
      if (!place) throw new Error('Place not found');
      const plan = await Plan.findById(place.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      if (args.placeId !== undefined) {
         // Also verify the new place belongs to the same user
         const newPlace = await Place.findById(args.placeId);
         if (!newPlace) throw new Error('New place not found');
         const newPlan = await Plan.findById(newPlace.planId);
         if (!newPlan || newPlan.userId.toString() !== context.user.id) throw new Error('Not authorized');
         activity.placeId = args.placeId;
      }

      if (args.startTime) activity.startTime = args.startTime;
      if (args.endTime) activity.endTime = args.endTime;
      if (args.travelMode !== undefined) activity.travelMode = args.travelMode;
      if (args.travelCost !== undefined) activity.travelCost = args.travelCost;
      if (args.notes !== undefined) activity.notes = args.notes?.trim() || null;

      await activity.save();
      await syncActivity(activity._id, sessionToken(context));
      return await ScheduledActivity.findById(activity._id)
        .populate({
           path: 'placeId',
           populate: [{ path: 'destinationId' }, { path: 'categoryId' }]
        });
    }),

    deleteScheduledActivity: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const activity = await ScheduledActivity.findById(id);
      if (!activity) throw new Error('Activity not found');

      const place = await Place.findById(activity.placeId);
      if (!place) throw new Error('Place not found');
      const plan = await Plan.findById(place.planId);
      if (!plan || plan.userId.toString() !== context.user.id) throw new Error('Not authorized');

      await removeActivityEvents([activity], sessionToken(context));
      await ScheduledActivity.findByIdAndDelete(id);
      return true;
    }),

    createWardrobeItem: requireAuth(async (_: any, args: any, context: any) => {
      return await WardrobeItem.create({
        userId: context.user.id,
        name: args.name,
        type: args.type,
        color: args.color ?? null,
        warmth: args.warmth ?? null,
        waterproof: args.waterproof ?? false,
        quantity: args.quantity ?? 1,
        notes: args.notes ?? null,
      });
    }),

    updateWardrobeItem: requireAuth(async (_: any, args: any, context: any) => {
      const item = await requireOwnItem(args.id, context);
      // Null clears an optional field, and leaves a required one as it is.
      if (args.name != null) item.name = args.name;
      if (args.type != null) item.type = args.type;
      if (args.waterproof != null) item.waterproof = args.waterproof;
      if (args.quantity != null) item.quantity = args.quantity;
      if (args.color !== undefined) item.color = args.color;
      if (args.warmth !== undefined) item.warmth = args.warmth;
      if (args.notes !== undefined) item.notes = args.notes;
      if (args.lostOn !== undefined) {
        if (args.lostOn !== null) parseDay(args.lostOn, 'lostOn');
        item.lostOn = args.lostOn;
        if (args.lostOn === null) item.lostNote = null;
      }
      if (args.lostNote != null && !item.lostOn) throw new Error('Only a lost item has a lostNote. Set lostOn too');
      if (args.lostNote !== undefined) item.lostNote = args.lostNote;
      return await item.save();
    }),

    setWardrobeItemPhoto: requireAuth(async (_: any, args: any, context: any) => {
      const item = await requireOwnItem(args.id, context);
      const data = parseJpeg(args.photo, 'photo', MAX_PHOTO_BYTES);
      const thumbnail = toDataUrl(parseJpeg(args.thumbnail, 'thumbnail', MAX_THUMBNAIL_BYTES));
      await WardrobePhoto.updateOne({ itemId: item._id }, { $set: { data } }, { upsert: true });
      item.thumbnail = thumbnail;
      return await item.save();
    }),

    removeWardrobeItemPhoto: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const item = await requireOwnItem(id, context);
      await WardrobePhoto.deleteOne({ itemId: item._id });
      item.thumbnail = null;
      return await item.save();
    }),

    deleteWardrobeItem: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const item = await requireOwnItem(id, context);
      await Outfit.updateMany({ itemIds: item._id }, { $pull: { itemIds: item._id } });
      await WardrobePhoto.deleteOne({ itemId: item._id });
      await item.deleteOne();
      return true;
    }),

    upsertOutfit: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await requireOwnPlan(args.planId, context);
      checkPlanDay(args.date, plan);
      const itemIds = [...new Set<string>(args.itemIds)];
      if (itemIds.length === 0) throw new Error('Choose at least one item');
      const owned = await WardrobeItem.find({ _id: { $in: itemIds }, userId: context.user.id });
      if (owned.length !== itemIds.length) throw new Error('Some items are not in your wardrobe');
      // Days up to the loss may still show what was worn.
      const lost = owned.filter((i) => i.lostOn && i.lostOn < args.date);
      if (lost.length > 0) {
        throw new Error(`Lost before this day: ${lost.map((i) => i.name).join(', ')}. Leave it out of the outfit`);
      }

      return await Outfit.findOneAndUpdate(
        { planId: plan._id, date: args.date, occasion: (args.occasion ?? '').trim() },
        { $set: { itemIds, note: args.note ?? null } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
      ).populate('itemIds');
    }),

    deleteOutfit: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const outfit = await Outfit.findById(id);
      if (!outfit) throw new Error('Outfit not found');
      await requireOwnPlan(outfit.planId, context);
      await outfit.deleteOne();
      return true;
    }),

    createTripItem: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await requireOwnPlan(args.planId, context);
      return await TripItem.create({
        planId: plan._id,
        list: args.list,
        name: args.name,
        notes: args.notes ?? null,
        estimatedCost: args.estimatedCost ?? null,
      });
    }),

    updateTripItem: requireAuth(async (_: any, args: any, context: any) => {
      const { item, plan } = await requireOwnTripItem(args.id, context);
      // Null clears an optional field, and leaves a required one as it is.
      if (args.list != null) item.list = args.list;
      if (args.name != null) item.name = args.name;
      if (args.done != null) item.done = args.done;
      if (args.notes !== undefined) item.notes = args.notes;
      if (args.estimatedCost !== undefined) item.estimatedCost = args.estimatedCost;
      if (args.expense) {
        await checkExpense(args.expense, item, plan, context);
        item.expense = { app: 'bill-splitter', id: args.expense.id, personal: args.expense.personal };
      } else if (args.expense === null) {
        item.expense = null;
      }
      return await item.save();
    }),

    deleteTripItem: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const { item } = await requireOwnTripItem(id, context);
      await item.deleteOne();
      return true;
    }),

    setTripItemCost: requireAuth(async (_: any, args: any, context: any) => {
      const { item, plan } = await requireOwnTripItem(args.id, context);
      requireSplitter(plan);
      if (!(args.amount > 0)) throw new Error('The amount must be more than 0');
      const currency = args.currency.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(currency)) throw new Error('currency must be a code such as VND or CNY');
      await saveItemCost(item, plan, requireBrowserToken(context), {
        amount: args.amount,
        currency,
        personal: args.personal,
        date: args.date ?? undefined,
      });
      return await TripItem.findById(item._id);
    }),

    removeTripItemCost: requireAuth(async (_: any, { id }: { id: string }, context: any) => {
      const { item } = await requireOwnTripItem(id, context);
      await removeItemCost(item, requireBrowserToken(context));
      return await TripItem.findById(item._id);
    }),

    setPlanSplitter: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await requireOwnPlan(args.planId, context);
      const splitterId: string | null = args.splitterId ?? null;
      if (splitterId && !OBJECT_ID.test(splitterId)) throw new Error('That is not a Bill Splitter splitter id');
      const token = sessionToken(context);
      // An agent has no token, so its link is only checked when Bill Splitter is read.
      if (splitterId && token) await getSpending(token, splitterId);
      if ((plan.splitter?.id ?? null) !== splitterId) {
        plan.splitter = splitterId ? { app: 'bill-splitter', id: splitterId } : null;
        await plan.save();
        await TripItem.updateMany({ planId: plan._id }, { $set: { expense: null, expenseRequest: null } });
      }
      return await Plan.findById(plan._id).populate('destinations');
    }),

    createPlanSplitter: requireAuth(async (_: any, args: any, context: any) => {
      const plan = await requireOwnPlan(args.planId, context);
      if (plan.splitter) throw new Error('The plan is already connected to a splitter');
      const token = requireBrowserToken(context);
      const timeZone = args.timeZone || 'Asia/Ho_Chi_Minh';
      const user = await getUserByClerkId(context.user.id);
      const id = await createSplitter(token, {
        name: plan.title.slice(0, 100),
        startDate: localTime(plan.startDate, timeZone).day,
        endDate: localTime(plan.endDate, timeZone).day,
        adminName: (user?.name ?? 'Me').slice(0, 50),
      });
      plan.splitter = { app: 'bill-splitter', id };
      await plan.save();
      return await Plan.findById(plan._id).populate('destinations');
    }),
  },
};
