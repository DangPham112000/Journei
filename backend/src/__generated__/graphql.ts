import { GraphQLResolveInfo } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

/** An event in the user's Event Manager calendar. */
export type CalendarEvent = {
  __typename?: 'CalendarEvent';
  endTime: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  startTime: Scalars['String']['output'];
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

/** A reference to an event in another app of the ecosystem. Only the id is stored, never a copy. */
export type CalendarEventLink = {
  __typename?: 'CalendarEventLink';
  app: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  url: Scalars['String']['output'];
};

export type Category = {
  __typename?: 'Category';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type Destination = {
  __typename?: 'Destination';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

/**
 * An estimated cost of the trip that belongs to no place, such as flights. Every cost in Journei is an
 * estimate per person in VND; what was really spent belongs in Bill Splitter.
 */
export type EstimatedCost = {
  __typename?: 'EstimatedCost';
  amount: Scalars['Float']['output'];
  name: Scalars['String']['output'];
};

export type EstimatedCostInput = {
  amount: Scalars['Float']['input'];
  name: Scalars['String']['input'];
};

export type MoneyAmount = {
  __typename?: 'MoneyAmount';
  /** As people write it, e.g. 12.5. */
  amount: Scalars['Float']['output'];
  /** ISO 4217 code. */
  currency: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createCategory: Category;
  createDestination: Destination;
  createPlace: Place;
  createPlan: Plan;
  /** Create a splitter with the plan's title and dates, and connect the plan to it. */
  createPlanSplitter: Plan;
  createScheduledActivity: ScheduledActivity;
  createTripItem: TripItem;
  createWardrobeItem: WardrobeItem;
  deleteOutfit: Scalars['Boolean']['output'];
  deletePlace: Scalars['Boolean']['output'];
  deletePlan: Scalars['Boolean']['output'];
  deleteScheduledActivity: Scalars['Boolean']['output'];
  /** Its expense, if any, stays in Bill Splitter. */
  deleteTripItem: Scalars['Boolean']['output'];
  /** Also takes the item out of every outfit. To keep a lost item on record, set lostOn instead. */
  deleteWardrobeItem: Scalars['Boolean']['output'];
  /** Delete the item's expense in Bill Splitter. */
  removeTripItemCost: TripItem;
  removeWardrobeItemPhoto: WardrobeItem;
  /**
   * Turn copying the plan's activities to the Event Manager calendar on or off. Turning it on (again)
   * creates or updates every activity's event; turning it off deletes them.
   */
  setPlanCalendarSync: Plan;
  /**
   * Connect the plan to one of the user's splitters, or disconnect it with null. Leaving a splitter
   * also disconnects the items' expenses; nothing is deleted in Bill Splitter.
   */
  setPlanSplitter: Plan;
  /**
   * Save what the user paid for an item in Bill Splitter and tick it off. An item that has an expense
   * gets it changed.
   */
  setTripItemCost: TripItem;
  /** Adds or replaces the item's photo. Both are JPEG data URLs of the same picture. */
  setWardrobeItemPhoto: WardrobeItem;
  updatePlace: Place;
  updatePlan: Plan;
  updateScheduledActivity: ScheduledActivity;
  updateTripItem: TripItem;
  updateWardrobeItem: WardrobeItem;
  /** Creates the outfit of a day and occasion, or replaces it when there is one. */
  upsertOutfit: Outfit;
};


export type MutationCreateCategoryArgs = {
  name: Scalars['String']['input'];
};


export type MutationCreateDestinationArgs = {
  name: Scalars['String']['input'];
};


export type MutationCreatePlaceArgs = {
  categoryId: Scalars['ID']['input'];
  destinationId: Scalars['ID']['input'];
  estimatedCost?: InputMaybe<Scalars['Float']['input']>;
  location?: InputMaybe<PlaceLocationInput>;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['ID']['input'];
  priceRange?: InputMaybe<Scalars['String']['input']>;
  reviewLinks?: InputMaybe<Array<Scalars['String']['input']>>;
};


export type MutationCreatePlanArgs = {
  destinationIds: Array<Scalars['ID']['input']>;
  endDate: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreatePlanSplitterArgs = {
  planId: Scalars['ID']['input'];
  timeZone?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateScheduledActivityArgs = {
  endTime: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  placeId: Scalars['ID']['input'];
  startTime: Scalars['String']['input'];
  travelCost?: InputMaybe<Scalars['Float']['input']>;
  travelMode?: InputMaybe<TravelMode>;
};


export type MutationCreateTripItemArgs = {
  estimatedCost?: InputMaybe<Scalars['Float']['input']>;
  list: TripList;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['ID']['input'];
};


export type MutationCreateWardrobeItemArgs = {
  color?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  quantity?: InputMaybe<Scalars['Int']['input']>;
  type: WardrobeItemType;
  warmth?: InputMaybe<Warmth>;
  waterproof?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationDeleteOutfitArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePlaceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePlanArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteScheduledActivityArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteTripItemArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteWardrobeItemArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRemoveTripItemCostArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRemoveWardrobeItemPhotoArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSetPlanCalendarSyncArgs = {
  enabled: Scalars['Boolean']['input'];
  planId: Scalars['ID']['input'];
};


export type MutationSetPlanSplitterArgs = {
  planId: Scalars['ID']['input'];
  splitterId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationSetTripItemCostArgs = {
  amount: Scalars['Float']['input'];
  currency: Scalars['String']['input'];
  date?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  personal: Scalars['Boolean']['input'];
};


export type MutationSetWardrobeItemPhotoArgs = {
  id: Scalars['ID']['input'];
  photo: Scalars['String']['input'];
  thumbnail: Scalars['String']['input'];
};


export type MutationUpdatePlaceArgs = {
  categoryId?: InputMaybe<Scalars['ID']['input']>;
  estimatedCost?: InputMaybe<Scalars['Float']['input']>;
  id: Scalars['ID']['input'];
  location?: InputMaybe<PlaceLocationInput>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  priceRange?: InputMaybe<Scalars['String']['input']>;
  reviewLinks?: InputMaybe<Array<Scalars['String']['input']>>;
  visitStatus?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdatePlanArgs = {
  destinationIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  otherCosts?: InputMaybe<Array<EstimatedCostInput>>;
  startDate?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateScheduledActivityArgs = {
  endTime?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  placeId?: InputMaybe<Scalars['ID']['input']>;
  startTime?: InputMaybe<Scalars['String']['input']>;
  travelCost?: InputMaybe<Scalars['Float']['input']>;
  travelMode?: InputMaybe<TravelMode>;
};


export type MutationUpdateTripItemArgs = {
  done?: InputMaybe<Scalars['Boolean']['input']>;
  estimatedCost?: InputMaybe<Scalars['Float']['input']>;
  expense?: InputMaybe<TripItemExpenseInput>;
  id: Scalars['ID']['input'];
  list?: InputMaybe<TripList>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateWardrobeItemArgs = {
  color?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  lostNote?: InputMaybe<Scalars['String']['input']>;
  lostOn?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  quantity?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<WardrobeItemType>;
  warmth?: InputMaybe<Warmth>;
  waterproof?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationUpsertOutfitArgs = {
  date: Scalars['String']['input'];
  itemIds: Array<Scalars['ID']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  occasion?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['ID']['input'];
};

/** What the user wears and carries on one day of a plan. */
export type Outfit = {
  __typename?: 'Outfit';
  /** yyyy-MM-dd */
  date: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  items: Array<WardrobeItem>;
  /** Why these items suit the day. */
  note?: Maybe<Scalars['String']['output']>;
  /** Tells outfits of the same day apart, e.g. Skiing. Empty for the whole day. */
  occasion: Scalars['String']['output'];
  planId: Scalars['ID']['output'];
};

export type Place = {
  __typename?: 'Place';
  category: Category;
  destination: Destination;
  /** Estimated cost per person in VND; null when unknown. Counted once, however often it is visited. */
  estimatedCost?: Maybe<Scalars['Float']['output']>;
  id: Scalars['ID']['output'];
  /** Null until the place has been found on the map. */
  location?: Maybe<PlaceLocation>;
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  planId: Scalars['ID']['output'];
  priceRange?: Maybe<Scalars['String']['output']>;
  reviewLinks: Array<Scalars['String']['output']>;
  visitStatus: Scalars['String']['output'];
};

/** Where a place is on the map. */
export type PlaceLocation = {
  __typename?: 'PlaceLocation';
  address?: Maybe<Scalars['String']['output']>;
  /** Google Maps place id, when the location came from a Google search. */
  googlePlaceId?: Maybe<Scalars['String']['output']>;
  lat: Scalars['Float']['output'];
  lng: Scalars['Float']['output'];
};

export type PlaceLocationInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  googlePlaceId?: InputMaybe<Scalars['String']['input']>;
  lat: Scalars['Float']['input'];
  lng: Scalars['Float']['input'];
};

export type Plan = {
  __typename?: 'Plan';
  /** Whether the plan's activities are copied to the owner's Event Manager calendar. */
  calendarSync: Scalars['Boolean']['output'];
  destinations: Array<Destination>;
  endDate: Scalars['String']['output'];
  googleEventId?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  otherCosts: Array<EstimatedCost>;
  /** Where the trip's real spending is, in Bill Splitter; null until the user connects one. */
  splitter?: Maybe<SplitterLink>;
  startDate: Scalars['String']['output'];
  title: Scalars['String']['output'];
  /** Clerk user id of the owner. */
  userId: Scalars['ID']['output'];
};

export type Query = {
  __typename?: 'Query';
  /**
   * The user's joined Event Manager events overlapping a time range, skipping the event of
   * excludeActivityId (the activity being moved) and, with planId, an event that spans that whole
   * trip. Empty when Event Manager cannot be reached.
   */
  calendarConflicts: Array<CalendarEvent>;
  categories: Array<Category>;
  destinations: Array<Destination>;
  hello: Scalars['String']['output'];
  me?: Maybe<User>;
  myPlans: Array<Plan>;
  outfitsForPlan: Array<Outfit>;
  placesForPlan: Array<Place>;
  plan?: Maybe<Plan>;
  recommendedPlaces: Array<Place>;
  scheduledActivitiesForPlan: Array<ScheduledActivity>;
  /** The user's splitters in Bill Splitter, newest first. */
  splitters: Array<SplitterOption>;
  /** The plan's lists of things to prepare and to buy, oldest first. */
  tripItems: Array<TripItem>;
  /** Null when the plan has no splitter. Fails when Bill Splitter cannot be reached. */
  tripSpending?: Maybe<TripSpending>;
  /** What the signed-in user has in the wardrobe, or with lost: true what was lost, latest first. */
  wardrobe: Array<WardrobeItem>;
  wardrobeItem: WardrobeItem;
};


export type QueryCalendarConflictsArgs = {
  endTime: Scalars['String']['input'];
  excludeActivityId?: InputMaybe<Scalars['ID']['input']>;
  planId?: InputMaybe<Scalars['ID']['input']>;
  startTime: Scalars['String']['input'];
};


export type QueryOutfitsForPlanArgs = {
  planId: Scalars['ID']['input'];
};


export type QueryPlacesForPlanArgs = {
  planId: Scalars['ID']['input'];
};


export type QueryPlanArgs = {
  id: Scalars['ID']['input'];
};


export type QueryRecommendedPlacesArgs = {
  destinationId: Scalars['ID']['input'];
};


export type QueryScheduledActivitiesForPlanArgs = {
  planId: Scalars['ID']['input'];
};


export type QueryTripItemsArgs = {
  planId: Scalars['ID']['input'];
};


export type QueryTripSpendingArgs = {
  planId: Scalars['ID']['input'];
};


export type QueryWardrobeArgs = {
  lost?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryWardrobeItemArgs = {
  id: Scalars['ID']['input'];
};

export type ScheduledActivity = {
  __typename?: 'ScheduledActivity';
  /**
   * The user's joined Event Manager events that overlap this activity, other than its own event
   * and an event that spans the whole trip.
   * Empty when Event Manager cannot be reached.
   */
  calendarConflicts: Array<CalendarEvent>;
  /** The activity's event in Event Manager, or null when it is not on the calendar. */
  calendarEvent?: Maybe<CalendarEventLink>;
  endTime: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** Notes about this visit only. Place.notes is about the place and shows on every visit. */
  notes?: Maybe<Scalars['String']['output']>;
  place: Place;
  startTime: Scalars['String']['output'];
  /** Estimated cost per person in VND of getting here (taxi, train ticket); null when unknown. */
  travelCost?: Maybe<Scalars['Float']['output']>;
  /** How the traveller gets here from the previous stop. Null: walking when it is near, else driving. */
  travelMode?: Maybe<TravelMode>;
};

/** A reference to a splitter in Bill Splitter. Only the id is stored, never a copy. */
export type SplitterLink = {
  __typename?: 'SplitterLink';
  app: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  url: Scalars['String']['output'];
};

/** One of the user's splitters, to connect a plan to. */
export type SplitterOption = {
  __typename?: 'SplitterOption';
  /** yyyy-MM-dd */
  endDate?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  /** yyyy-MM-dd */
  startDate?: Maybe<Scalars['String']['output']>;
};

export enum TravelMode {
  Driving = 'DRIVING',
  Flight = 'FLIGHT',
  Train = 'TRAIN',
  Walking = 'WALKING'
}

export type TripExpense = {
  __typename?: 'TripExpense';
  amount: Scalars['Float']['output'];
  canEdit: Scalars['Boolean']['output'];
  /** yyyy-MM-dd */
  date: Scalars['String']['output'];
  description: Scalars['String']['output'];
  /** True while amount was converted with a daily rate. */
  estimated: Scalars['Boolean']['output'];
  id: Scalars['ID']['output'];
  /** The user's part of it. */
  myShare: Scalars['Float']['output'];
  /** What was paid, when it was in another currency. */
  original?: Maybe<MoneyAmount>;
  /** Null for the user's own expenses. */
  paidBy?: Maybe<Scalars['String']['output']>;
  /** Bought by the user just for themselves; only they can see it. */
  personal: Scalars['Boolean']['output'];
};

/** Something to prepare or buy for a trip. */
export type TripItem = {
  __typename?: 'TripItem';
  done: Scalars['Boolean']['output'];
  /** Estimated cost per person in VND; null when unknown. What was really paid is in expense. */
  estimatedCost?: Maybe<Scalars['Float']['output']>;
  /** What was paid for it: an expense of tripSpending. Not found there means it was deleted in Bill Splitter. */
  expense?: Maybe<TripItemExpense>;
  id: Scalars['ID']['output'];
  list: TripList;
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  planId: Scalars['ID']['output'];
};

/** A reference to an expense in Bill Splitter. */
export type TripItemExpense = {
  __typename?: 'TripItemExpense';
  id: Scalars['ID']['output'];
  /** One of the user's own expenses, which nobody else in the splitter sees. */
  personal: Scalars['Boolean']['output'];
};

export type TripItemExpenseInput = {
  id: Scalars['ID']['input'];
  personal: Scalars['Boolean']['input'];
};

export enum TripList {
  /** To buy before leaving. */
  BuyBefore = 'BUY_BEFORE',
  /** To buy on the trip. */
  BuyDuring = 'BUY_DURING',
  /** To get ready before leaving: documents, bookings, packing. */
  Prepare = 'PREPARE'
}

/** What was really spent on a trip, read live from Bill Splitter. Never add it to the estimates. */
export type TripSpending = {
  __typename?: 'TripSpending';
  /** ISO 4217 code of every amount here, except original. */
  currency: Scalars['String']['output'];
  /** Newest first. */
  expenses: Array<TripExpense>;
  memberCount: Scalars['Int']['output'];
  /** The user's part of the group's expenses, whoever paid. */
  myGroupShare: Scalars['Float']['output'];
  /** What the user bought just for themselves. */
  myPersonal: Scalars['Float']['output'];
  /** What the trip has cost the user: myPersonal + myGroupShare. */
  myTotal: Scalars['Float']['output'];
  splitterId: Scalars['ID']['output'];
  splitterName: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

/** A user from the shared core.users. `id` is the Clerk user id. */
export type User = {
  __typename?: 'User';
  avatar?: Maybe<Scalars['String']['output']>;
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

/** Something the user owns and may take on a trip: clothes, shoes, electronics. Private to its owner. */
export type WardrobeItem = {
  __typename?: 'WardrobeItem';
  color?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  /** Where or how it was lost. */
  lostNote?: Maybe<Scalars['String']['output']>;
  /** Day the item was lost (yyyy-MM-dd); null while the user has it. */
  lostOn?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  /** The whole photo as a JPEG data URL; null when there is none. Ask for one item at a time. */
  photo?: Maybe<Scalars['String']['output']>;
  quantity: Scalars['Int']['output'];
  /** Small JPEG as a data URL; null when the item has no photo. */
  thumbnail?: Maybe<Scalars['String']['output']>;
  type: WardrobeItemType;
  /** How warm it keeps the wearer; null when it does not apply or is unknown. */
  warmth?: Maybe<Warmth>;
  waterproof: Scalars['Boolean']['output'];
};

export enum WardrobeItemType {
  Accessory = 'ACCESSORY',
  Bag = 'BAG',
  BaseLayer = 'BASE_LAYER',
  Bottom = 'BOTTOM',
  Electronics = 'ELECTRONICS',
  Footwear = 'FOOTWEAR',
  OnePiece = 'ONE_PIECE',
  Other = 'OTHER',
  Outerwear = 'OUTERWEAR',
  Top = 'TOP'
}

export enum Warmth {
  Light = 'LIGHT',
  Medium = 'MEDIUM',
  VeryWarm = 'VERY_WARM',
  Warm = 'WARM'
}



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CalendarEvent: ResolverTypeWrapper<CalendarEvent>;
  CalendarEventLink: ResolverTypeWrapper<CalendarEventLink>;
  Category: ResolverTypeWrapper<Category>;
  Destination: ResolverTypeWrapper<Destination>;
  EstimatedCost: ResolverTypeWrapper<EstimatedCost>;
  EstimatedCostInput: EstimatedCostInput;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  MoneyAmount: ResolverTypeWrapper<MoneyAmount>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Outfit: ResolverTypeWrapper<Outfit>;
  Place: ResolverTypeWrapper<Place>;
  PlaceLocation: ResolverTypeWrapper<PlaceLocation>;
  PlaceLocationInput: PlaceLocationInput;
  Plan: ResolverTypeWrapper<Plan>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  ScheduledActivity: ResolverTypeWrapper<ScheduledActivity>;
  SplitterLink: ResolverTypeWrapper<SplitterLink>;
  SplitterOption: ResolverTypeWrapper<SplitterOption>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TravelMode: TravelMode;
  TripExpense: ResolverTypeWrapper<TripExpense>;
  TripItem: ResolverTypeWrapper<TripItem>;
  TripItemExpense: ResolverTypeWrapper<TripItemExpense>;
  TripItemExpenseInput: TripItemExpenseInput;
  TripList: TripList;
  TripSpending: ResolverTypeWrapper<TripSpending>;
  User: ResolverTypeWrapper<User>;
  WardrobeItem: ResolverTypeWrapper<WardrobeItem>;
  WardrobeItemType: WardrobeItemType;
  Warmth: Warmth;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  CalendarEvent: CalendarEvent;
  CalendarEventLink: CalendarEventLink;
  Category: Category;
  Destination: Destination;
  EstimatedCost: EstimatedCost;
  EstimatedCostInput: EstimatedCostInput;
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  MoneyAmount: MoneyAmount;
  Mutation: Record<PropertyKey, never>;
  Outfit: Outfit;
  Place: Place;
  PlaceLocation: PlaceLocation;
  PlaceLocationInput: PlaceLocationInput;
  Plan: Plan;
  Query: Record<PropertyKey, never>;
  ScheduledActivity: ScheduledActivity;
  SplitterLink: SplitterLink;
  SplitterOption: SplitterOption;
  String: Scalars['String']['output'];
  TripExpense: TripExpense;
  TripItem: TripItem;
  TripItemExpense: TripItemExpense;
  TripItemExpenseInput: TripItemExpenseInput;
  TripSpending: TripSpending;
  User: User;
  WardrobeItem: WardrobeItem;
};

export type CalendarEventResolvers<ContextType = any, ParentType extends ResolversParentTypes['CalendarEvent'] = ResolversParentTypes['CalendarEvent']> = {
  endTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  startTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type CalendarEventLinkResolvers<ContextType = any, ParentType extends ResolversParentTypes['CalendarEventLink'] = ResolversParentTypes['CalendarEventLink']> = {
  app?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type CategoryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Category'] = ResolversParentTypes['Category']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type DestinationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Destination'] = ResolversParentTypes['Destination']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type EstimatedCostResolvers<ContextType = any, ParentType extends ResolversParentTypes['EstimatedCost'] = ResolversParentTypes['EstimatedCost']> = {
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MoneyAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['MoneyAmount'] = ResolversParentTypes['MoneyAmount']> = {
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currency?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  createCategory?: Resolver<ResolversTypes['Category'], ParentType, ContextType, RequireFields<MutationCreateCategoryArgs, 'name'>>;
  createDestination?: Resolver<ResolversTypes['Destination'], ParentType, ContextType, RequireFields<MutationCreateDestinationArgs, 'name'>>;
  createPlace?: Resolver<ResolversTypes['Place'], ParentType, ContextType, RequireFields<MutationCreatePlaceArgs, 'categoryId' | 'destinationId' | 'name' | 'planId'>>;
  createPlan?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationCreatePlanArgs, 'destinationIds' | 'endDate' | 'startDate' | 'title'>>;
  createPlanSplitter?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationCreatePlanSplitterArgs, 'planId'>>;
  createScheduledActivity?: Resolver<ResolversTypes['ScheduledActivity'], ParentType, ContextType, RequireFields<MutationCreateScheduledActivityArgs, 'endTime' | 'placeId' | 'startTime'>>;
  createTripItem?: Resolver<ResolversTypes['TripItem'], ParentType, ContextType, RequireFields<MutationCreateTripItemArgs, 'list' | 'name' | 'planId'>>;
  createWardrobeItem?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationCreateWardrobeItemArgs, 'name' | 'type'>>;
  deleteOutfit?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteOutfitArgs, 'id'>>;
  deletePlace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeletePlaceArgs, 'id'>>;
  deletePlan?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeletePlanArgs, 'id'>>;
  deleteScheduledActivity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteScheduledActivityArgs, 'id'>>;
  deleteTripItem?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteTripItemArgs, 'id'>>;
  deleteWardrobeItem?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteWardrobeItemArgs, 'id'>>;
  removeTripItemCost?: Resolver<ResolversTypes['TripItem'], ParentType, ContextType, RequireFields<MutationRemoveTripItemCostArgs, 'id'>>;
  removeWardrobeItemPhoto?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationRemoveWardrobeItemPhotoArgs, 'id'>>;
  setPlanCalendarSync?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationSetPlanCalendarSyncArgs, 'enabled' | 'planId'>>;
  setPlanSplitter?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationSetPlanSplitterArgs, 'planId'>>;
  setTripItemCost?: Resolver<ResolversTypes['TripItem'], ParentType, ContextType, RequireFields<MutationSetTripItemCostArgs, 'amount' | 'currency' | 'id' | 'personal'>>;
  setWardrobeItemPhoto?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationSetWardrobeItemPhotoArgs, 'id' | 'photo' | 'thumbnail'>>;
  updatePlace?: Resolver<ResolversTypes['Place'], ParentType, ContextType, RequireFields<MutationUpdatePlaceArgs, 'id'>>;
  updatePlan?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationUpdatePlanArgs, 'id'>>;
  updateScheduledActivity?: Resolver<ResolversTypes['ScheduledActivity'], ParentType, ContextType, RequireFields<MutationUpdateScheduledActivityArgs, 'id'>>;
  updateTripItem?: Resolver<ResolversTypes['TripItem'], ParentType, ContextType, RequireFields<MutationUpdateTripItemArgs, 'id'>>;
  updateWardrobeItem?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationUpdateWardrobeItemArgs, 'id'>>;
  upsertOutfit?: Resolver<ResolversTypes['Outfit'], ParentType, ContextType, RequireFields<MutationUpsertOutfitArgs, 'date' | 'itemIds' | 'planId'>>;
};

export type OutfitResolvers<ContextType = any, ParentType extends ResolversParentTypes['Outfit'] = ResolversParentTypes['Outfit']> = {
  date?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['WardrobeItem']>, ParentType, ContextType>;
  note?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  occasion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  planId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type PlaceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Place'] = ResolversParentTypes['Place']> = {
  category?: Resolver<ResolversTypes['Category'], ParentType, ContextType>;
  destination?: Resolver<ResolversTypes['Destination'], ParentType, ContextType>;
  estimatedCost?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['PlaceLocation']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  priceRange?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewLinks?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  visitStatus?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PlaceLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['PlaceLocation'] = ResolversParentTypes['PlaceLocation']> = {
  address?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  googlePlaceId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lat?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  lng?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type PlanResolvers<ContextType = any, ParentType extends ResolversParentTypes['Plan'] = ResolversParentTypes['Plan']> = {
  calendarSync?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  destinations?: Resolver<Array<ResolversTypes['Destination']>, ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  googleEventId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  otherCosts?: Resolver<Array<ResolversTypes['EstimatedCost']>, ParentType, ContextType>;
  splitter?: Resolver<Maybe<ResolversTypes['SplitterLink']>, ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  calendarConflicts?: Resolver<Array<ResolversTypes['CalendarEvent']>, ParentType, ContextType, RequireFields<QueryCalendarConflictsArgs, 'endTime' | 'startTime'>>;
  categories?: Resolver<Array<ResolversTypes['Category']>, ParentType, ContextType>;
  destinations?: Resolver<Array<ResolversTypes['Destination']>, ParentType, ContextType>;
  hello?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  myPlans?: Resolver<Array<ResolversTypes['Plan']>, ParentType, ContextType>;
  outfitsForPlan?: Resolver<Array<ResolversTypes['Outfit']>, ParentType, ContextType, RequireFields<QueryOutfitsForPlanArgs, 'planId'>>;
  placesForPlan?: Resolver<Array<ResolversTypes['Place']>, ParentType, ContextType, RequireFields<QueryPlacesForPlanArgs, 'planId'>>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<QueryPlanArgs, 'id'>>;
  recommendedPlaces?: Resolver<Array<ResolversTypes['Place']>, ParentType, ContextType, RequireFields<QueryRecommendedPlacesArgs, 'destinationId'>>;
  scheduledActivitiesForPlan?: Resolver<Array<ResolversTypes['ScheduledActivity']>, ParentType, ContextType, RequireFields<QueryScheduledActivitiesForPlanArgs, 'planId'>>;
  splitters?: Resolver<Array<ResolversTypes['SplitterOption']>, ParentType, ContextType>;
  tripItems?: Resolver<Array<ResolversTypes['TripItem']>, ParentType, ContextType, RequireFields<QueryTripItemsArgs, 'planId'>>;
  tripSpending?: Resolver<Maybe<ResolversTypes['TripSpending']>, ParentType, ContextType, RequireFields<QueryTripSpendingArgs, 'planId'>>;
  wardrobe?: Resolver<Array<ResolversTypes['WardrobeItem']>, ParentType, ContextType, RequireFields<QueryWardrobeArgs, 'lost'>>;
  wardrobeItem?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<QueryWardrobeItemArgs, 'id'>>;
};

export type ScheduledActivityResolvers<ContextType = any, ParentType extends ResolversParentTypes['ScheduledActivity'] = ResolversParentTypes['ScheduledActivity']> = {
  calendarConflicts?: Resolver<Array<ResolversTypes['CalendarEvent']>, ParentType, ContextType>;
  calendarEvent?: Resolver<Maybe<ResolversTypes['CalendarEventLink']>, ParentType, ContextType>;
  endTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  place?: Resolver<ResolversTypes['Place'], ParentType, ContextType>;
  startTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelCost?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  travelMode?: Resolver<Maybe<ResolversTypes['TravelMode']>, ParentType, ContextType>;
};

export type SplitterLinkResolvers<ContextType = any, ParentType extends ResolversParentTypes['SplitterLink'] = ResolversParentTypes['SplitterLink']> = {
  app?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SplitterOptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['SplitterOption'] = ResolversParentTypes['SplitterOption']> = {
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TripExpenseResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripExpense'] = ResolversParentTypes['TripExpense']> = {
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  canEdit?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  date?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  estimated?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  myShare?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  original?: Resolver<Maybe<ResolversTypes['MoneyAmount']>, ParentType, ContextType>;
  paidBy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personal?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type TripItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripItem'] = ResolversParentTypes['TripItem']> = {
  done?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  estimatedCost?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  expense?: Resolver<Maybe<ResolversTypes['TripItemExpense']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  list?: Resolver<ResolversTypes['TripList'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type TripItemExpenseResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripItemExpense'] = ResolversParentTypes['TripItemExpense']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  personal?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type TripSpendingResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripSpending'] = ResolversParentTypes['TripSpending']> = {
  currency?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  expenses?: Resolver<Array<ResolversTypes['TripExpense']>, ParentType, ContextType>;
  memberCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  myGroupShare?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  myPersonal?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  myTotal?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  splitterId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  splitterName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type UserResolvers<ContextType = any, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  avatar?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type WardrobeItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['WardrobeItem'] = ResolversParentTypes['WardrobeItem']> = {
  color?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  lostNote?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lostOn?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  photo?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  thumbnail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['WardrobeItemType'], ParentType, ContextType>;
  warmth?: Resolver<Maybe<ResolversTypes['Warmth']>, ParentType, ContextType>;
  waterproof?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  CalendarEvent?: CalendarEventResolvers<ContextType>;
  CalendarEventLink?: CalendarEventLinkResolvers<ContextType>;
  Category?: CategoryResolvers<ContextType>;
  Destination?: DestinationResolvers<ContextType>;
  EstimatedCost?: EstimatedCostResolvers<ContextType>;
  MoneyAmount?: MoneyAmountResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Outfit?: OutfitResolvers<ContextType>;
  Place?: PlaceResolvers<ContextType>;
  PlaceLocation?: PlaceLocationResolvers<ContextType>;
  Plan?: PlanResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  ScheduledActivity?: ScheduledActivityResolvers<ContextType>;
  SplitterLink?: SplitterLinkResolvers<ContextType>;
  SplitterOption?: SplitterOptionResolvers<ContextType>;
  TripExpense?: TripExpenseResolvers<ContextType>;
  TripItem?: TripItemResolvers<ContextType>;
  TripItemExpense?: TripItemExpenseResolvers<ContextType>;
  TripSpending?: TripSpendingResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  WardrobeItem?: WardrobeItemResolvers<ContextType>;
};

