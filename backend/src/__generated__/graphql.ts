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

export type Mutation = {
  __typename?: 'Mutation';
  createCategory: Category;
  createDestination: Destination;
  createPlace: Place;
  createPlan: Plan;
  createScheduledActivity: ScheduledActivity;
  createWardrobeItem: WardrobeItem;
  deleteOutfit: Scalars['Boolean']['output'];
  deletePlace: Scalars['Boolean']['output'];
  deletePlan: Scalars['Boolean']['output'];
  deleteScheduledActivity: Scalars['Boolean']['output'];
  /** Also takes the item out of every outfit. */
  deleteWardrobeItem: Scalars['Boolean']['output'];
  removeWardrobeItemPhoto: WardrobeItem;
  /**
   * Turn copying the plan's activities to the Event Manager calendar on or off. Turning it on (again)
   * creates or updates every activity's event; turning it off deletes them.
   */
  setPlanCalendarSync: Plan;
  /** Adds or replaces the item's photo. Both are JPEG data URLs of the same picture. */
  setWardrobeItemPhoto: WardrobeItem;
  updatePlace: Place;
  updatePlan: Plan;
  updateScheduledActivity: ScheduledActivity;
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


export type MutationCreateScheduledActivityArgs = {
  endTime: Scalars['String']['input'];
  placeId: Scalars['ID']['input'];
  startTime: Scalars['String']['input'];
  travelCost?: InputMaybe<Scalars['Float']['input']>;
  travelMode?: InputMaybe<TravelMode>;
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


export type MutationDeleteWardrobeItemArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRemoveWardrobeItemPhotoArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSetPlanCalendarSyncArgs = {
  enabled: Scalars['Boolean']['input'];
  planId: Scalars['ID']['input'];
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
  placeId?: InputMaybe<Scalars['ID']['input']>;
  startTime?: InputMaybe<Scalars['String']['input']>;
  travelCost?: InputMaybe<Scalars['Float']['input']>;
  travelMode?: InputMaybe<TravelMode>;
};


export type MutationUpdateWardrobeItemArgs = {
  color?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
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
  startDate: Scalars['String']['output'];
  title: Scalars['String']['output'];
  /** Clerk user id of the owner. */
  userId: Scalars['ID']['output'];
};

export type Query = {
  __typename?: 'Query';
  /**
   * The user's joined Event Manager events overlapping a time range, skipping the event of
   * excludeActivityId (the activity being moved). Empty when Event Manager cannot be reached.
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
  /** Everything in the signed-in user's wardrobe. */
  wardrobe: Array<WardrobeItem>;
  wardrobeItem: WardrobeItem;
};


export type QueryCalendarConflictsArgs = {
  endTime: Scalars['String']['input'];
  excludeActivityId?: InputMaybe<Scalars['ID']['input']>;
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


export type QueryWardrobeItemArgs = {
  id: Scalars['ID']['input'];
};

export type ScheduledActivity = {
  __typename?: 'ScheduledActivity';
  /**
   * The user's joined Event Manager events that overlap this activity, other than its own event.
   * Empty when Event Manager cannot be reached.
   */
  calendarConflicts: Array<CalendarEvent>;
  /** The activity's event in Event Manager, or null when it is not on the calendar. */
  calendarEvent?: Maybe<CalendarEventLink>;
  endTime: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  place: Place;
  startTime: Scalars['String']['output'];
  /** Estimated cost per person in VND of getting here (taxi, train ticket); null when unknown. */
  travelCost?: Maybe<Scalars['Float']['output']>;
  /** How the traveller gets here from the previous stop. Null: walking when it is near, else driving. */
  travelMode?: Maybe<TravelMode>;
};

export enum TravelMode {
  Driving = 'DRIVING',
  Flight = 'FLIGHT',
  Train = 'TRAIN',
  Walking = 'WALKING'
}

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
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Outfit: ResolverTypeWrapper<Outfit>;
  Place: ResolverTypeWrapper<Place>;
  PlaceLocation: ResolverTypeWrapper<PlaceLocation>;
  PlaceLocationInput: PlaceLocationInput;
  Plan: ResolverTypeWrapper<Plan>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  ScheduledActivity: ResolverTypeWrapper<ScheduledActivity>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TravelMode: TravelMode;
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
  Mutation: Record<PropertyKey, never>;
  Outfit: Outfit;
  Place: Place;
  PlaceLocation: PlaceLocation;
  PlaceLocationInput: PlaceLocationInput;
  Plan: Plan;
  Query: Record<PropertyKey, never>;
  ScheduledActivity: ScheduledActivity;
  String: Scalars['String']['output'];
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

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  createCategory?: Resolver<ResolversTypes['Category'], ParentType, ContextType, RequireFields<MutationCreateCategoryArgs, 'name'>>;
  createDestination?: Resolver<ResolversTypes['Destination'], ParentType, ContextType, RequireFields<MutationCreateDestinationArgs, 'name'>>;
  createPlace?: Resolver<ResolversTypes['Place'], ParentType, ContextType, RequireFields<MutationCreatePlaceArgs, 'categoryId' | 'destinationId' | 'name' | 'planId'>>;
  createPlan?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationCreatePlanArgs, 'destinationIds' | 'endDate' | 'startDate' | 'title'>>;
  createScheduledActivity?: Resolver<ResolversTypes['ScheduledActivity'], ParentType, ContextType, RequireFields<MutationCreateScheduledActivityArgs, 'endTime' | 'placeId' | 'startTime'>>;
  createWardrobeItem?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationCreateWardrobeItemArgs, 'name' | 'type'>>;
  deleteOutfit?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteOutfitArgs, 'id'>>;
  deletePlace?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeletePlaceArgs, 'id'>>;
  deletePlan?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeletePlanArgs, 'id'>>;
  deleteScheduledActivity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteScheduledActivityArgs, 'id'>>;
  deleteWardrobeItem?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteWardrobeItemArgs, 'id'>>;
  removeWardrobeItemPhoto?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationRemoveWardrobeItemPhotoArgs, 'id'>>;
  setPlanCalendarSync?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationSetPlanCalendarSyncArgs, 'enabled' | 'planId'>>;
  setWardrobeItemPhoto?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<MutationSetWardrobeItemPhotoArgs, 'id' | 'photo' | 'thumbnail'>>;
  updatePlace?: Resolver<ResolversTypes['Place'], ParentType, ContextType, RequireFields<MutationUpdatePlaceArgs, 'id'>>;
  updatePlan?: Resolver<ResolversTypes['Plan'], ParentType, ContextType, RequireFields<MutationUpdatePlanArgs, 'id'>>;
  updateScheduledActivity?: Resolver<ResolversTypes['ScheduledActivity'], ParentType, ContextType, RequireFields<MutationUpdateScheduledActivityArgs, 'id'>>;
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
  wardrobe?: Resolver<Array<ResolversTypes['WardrobeItem']>, ParentType, ContextType>;
  wardrobeItem?: Resolver<ResolversTypes['WardrobeItem'], ParentType, ContextType, RequireFields<QueryWardrobeItemArgs, 'id'>>;
};

export type ScheduledActivityResolvers<ContextType = any, ParentType extends ResolversParentTypes['ScheduledActivity'] = ResolversParentTypes['ScheduledActivity']> = {
  calendarConflicts?: Resolver<Array<ResolversTypes['CalendarEvent']>, ParentType, ContextType>;
  calendarEvent?: Resolver<Maybe<ResolversTypes['CalendarEventLink']>, ParentType, ContextType>;
  endTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  place?: Resolver<ResolversTypes['Place'], ParentType, ContextType>;
  startTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelCost?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  travelMode?: Resolver<Maybe<ResolversTypes['TravelMode']>, ParentType, ContextType>;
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
  Mutation?: MutationResolvers<ContextType>;
  Outfit?: OutfitResolvers<ContextType>;
  Place?: PlaceResolvers<ContextType>;
  PlaceLocation?: PlaceLocationResolvers<ContextType>;
  Plan?: PlanResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  ScheduledActivity?: ScheduledActivityResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  WardrobeItem?: WardrobeItemResolvers<ContextType>;
};

