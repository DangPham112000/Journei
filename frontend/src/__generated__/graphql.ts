/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type EstimatedCostInput = {
  amount: number;
  name: string;
};

export type PlaceLocationInput = {
  address?: string | null | undefined;
  googlePlaceId?: string | null | undefined;
  lat: number;
  lng: number;
};

export type TravelMode =
  | 'DRIVING'
  | 'FLIGHT'
  | 'TRAIN'
  | 'WALKING';

export type TripItemExpenseInput = {
  id: string | number;
  personal: boolean;
};

export type TripList =
  /** To buy before leaving. */
  | 'BUY_BEFORE'
  /** To buy on the trip. */
  | 'BUY_DURING'
  /** To get ready before leaving: documents, bookings, packing. */
  | 'PREPARE';

export type WardrobeItemType =
  | 'ACCESSORY'
  | 'BAG'
  | 'BASE_LAYER'
  | 'BOTTOM'
  | 'ELECTRONICS'
  | 'FOOTWEAR'
  | 'ONE_PIECE'
  | 'OTHER'
  | 'OUTERWEAR'
  | 'TOP';

export type Warmth =
  | 'LIGHT'
  | 'MEDIUM'
  | 'VERY_WARM'
  | 'WARM';

export type GetHelloQueryVariables = Exact<{ [key: string]: never; }>;


export type GetHelloQuery = { hello: string };

export type TripItemFieldsFragment = { id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null };

export type GetTripItemsQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetTripItemsQuery = { tripItems: Array<{ id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null }> };

export type GetPlanSplitterQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetPlanSplitterQuery = { plan: { id: string, splitter: { id: string, url: string } | null } | null };

export type GetTripSpendingQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetTripSpendingQuery = { tripSpending: { splitterId: string, splitterName: string, url: string, currency: string, memberCount: number, myTotal: number, myPersonal: number, myGroupShare: number, expenses: Array<{ id: string, personal: boolean, description: string, date: string, amount: number, myShare: number, estimated: boolean, paidBy: string | null, canEdit: boolean, original: { amount: number, currency: string } | null }> } | null };

export type GetSplittersQueryVariables = Exact<{ [key: string]: never; }>;


export type GetSplittersQuery = { splitters: Array<{ id: string, name: string, startDate: string | null, endDate: string | null }> };

export type CreateTripItemMutationVariables = Exact<{
  planId: string | number;
  list: TripList;
  name: string;
}>;


export type CreateTripItemMutation = { createTripItem: { id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null } };

export type UpdateTripItemMutationVariables = Exact<{
  id: string | number;
  list?: TripList | null | undefined;
  name?: string | null | undefined;
  notes?: string | null | undefined;
  done?: boolean | null | undefined;
  estimatedCost?: number | null | undefined;
  expense?: TripItemExpenseInput | null | undefined;
}>;


export type UpdateTripItemMutation = { updateTripItem: { id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null } };

export type DeleteTripItemMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteTripItemMutation = { deleteTripItem: boolean };

export type SetTripItemCostMutationVariables = Exact<{
  id: string | number;
  amount: number;
  currency: string;
  personal: boolean;
  date?: string | null | undefined;
}>;


export type SetTripItemCostMutation = { setTripItemCost: { id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null } };

export type RemoveTripItemCostMutationVariables = Exact<{
  id: string | number;
}>;


export type RemoveTripItemCostMutation = { removeTripItemCost: { id: string, list: TripList, name: string, notes: string | null, done: boolean, estimatedCost: number | null, expense: { id: string, personal: boolean } | null } };

export type SetPlanSplitterMutationVariables = Exact<{
  planId: string | number;
  splitterId?: string | number | null | undefined;
}>;


export type SetPlanSplitterMutation = { setPlanSplitter: { id: string, splitter: { id: string, url: string } | null } };

export type CreatePlanSplitterMutationVariables = Exact<{
  planId: string | number;
  timeZone?: string | null | undefined;
}>;


export type CreatePlanSplitterMutation = { createPlanSplitter: { id: string, splitter: { id: string, url: string } | null } };

export type GetMyPlansQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyPlansQuery = { myPlans: Array<{ id: string, title: string, startDate: string, endDate: string, destinations: Array<{ id: string, name: string }> }> };

export type GetPlanQueryVariables = Exact<{
  id: string | number;
}>;


export type GetPlanQuery = { plan: { id: string, title: string, startDate: string, endDate: string, calendarSync: boolean, otherCosts: Array<{ name: string, amount: number }>, destinations: Array<{ id: string, name: string }> } | null };

export type GetDestinationsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDestinationsQuery = { destinations: Array<{ id: string, name: string }> };

export type GetCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetCategoriesQuery = { categories: Array<{ id: string, name: string }> };

export type CreatePlanMutationVariables = Exact<{
  title: string;
  startDate: string;
  endDate: string;
  destinationIds: Array<string | number> | string | number;
}>;


export type CreatePlanMutation = { createPlan: { id: string, title: string, startDate: string, endDate: string, destinations: Array<{ id: string, name: string }> } };

export type DeletePlanMutationVariables = Exact<{
  id: string | number;
}>;


export type DeletePlanMutation = { deletePlan: boolean };

export type PlaceLocationFieldsFragment = { lat: number, lng: number, address: string | null, googlePlaceId: string | null };

export type GetPlacesForPlanQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetPlacesForPlanQuery = { placesForPlan: Array<{ id: string, name: string, priceRange: string | null, reviewLinks: Array<string>, notes: string | null, visitStatus: string, estimatedCost: number | null, location: { lat: number, lng: number, address: string | null, googlePlaceId: string | null } | null, destination: { id: string, name: string }, category: { id: string, name: string } }> };

export type GetRecommendedPlacesQueryVariables = Exact<{
  destinationId: string | number;
}>;


export type GetRecommendedPlacesQuery = { recommendedPlaces: Array<{ id: string, name: string, priceRange: string | null, reviewLinks: Array<string>, notes: string | null, location: { lat: number, lng: number, address: string | null, googlePlaceId: string | null } | null, category: { id: string, name: string } }> };

export type CreatePlaceMutationVariables = Exact<{
  name: string;
  planId: string | number;
  destinationId: string | number;
  categoryId: string | number;
  priceRange?: string | null | undefined;
  reviewLinks?: Array<string> | string | null | undefined;
  notes?: string | null | undefined;
  location?: PlaceLocationInput | null | undefined;
}>;


export type CreatePlaceMutation = { createPlace: { id: string, name: string } };

export type GetScheduledActivitiesForPlanQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetScheduledActivitiesForPlanQuery = { scheduledActivitiesForPlan: Array<{ id: string, startTime: string, endTime: string, travelMode: TravelMode | null, travelCost: number | null, notes: string | null, calendarEvent: { id: string, url: string } | null, calendarConflicts: Array<{ id: string, title: string, startTime: string, endTime: string, url: string }>, place: { id: string, name: string, category: { name: string }, destination: { name: string } } }> };

export type CreateScheduledActivityMutationVariables = Exact<{
  placeId: string | number;
  startTime: string;
  endTime: string;
}>;


export type CreateScheduledActivityMutation = { createScheduledActivity: { id: string, startTime: string, endTime: string, place: { id: string, name: string } } };

export type DeleteScheduledActivityMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteScheduledActivityMutation = { deleteScheduledActivity: boolean };

export type UpdatePlaceVisitStatusMutationVariables = Exact<{
  id: string | number;
  visitStatus: string;
}>;


export type UpdatePlaceVisitStatusMutation = { updatePlace: { id: string, visitStatus: string } };

export type SetPlaceLocationMutationVariables = Exact<{
  id: string | number;
  location?: PlaceLocationInput | null | undefined;
}>;


export type SetPlaceLocationMutation = { updatePlace: { id: string, location: { lat: number, lng: number, address: string | null, googlePlaceId: string | null } | null } };

export type CreateCategoryMutationVariables = Exact<{
  name: string;
}>;


export type CreateCategoryMutation = { createCategory: { id: string, name: string } };

export type CreateDestinationMutationVariables = Exact<{
  name: string;
}>;


export type CreateDestinationMutation = { createDestination: { id: string, name: string } };

export type UpdateScheduledActivityMutationVariables = Exact<{
  id: string | number;
  placeId?: string | number | null | undefined;
  startTime?: string | null | undefined;
  endTime?: string | null | undefined;
}>;


export type UpdateScheduledActivityMutation = { updateScheduledActivity: { id: string, startTime: string, endTime: string, place: { id: string, name: string } } };

export type SetEstimatedCostMutationVariables = Exact<{
  id: string | number;
  estimatedCost?: number | null | undefined;
}>;


export type SetEstimatedCostMutation = { updatePlace: { id: string, estimatedCost: number | null } };

export type SetTravelCostMutationVariables = Exact<{
  id: string | number;
  travelCost?: number | null | undefined;
}>;


export type SetTravelCostMutation = { updateScheduledActivity: { id: string, travelCost: number | null } };

export type SetVisitNotesMutationVariables = Exact<{
  id: string | number;
  notes?: string | null | undefined;
}>;


export type SetVisitNotesMutation = { updateScheduledActivity: { id: string, notes: string | null } };

export type SetOtherCostsMutationVariables = Exact<{
  id: string | number;
  otherCosts: Array<EstimatedCostInput> | EstimatedCostInput;
}>;


export type SetOtherCostsMutation = { updatePlan: { id: string, otherCosts: Array<{ name: string, amount: number }> } };

export type SetTravelModeMutationVariables = Exact<{
  id: string | number;
  travelMode?: TravelMode | null | undefined;
}>;


export type SetTravelModeMutation = { updateScheduledActivity: { id: string, travelMode: TravelMode | null } };

export type CalendarEventFieldsFragment = { id: string, title: string, startTime: string, endTime: string, url: string };

export type GetCalendarConflictsQueryVariables = Exact<{
  startTime: string;
  endTime: string;
  excludeActivityId?: string | number | null | undefined;
  planId?: string | number | null | undefined;
}>;


export type GetCalendarConflictsQuery = { calendarConflicts: Array<{ id: string, title: string, startTime: string, endTime: string, url: string }> };

export type SetPlanCalendarSyncMutationVariables = Exact<{
  planId: string | number;
  enabled: boolean;
}>;


export type SetPlanCalendarSyncMutation = { setPlanCalendarSync: { id: string, calendarSync: boolean } };

export type UpdatePlanDetailsMutationVariables = Exact<{
  id: string | number;
  title?: string | null | undefined;
  startDate?: string | null | undefined;
  endDate?: string | null | undefined;
}>;


export type UpdatePlanDetailsMutation = { updatePlan: { id: string, title: string, startDate: string, endDate: string } };

export type UpdatePlaceDetailsMutationVariables = Exact<{
  id: string | number;
  name?: string | null | undefined;
  priceRange?: string | null | undefined;
  notes?: string | null | undefined;
}>;


export type UpdatePlaceDetailsMutation = { updatePlace: { id: string, name: string, priceRange: string | null, notes: string | null } };

export type DeletePlaceMutationVariables = Exact<{
  id: string | number;
}>;


export type DeletePlaceMutation = { deletePlace: boolean };

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: string, name: string, email: string, avatar: string | null } | null };

export type WardrobeItemFieldsFragment = { id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null };

export type OutfitFieldsFragment = { id: string, date: string, occasion: string, note: string | null, items: Array<{ id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null }> };

export type GetWardrobeQueryVariables = Exact<{ [key: string]: never; }>;


export type GetWardrobeQuery = { wardrobe: Array<{ id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null }>, lostItems: Array<{ id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null }> };

export type GetWardrobeItemPhotoQueryVariables = Exact<{
  id: string | number;
}>;


export type GetWardrobeItemPhotoQuery = { wardrobeItem: { id: string, photo: string | null } };

export type GetOutfitsForPlanQueryVariables = Exact<{
  planId: string | number;
}>;


export type GetOutfitsForPlanQuery = { outfitsForPlan: Array<{ id: string, date: string, occasion: string, note: string | null, items: Array<{ id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null }> }> };

export type CreateWardrobeItemMutationVariables = Exact<{
  name: string;
  type: WardrobeItemType;
  color?: string | null | undefined;
  warmth?: Warmth | null | undefined;
  waterproof?: boolean | null | undefined;
  quantity?: number | null | undefined;
  notes?: string | null | undefined;
}>;


export type CreateWardrobeItemMutation = { createWardrobeItem: { id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null } };

export type UpdateWardrobeItemMutationVariables = Exact<{
  id: string | number;
  name?: string | null | undefined;
  type?: WardrobeItemType | null | undefined;
  color?: string | null | undefined;
  warmth?: Warmth | null | undefined;
  waterproof?: boolean | null | undefined;
  quantity?: number | null | undefined;
  notes?: string | null | undefined;
  lostOn?: string | null | undefined;
  lostNote?: string | null | undefined;
}>;


export type UpdateWardrobeItemMutation = { updateWardrobeItem: { id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null } };

export type SetWardrobeItemPhotoMutationVariables = Exact<{
  id: string | number;
  photo: string;
  thumbnail: string;
}>;


export type SetWardrobeItemPhotoMutation = { setWardrobeItemPhoto: { id: string, thumbnail: string | null } };

export type RemoveWardrobeItemPhotoMutationVariables = Exact<{
  id: string | number;
}>;


export type RemoveWardrobeItemPhotoMutation = { removeWardrobeItemPhoto: { id: string, thumbnail: string | null } };

export type DeleteWardrobeItemMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteWardrobeItemMutation = { deleteWardrobeItem: boolean };

export type UpsertOutfitMutationVariables = Exact<{
  planId: string | number;
  date: string;
  occasion?: string | null | undefined;
  itemIds: Array<string | number> | string | number;
  note?: string | null | undefined;
}>;


export type UpsertOutfitMutation = { upsertOutfit: { id: string, date: string, occasion: string, note: string | null, items: Array<{ id: string, name: string, type: WardrobeItemType, color: string | null, warmth: Warmth | null, waterproof: boolean, quantity: number, notes: string | null, thumbnail: string | null, lostOn: string | null, lostNote: string | null }> } };

export type DeleteOutfitMutationVariables = Exact<{
  id: string | number;
}>;


export type DeleteOutfitMutation = { deleteOutfit: boolean };

export const TripItemFieldsFragmentDoc = gql`
    fragment TripItemFields on TripItem {
  id
  list
  name
  notes
  done
  estimatedCost
  expense {
    id
    personal
  }
}
    `;
export const PlaceLocationFieldsFragmentDoc = gql`
    fragment PlaceLocationFields on PlaceLocation {
  lat
  lng
  address
  googlePlaceId
}
    `;
export const CalendarEventFieldsFragmentDoc = gql`
    fragment CalendarEventFields on CalendarEvent {
  id
  title
  startTime
  endTime
  url
}
    `;
export const WardrobeItemFieldsFragmentDoc = gql`
    fragment WardrobeItemFields on WardrobeItem {
  id
  name
  type
  color
  warmth
  waterproof
  quantity
  notes
  thumbnail
  lostOn
  lostNote
}
    `;
export const OutfitFieldsFragmentDoc = gql`
    fragment OutfitFields on Outfit {
  id
  date
  occasion
  note
  items {
    ...WardrobeItemFields
  }
}
    ${WardrobeItemFieldsFragmentDoc}`;
export const GetHelloDocument = gql`
    query GetHello {
  hello
}
    `;

/**
 * __useGetHelloQuery__
 *
 * To run a query within a React component, call `useGetHelloQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetHelloQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetHelloQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetHelloQuery(baseOptions?: Apollo.QueryHookOptions<GetHelloQuery, GetHelloQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetHelloQuery, GetHelloQueryVariables>(GetHelloDocument, options);
      }
export function useGetHelloLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetHelloQuery, GetHelloQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetHelloQuery, GetHelloQueryVariables>(GetHelloDocument, options);
        }
// @ts-ignore
export function useGetHelloSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetHelloQuery, GetHelloQueryVariables>): Apollo.UseSuspenseQueryResult<GetHelloQuery, GetHelloQueryVariables>;
export function useGetHelloSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetHelloQuery, GetHelloQueryVariables>): Apollo.UseSuspenseQueryResult<GetHelloQuery | undefined, GetHelloQueryVariables>;
export function useGetHelloSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetHelloQuery, GetHelloQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetHelloQuery, GetHelloQueryVariables>(GetHelloDocument, options);
        }
export type GetHelloQueryHookResult = ReturnType<typeof useGetHelloQuery>;
export type GetHelloLazyQueryHookResult = ReturnType<typeof useGetHelloLazyQuery>;
export type GetHelloSuspenseQueryHookResult = ReturnType<typeof useGetHelloSuspenseQuery>;
export type GetHelloQueryResult = Apollo.QueryResult<GetHelloQuery, GetHelloQueryVariables>;
export const GetTripItemsDocument = gql`
    query GetTripItems($planId: ID!) {
  tripItems(planId: $planId) {
    ...TripItemFields
  }
}
    ${TripItemFieldsFragmentDoc}`;

/**
 * __useGetTripItemsQuery__
 *
 * To run a query within a React component, call `useGetTripItemsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTripItemsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTripItemsQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetTripItemsQuery(baseOptions: Apollo.QueryHookOptions<GetTripItemsQuery, GetTripItemsQueryVariables> & ({ variables: GetTripItemsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetTripItemsQuery, GetTripItemsQueryVariables>(GetTripItemsDocument, options);
      }
export function useGetTripItemsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetTripItemsQuery, GetTripItemsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetTripItemsQuery, GetTripItemsQueryVariables>(GetTripItemsDocument, options);
        }
// @ts-ignore
export function useGetTripItemsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetTripItemsQuery, GetTripItemsQueryVariables>): Apollo.UseSuspenseQueryResult<GetTripItemsQuery, GetTripItemsQueryVariables>;
export function useGetTripItemsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTripItemsQuery, GetTripItemsQueryVariables>): Apollo.UseSuspenseQueryResult<GetTripItemsQuery | undefined, GetTripItemsQueryVariables>;
export function useGetTripItemsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTripItemsQuery, GetTripItemsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetTripItemsQuery, GetTripItemsQueryVariables>(GetTripItemsDocument, options);
        }
export type GetTripItemsQueryHookResult = ReturnType<typeof useGetTripItemsQuery>;
export type GetTripItemsLazyQueryHookResult = ReturnType<typeof useGetTripItemsLazyQuery>;
export type GetTripItemsSuspenseQueryHookResult = ReturnType<typeof useGetTripItemsSuspenseQuery>;
export type GetTripItemsQueryResult = Apollo.QueryResult<GetTripItemsQuery, GetTripItemsQueryVariables>;
export const GetPlanSplitterDocument = gql`
    query GetPlanSplitter($planId: ID!) {
  plan(id: $planId) {
    id
    splitter {
      id
      url
    }
  }
}
    `;

/**
 * __useGetPlanSplitterQuery__
 *
 * To run a query within a React component, call `useGetPlanSplitterQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPlanSplitterQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPlanSplitterQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetPlanSplitterQuery(baseOptions: Apollo.QueryHookOptions<GetPlanSplitterQuery, GetPlanSplitterQueryVariables> & ({ variables: GetPlanSplitterQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>(GetPlanSplitterDocument, options);
      }
export function useGetPlanSplitterLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>(GetPlanSplitterDocument, options);
        }
// @ts-ignore
export function useGetPlanSplitterSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>;
export function useGetPlanSplitterSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlanSplitterQuery | undefined, GetPlanSplitterQueryVariables>;
export function useGetPlanSplitterSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>(GetPlanSplitterDocument, options);
        }
export type GetPlanSplitterQueryHookResult = ReturnType<typeof useGetPlanSplitterQuery>;
export type GetPlanSplitterLazyQueryHookResult = ReturnType<typeof useGetPlanSplitterLazyQuery>;
export type GetPlanSplitterSuspenseQueryHookResult = ReturnType<typeof useGetPlanSplitterSuspenseQuery>;
export type GetPlanSplitterQueryResult = Apollo.QueryResult<GetPlanSplitterQuery, GetPlanSplitterQueryVariables>;
export const GetTripSpendingDocument = gql`
    query GetTripSpending($planId: ID!) {
  tripSpending(planId: $planId) {
    splitterId
    splitterName
    url
    currency
    memberCount
    myTotal
    myPersonal
    myGroupShare
    expenses {
      id
      personal
      description
      date
      amount
      myShare
      estimated
      original {
        amount
        currency
      }
      paidBy
      canEdit
    }
  }
}
    `;

/**
 * __useGetTripSpendingQuery__
 *
 * To run a query within a React component, call `useGetTripSpendingQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTripSpendingQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTripSpendingQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetTripSpendingQuery(baseOptions: Apollo.QueryHookOptions<GetTripSpendingQuery, GetTripSpendingQueryVariables> & ({ variables: GetTripSpendingQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetTripSpendingQuery, GetTripSpendingQueryVariables>(GetTripSpendingDocument, options);
      }
export function useGetTripSpendingLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetTripSpendingQuery, GetTripSpendingQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetTripSpendingQuery, GetTripSpendingQueryVariables>(GetTripSpendingDocument, options);
        }
// @ts-ignore
export function useGetTripSpendingSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetTripSpendingQuery, GetTripSpendingQueryVariables>): Apollo.UseSuspenseQueryResult<GetTripSpendingQuery, GetTripSpendingQueryVariables>;
export function useGetTripSpendingSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTripSpendingQuery, GetTripSpendingQueryVariables>): Apollo.UseSuspenseQueryResult<GetTripSpendingQuery | undefined, GetTripSpendingQueryVariables>;
export function useGetTripSpendingSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTripSpendingQuery, GetTripSpendingQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetTripSpendingQuery, GetTripSpendingQueryVariables>(GetTripSpendingDocument, options);
        }
export type GetTripSpendingQueryHookResult = ReturnType<typeof useGetTripSpendingQuery>;
export type GetTripSpendingLazyQueryHookResult = ReturnType<typeof useGetTripSpendingLazyQuery>;
export type GetTripSpendingSuspenseQueryHookResult = ReturnType<typeof useGetTripSpendingSuspenseQuery>;
export type GetTripSpendingQueryResult = Apollo.QueryResult<GetTripSpendingQuery, GetTripSpendingQueryVariables>;
export const GetSplittersDocument = gql`
    query GetSplitters {
  splitters {
    id
    name
    startDate
    endDate
  }
}
    `;

/**
 * __useGetSplittersQuery__
 *
 * To run a query within a React component, call `useGetSplittersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSplittersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSplittersQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetSplittersQuery(baseOptions?: Apollo.QueryHookOptions<GetSplittersQuery, GetSplittersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetSplittersQuery, GetSplittersQueryVariables>(GetSplittersDocument, options);
      }
export function useGetSplittersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetSplittersQuery, GetSplittersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetSplittersQuery, GetSplittersQueryVariables>(GetSplittersDocument, options);
        }
// @ts-ignore
export function useGetSplittersSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetSplittersQuery, GetSplittersQueryVariables>): Apollo.UseSuspenseQueryResult<GetSplittersQuery, GetSplittersQueryVariables>;
export function useGetSplittersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetSplittersQuery, GetSplittersQueryVariables>): Apollo.UseSuspenseQueryResult<GetSplittersQuery | undefined, GetSplittersQueryVariables>;
export function useGetSplittersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetSplittersQuery, GetSplittersQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetSplittersQuery, GetSplittersQueryVariables>(GetSplittersDocument, options);
        }
export type GetSplittersQueryHookResult = ReturnType<typeof useGetSplittersQuery>;
export type GetSplittersLazyQueryHookResult = ReturnType<typeof useGetSplittersLazyQuery>;
export type GetSplittersSuspenseQueryHookResult = ReturnType<typeof useGetSplittersSuspenseQuery>;
export type GetSplittersQueryResult = Apollo.QueryResult<GetSplittersQuery, GetSplittersQueryVariables>;
export const CreateTripItemDocument = gql`
    mutation CreateTripItem($planId: ID!, $list: TripList!, $name: String!) {
  createTripItem(planId: $planId, list: $list, name: $name) {
    ...TripItemFields
  }
}
    ${TripItemFieldsFragmentDoc}`;
export type CreateTripItemMutationFn = Apollo.MutationFunction<CreateTripItemMutation, CreateTripItemMutationVariables>;

/**
 * __useCreateTripItemMutation__
 *
 * To run a mutation, you first call `useCreateTripItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateTripItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createTripItemMutation, { data, loading, error }] = useCreateTripItemMutation({
 *   variables: {
 *      planId: // value for 'planId'
 *      list: // value for 'list'
 *      name: // value for 'name'
 *   },
 * });
 */
export function useCreateTripItemMutation(baseOptions?: Apollo.MutationHookOptions<CreateTripItemMutation, CreateTripItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateTripItemMutation, CreateTripItemMutationVariables>(CreateTripItemDocument, options);
      }
export type CreateTripItemMutationHookResult = ReturnType<typeof useCreateTripItemMutation>;
export type CreateTripItemMutationResult = Apollo.MutationResult<CreateTripItemMutation>;
export type CreateTripItemMutationOptions = Apollo.BaseMutationOptions<CreateTripItemMutation, CreateTripItemMutationVariables>;
export const UpdateTripItemDocument = gql`
    mutation UpdateTripItem($id: ID!, $list: TripList, $name: String, $notes: String, $done: Boolean, $estimatedCost: Float, $expense: TripItemExpenseInput) {
  updateTripItem(
    id: $id
    list: $list
    name: $name
    notes: $notes
    done: $done
    estimatedCost: $estimatedCost
    expense: $expense
  ) {
    ...TripItemFields
  }
}
    ${TripItemFieldsFragmentDoc}`;
export type UpdateTripItemMutationFn = Apollo.MutationFunction<UpdateTripItemMutation, UpdateTripItemMutationVariables>;

/**
 * __useUpdateTripItemMutation__
 *
 * To run a mutation, you first call `useUpdateTripItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateTripItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateTripItemMutation, { data, loading, error }] = useUpdateTripItemMutation({
 *   variables: {
 *      id: // value for 'id'
 *      list: // value for 'list'
 *      name: // value for 'name'
 *      notes: // value for 'notes'
 *      done: // value for 'done'
 *      estimatedCost: // value for 'estimatedCost'
 *      expense: // value for 'expense'
 *   },
 * });
 */
export function useUpdateTripItemMutation(baseOptions?: Apollo.MutationHookOptions<UpdateTripItemMutation, UpdateTripItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateTripItemMutation, UpdateTripItemMutationVariables>(UpdateTripItemDocument, options);
      }
export type UpdateTripItemMutationHookResult = ReturnType<typeof useUpdateTripItemMutation>;
export type UpdateTripItemMutationResult = Apollo.MutationResult<UpdateTripItemMutation>;
export type UpdateTripItemMutationOptions = Apollo.BaseMutationOptions<UpdateTripItemMutation, UpdateTripItemMutationVariables>;
export const DeleteTripItemDocument = gql`
    mutation DeleteTripItem($id: ID!) {
  deleteTripItem(id: $id)
}
    `;
export type DeleteTripItemMutationFn = Apollo.MutationFunction<DeleteTripItemMutation, DeleteTripItemMutationVariables>;

/**
 * __useDeleteTripItemMutation__
 *
 * To run a mutation, you first call `useDeleteTripItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteTripItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteTripItemMutation, { data, loading, error }] = useDeleteTripItemMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteTripItemMutation(baseOptions?: Apollo.MutationHookOptions<DeleteTripItemMutation, DeleteTripItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteTripItemMutation, DeleteTripItemMutationVariables>(DeleteTripItemDocument, options);
      }
export type DeleteTripItemMutationHookResult = ReturnType<typeof useDeleteTripItemMutation>;
export type DeleteTripItemMutationResult = Apollo.MutationResult<DeleteTripItemMutation>;
export type DeleteTripItemMutationOptions = Apollo.BaseMutationOptions<DeleteTripItemMutation, DeleteTripItemMutationVariables>;
export const SetTripItemCostDocument = gql`
    mutation SetTripItemCost($id: ID!, $amount: Float!, $currency: String!, $personal: Boolean!, $date: String) {
  setTripItemCost(
    id: $id
    amount: $amount
    currency: $currency
    personal: $personal
    date: $date
  ) {
    ...TripItemFields
  }
}
    ${TripItemFieldsFragmentDoc}`;
export type SetTripItemCostMutationFn = Apollo.MutationFunction<SetTripItemCostMutation, SetTripItemCostMutationVariables>;

/**
 * __useSetTripItemCostMutation__
 *
 * To run a mutation, you first call `useSetTripItemCostMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetTripItemCostMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setTripItemCostMutation, { data, loading, error }] = useSetTripItemCostMutation({
 *   variables: {
 *      id: // value for 'id'
 *      amount: // value for 'amount'
 *      currency: // value for 'currency'
 *      personal: // value for 'personal'
 *      date: // value for 'date'
 *   },
 * });
 */
export function useSetTripItemCostMutation(baseOptions?: Apollo.MutationHookOptions<SetTripItemCostMutation, SetTripItemCostMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetTripItemCostMutation, SetTripItemCostMutationVariables>(SetTripItemCostDocument, options);
      }
export type SetTripItemCostMutationHookResult = ReturnType<typeof useSetTripItemCostMutation>;
export type SetTripItemCostMutationResult = Apollo.MutationResult<SetTripItemCostMutation>;
export type SetTripItemCostMutationOptions = Apollo.BaseMutationOptions<SetTripItemCostMutation, SetTripItemCostMutationVariables>;
export const RemoveTripItemCostDocument = gql`
    mutation RemoveTripItemCost($id: ID!) {
  removeTripItemCost(id: $id) {
    ...TripItemFields
  }
}
    ${TripItemFieldsFragmentDoc}`;
export type RemoveTripItemCostMutationFn = Apollo.MutationFunction<RemoveTripItemCostMutation, RemoveTripItemCostMutationVariables>;

/**
 * __useRemoveTripItemCostMutation__
 *
 * To run a mutation, you first call `useRemoveTripItemCostMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRemoveTripItemCostMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [removeTripItemCostMutation, { data, loading, error }] = useRemoveTripItemCostMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useRemoveTripItemCostMutation(baseOptions?: Apollo.MutationHookOptions<RemoveTripItemCostMutation, RemoveTripItemCostMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RemoveTripItemCostMutation, RemoveTripItemCostMutationVariables>(RemoveTripItemCostDocument, options);
      }
export type RemoveTripItemCostMutationHookResult = ReturnType<typeof useRemoveTripItemCostMutation>;
export type RemoveTripItemCostMutationResult = Apollo.MutationResult<RemoveTripItemCostMutation>;
export type RemoveTripItemCostMutationOptions = Apollo.BaseMutationOptions<RemoveTripItemCostMutation, RemoveTripItemCostMutationVariables>;
export const SetPlanSplitterDocument = gql`
    mutation SetPlanSplitter($planId: ID!, $splitterId: ID) {
  setPlanSplitter(planId: $planId, splitterId: $splitterId) {
    id
    splitter {
      id
      url
    }
  }
}
    `;
export type SetPlanSplitterMutationFn = Apollo.MutationFunction<SetPlanSplitterMutation, SetPlanSplitterMutationVariables>;

/**
 * __useSetPlanSplitterMutation__
 *
 * To run a mutation, you first call `useSetPlanSplitterMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetPlanSplitterMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setPlanSplitterMutation, { data, loading, error }] = useSetPlanSplitterMutation({
 *   variables: {
 *      planId: // value for 'planId'
 *      splitterId: // value for 'splitterId'
 *   },
 * });
 */
export function useSetPlanSplitterMutation(baseOptions?: Apollo.MutationHookOptions<SetPlanSplitterMutation, SetPlanSplitterMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetPlanSplitterMutation, SetPlanSplitterMutationVariables>(SetPlanSplitterDocument, options);
      }
export type SetPlanSplitterMutationHookResult = ReturnType<typeof useSetPlanSplitterMutation>;
export type SetPlanSplitterMutationResult = Apollo.MutationResult<SetPlanSplitterMutation>;
export type SetPlanSplitterMutationOptions = Apollo.BaseMutationOptions<SetPlanSplitterMutation, SetPlanSplitterMutationVariables>;
export const CreatePlanSplitterDocument = gql`
    mutation CreatePlanSplitter($planId: ID!, $timeZone: String) {
  createPlanSplitter(planId: $planId, timeZone: $timeZone) {
    id
    splitter {
      id
      url
    }
  }
}
    `;
export type CreatePlanSplitterMutationFn = Apollo.MutationFunction<CreatePlanSplitterMutation, CreatePlanSplitterMutationVariables>;

/**
 * __useCreatePlanSplitterMutation__
 *
 * To run a mutation, you first call `useCreatePlanSplitterMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePlanSplitterMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPlanSplitterMutation, { data, loading, error }] = useCreatePlanSplitterMutation({
 *   variables: {
 *      planId: // value for 'planId'
 *      timeZone: // value for 'timeZone'
 *   },
 * });
 */
export function useCreatePlanSplitterMutation(baseOptions?: Apollo.MutationHookOptions<CreatePlanSplitterMutation, CreatePlanSplitterMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreatePlanSplitterMutation, CreatePlanSplitterMutationVariables>(CreatePlanSplitterDocument, options);
      }
export type CreatePlanSplitterMutationHookResult = ReturnType<typeof useCreatePlanSplitterMutation>;
export type CreatePlanSplitterMutationResult = Apollo.MutationResult<CreatePlanSplitterMutation>;
export type CreatePlanSplitterMutationOptions = Apollo.BaseMutationOptions<CreatePlanSplitterMutation, CreatePlanSplitterMutationVariables>;
export const GetMyPlansDocument = gql`
    query GetMyPlans {
  myPlans {
    id
    title
    startDate
    endDate
    destinations {
      id
      name
    }
  }
}
    `;

/**
 * __useGetMyPlansQuery__
 *
 * To run a query within a React component, call `useGetMyPlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyPlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyPlansQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetMyPlansQuery(baseOptions?: Apollo.QueryHookOptions<GetMyPlansQuery, GetMyPlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetMyPlansQuery, GetMyPlansQueryVariables>(GetMyPlansDocument, options);
      }
export function useGetMyPlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetMyPlansQuery, GetMyPlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetMyPlansQuery, GetMyPlansQueryVariables>(GetMyPlansDocument, options);
        }
// @ts-ignore
export function useGetMyPlansSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetMyPlansQuery, GetMyPlansQueryVariables>): Apollo.UseSuspenseQueryResult<GetMyPlansQuery, GetMyPlansQueryVariables>;
export function useGetMyPlansSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetMyPlansQuery, GetMyPlansQueryVariables>): Apollo.UseSuspenseQueryResult<GetMyPlansQuery | undefined, GetMyPlansQueryVariables>;
export function useGetMyPlansSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetMyPlansQuery, GetMyPlansQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetMyPlansQuery, GetMyPlansQueryVariables>(GetMyPlansDocument, options);
        }
export type GetMyPlansQueryHookResult = ReturnType<typeof useGetMyPlansQuery>;
export type GetMyPlansLazyQueryHookResult = ReturnType<typeof useGetMyPlansLazyQuery>;
export type GetMyPlansSuspenseQueryHookResult = ReturnType<typeof useGetMyPlansSuspenseQuery>;
export type GetMyPlansQueryResult = Apollo.QueryResult<GetMyPlansQuery, GetMyPlansQueryVariables>;
export const GetPlanDocument = gql`
    query GetPlan($id: ID!) {
  plan(id: $id) {
    id
    title
    startDate
    endDate
    calendarSync
    otherCosts {
      name
      amount
    }
    destinations {
      id
      name
    }
  }
}
    `;

/**
 * __useGetPlanQuery__
 *
 * To run a query within a React component, call `useGetPlanQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPlanQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPlanQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetPlanQuery(baseOptions: Apollo.QueryHookOptions<GetPlanQuery, GetPlanQueryVariables> & ({ variables: GetPlanQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetPlanQuery, GetPlanQueryVariables>(GetPlanDocument, options);
      }
export function useGetPlanLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetPlanQuery, GetPlanQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetPlanQuery, GetPlanQueryVariables>(GetPlanDocument, options);
        }
// @ts-ignore
export function useGetPlanSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetPlanQuery, GetPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlanQuery, GetPlanQueryVariables>;
export function useGetPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlanQuery, GetPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlanQuery | undefined, GetPlanQueryVariables>;
export function useGetPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlanQuery, GetPlanQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetPlanQuery, GetPlanQueryVariables>(GetPlanDocument, options);
        }
export type GetPlanQueryHookResult = ReturnType<typeof useGetPlanQuery>;
export type GetPlanLazyQueryHookResult = ReturnType<typeof useGetPlanLazyQuery>;
export type GetPlanSuspenseQueryHookResult = ReturnType<typeof useGetPlanSuspenseQuery>;
export type GetPlanQueryResult = Apollo.QueryResult<GetPlanQuery, GetPlanQueryVariables>;
export const GetDestinationsDocument = gql`
    query GetDestinations {
  destinations {
    id
    name
  }
}
    `;

/**
 * __useGetDestinationsQuery__
 *
 * To run a query within a React component, call `useGetDestinationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDestinationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDestinationsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetDestinationsQuery(baseOptions?: Apollo.QueryHookOptions<GetDestinationsQuery, GetDestinationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetDestinationsQuery, GetDestinationsQueryVariables>(GetDestinationsDocument, options);
      }
export function useGetDestinationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetDestinationsQuery, GetDestinationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetDestinationsQuery, GetDestinationsQueryVariables>(GetDestinationsDocument, options);
        }
// @ts-ignore
export function useGetDestinationsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetDestinationsQuery, GetDestinationsQueryVariables>): Apollo.UseSuspenseQueryResult<GetDestinationsQuery, GetDestinationsQueryVariables>;
export function useGetDestinationsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetDestinationsQuery, GetDestinationsQueryVariables>): Apollo.UseSuspenseQueryResult<GetDestinationsQuery | undefined, GetDestinationsQueryVariables>;
export function useGetDestinationsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetDestinationsQuery, GetDestinationsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetDestinationsQuery, GetDestinationsQueryVariables>(GetDestinationsDocument, options);
        }
export type GetDestinationsQueryHookResult = ReturnType<typeof useGetDestinationsQuery>;
export type GetDestinationsLazyQueryHookResult = ReturnType<typeof useGetDestinationsLazyQuery>;
export type GetDestinationsSuspenseQueryHookResult = ReturnType<typeof useGetDestinationsSuspenseQuery>;
export type GetDestinationsQueryResult = Apollo.QueryResult<GetDestinationsQuery, GetDestinationsQueryVariables>;
export const GetCategoriesDocument = gql`
    query GetCategories {
  categories {
    id
    name
  }
}
    `;

/**
 * __useGetCategoriesQuery__
 *
 * To run a query within a React component, call `useGetCategoriesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetCategoriesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetCategoriesQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetCategoriesQuery(baseOptions?: Apollo.QueryHookOptions<GetCategoriesQuery, GetCategoriesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, options);
      }
export function useGetCategoriesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetCategoriesQuery, GetCategoriesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, options);
        }
// @ts-ignore
export function useGetCategoriesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetCategoriesQuery, GetCategoriesQueryVariables>): Apollo.UseSuspenseQueryResult<GetCategoriesQuery, GetCategoriesQueryVariables>;
export function useGetCategoriesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetCategoriesQuery, GetCategoriesQueryVariables>): Apollo.UseSuspenseQueryResult<GetCategoriesQuery | undefined, GetCategoriesQueryVariables>;
export function useGetCategoriesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetCategoriesQuery, GetCategoriesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetCategoriesQuery, GetCategoriesQueryVariables>(GetCategoriesDocument, options);
        }
export type GetCategoriesQueryHookResult = ReturnType<typeof useGetCategoriesQuery>;
export type GetCategoriesLazyQueryHookResult = ReturnType<typeof useGetCategoriesLazyQuery>;
export type GetCategoriesSuspenseQueryHookResult = ReturnType<typeof useGetCategoriesSuspenseQuery>;
export type GetCategoriesQueryResult = Apollo.QueryResult<GetCategoriesQuery, GetCategoriesQueryVariables>;
export const CreatePlanDocument = gql`
    mutation CreatePlan($title: String!, $startDate: String!, $endDate: String!, $destinationIds: [ID!]!) {
  createPlan(
    title: $title
    startDate: $startDate
    endDate: $endDate
    destinationIds: $destinationIds
  ) {
    id
    title
    startDate
    endDate
    destinations {
      id
      name
    }
  }
}
    `;
export type CreatePlanMutationFn = Apollo.MutationFunction<CreatePlanMutation, CreatePlanMutationVariables>;

/**
 * __useCreatePlanMutation__
 *
 * To run a mutation, you first call `useCreatePlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPlanMutation, { data, loading, error }] = useCreatePlanMutation({
 *   variables: {
 *      title: // value for 'title'
 *      startDate: // value for 'startDate'
 *      endDate: // value for 'endDate'
 *      destinationIds: // value for 'destinationIds'
 *   },
 * });
 */
export function useCreatePlanMutation(baseOptions?: Apollo.MutationHookOptions<CreatePlanMutation, CreatePlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreatePlanMutation, CreatePlanMutationVariables>(CreatePlanDocument, options);
      }
export type CreatePlanMutationHookResult = ReturnType<typeof useCreatePlanMutation>;
export type CreatePlanMutationResult = Apollo.MutationResult<CreatePlanMutation>;
export type CreatePlanMutationOptions = Apollo.BaseMutationOptions<CreatePlanMutation, CreatePlanMutationVariables>;
export const DeletePlanDocument = gql`
    mutation DeletePlan($id: ID!) {
  deletePlan(id: $id)
}
    `;
export type DeletePlanMutationFn = Apollo.MutationFunction<DeletePlanMutation, DeletePlanMutationVariables>;

/**
 * __useDeletePlanMutation__
 *
 * To run a mutation, you first call `useDeletePlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlanMutation, { data, loading, error }] = useDeletePlanMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeletePlanMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlanMutation, DeletePlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlanMutation, DeletePlanMutationVariables>(DeletePlanDocument, options);
      }
export type DeletePlanMutationHookResult = ReturnType<typeof useDeletePlanMutation>;
export type DeletePlanMutationResult = Apollo.MutationResult<DeletePlanMutation>;
export type DeletePlanMutationOptions = Apollo.BaseMutationOptions<DeletePlanMutation, DeletePlanMutationVariables>;
export const GetPlacesForPlanDocument = gql`
    query GetPlacesForPlan($planId: ID!) {
  placesForPlan(planId: $planId) {
    id
    name
    priceRange
    reviewLinks
    notes
    visitStatus
    estimatedCost
    location {
      ...PlaceLocationFields
    }
    destination {
      id
      name
    }
    category {
      id
      name
    }
  }
}
    ${PlaceLocationFieldsFragmentDoc}`;

/**
 * __useGetPlacesForPlanQuery__
 *
 * To run a query within a React component, call `useGetPlacesForPlanQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPlacesForPlanQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPlacesForPlanQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetPlacesForPlanQuery(baseOptions: Apollo.QueryHookOptions<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables> & ({ variables: GetPlacesForPlanQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>(GetPlacesForPlanDocument, options);
      }
export function useGetPlacesForPlanLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>(GetPlacesForPlanDocument, options);
        }
// @ts-ignore
export function useGetPlacesForPlanSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>;
export function useGetPlacesForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetPlacesForPlanQuery | undefined, GetPlacesForPlanQueryVariables>;
export function useGetPlacesForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>(GetPlacesForPlanDocument, options);
        }
export type GetPlacesForPlanQueryHookResult = ReturnType<typeof useGetPlacesForPlanQuery>;
export type GetPlacesForPlanLazyQueryHookResult = ReturnType<typeof useGetPlacesForPlanLazyQuery>;
export type GetPlacesForPlanSuspenseQueryHookResult = ReturnType<typeof useGetPlacesForPlanSuspenseQuery>;
export type GetPlacesForPlanQueryResult = Apollo.QueryResult<GetPlacesForPlanQuery, GetPlacesForPlanQueryVariables>;
export const GetRecommendedPlacesDocument = gql`
    query GetRecommendedPlaces($destinationId: ID!) {
  recommendedPlaces(destinationId: $destinationId) {
    id
    name
    priceRange
    reviewLinks
    notes
    location {
      ...PlaceLocationFields
    }
    category {
      id
      name
    }
  }
}
    ${PlaceLocationFieldsFragmentDoc}`;

/**
 * __useGetRecommendedPlacesQuery__
 *
 * To run a query within a React component, call `useGetRecommendedPlacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetRecommendedPlacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetRecommendedPlacesQuery({
 *   variables: {
 *      destinationId: // value for 'destinationId'
 *   },
 * });
 */
export function useGetRecommendedPlacesQuery(baseOptions: Apollo.QueryHookOptions<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables> & ({ variables: GetRecommendedPlacesQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>(GetRecommendedPlacesDocument, options);
      }
export function useGetRecommendedPlacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>(GetRecommendedPlacesDocument, options);
        }
// @ts-ignore
export function useGetRecommendedPlacesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>): Apollo.UseSuspenseQueryResult<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>;
export function useGetRecommendedPlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>): Apollo.UseSuspenseQueryResult<GetRecommendedPlacesQuery | undefined, GetRecommendedPlacesQueryVariables>;
export function useGetRecommendedPlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>(GetRecommendedPlacesDocument, options);
        }
export type GetRecommendedPlacesQueryHookResult = ReturnType<typeof useGetRecommendedPlacesQuery>;
export type GetRecommendedPlacesLazyQueryHookResult = ReturnType<typeof useGetRecommendedPlacesLazyQuery>;
export type GetRecommendedPlacesSuspenseQueryHookResult = ReturnType<typeof useGetRecommendedPlacesSuspenseQuery>;
export type GetRecommendedPlacesQueryResult = Apollo.QueryResult<GetRecommendedPlacesQuery, GetRecommendedPlacesQueryVariables>;
export const CreatePlaceDocument = gql`
    mutation CreatePlace($name: String!, $planId: ID!, $destinationId: ID!, $categoryId: ID!, $priceRange: String, $reviewLinks: [String!], $notes: String, $location: PlaceLocationInput) {
  createPlace(
    name: $name
    planId: $planId
    destinationId: $destinationId
    categoryId: $categoryId
    priceRange: $priceRange
    reviewLinks: $reviewLinks
    notes: $notes
    location: $location
  ) {
    id
    name
  }
}
    `;
export type CreatePlaceMutationFn = Apollo.MutationFunction<CreatePlaceMutation, CreatePlaceMutationVariables>;

/**
 * __useCreatePlaceMutation__
 *
 * To run a mutation, you first call `useCreatePlaceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePlaceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPlaceMutation, { data, loading, error }] = useCreatePlaceMutation({
 *   variables: {
 *      name: // value for 'name'
 *      planId: // value for 'planId'
 *      destinationId: // value for 'destinationId'
 *      categoryId: // value for 'categoryId'
 *      priceRange: // value for 'priceRange'
 *      reviewLinks: // value for 'reviewLinks'
 *      notes: // value for 'notes'
 *      location: // value for 'location'
 *   },
 * });
 */
export function useCreatePlaceMutation(baseOptions?: Apollo.MutationHookOptions<CreatePlaceMutation, CreatePlaceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreatePlaceMutation, CreatePlaceMutationVariables>(CreatePlaceDocument, options);
      }
export type CreatePlaceMutationHookResult = ReturnType<typeof useCreatePlaceMutation>;
export type CreatePlaceMutationResult = Apollo.MutationResult<CreatePlaceMutation>;
export type CreatePlaceMutationOptions = Apollo.BaseMutationOptions<CreatePlaceMutation, CreatePlaceMutationVariables>;
export const GetScheduledActivitiesForPlanDocument = gql`
    query GetScheduledActivitiesForPlan($planId: ID!) {
  scheduledActivitiesForPlan(planId: $planId) {
    id
    startTime
    endTime
    travelMode
    travelCost
    notes
    calendarEvent {
      id
      url
    }
    calendarConflicts {
      ...CalendarEventFields
    }
    place {
      id
      name
      category {
        name
      }
      destination {
        name
      }
    }
  }
}
    ${CalendarEventFieldsFragmentDoc}`;

/**
 * __useGetScheduledActivitiesForPlanQuery__
 *
 * To run a query within a React component, call `useGetScheduledActivitiesForPlanQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetScheduledActivitiesForPlanQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetScheduledActivitiesForPlanQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetScheduledActivitiesForPlanQuery(baseOptions: Apollo.QueryHookOptions<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables> & ({ variables: GetScheduledActivitiesForPlanQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>(GetScheduledActivitiesForPlanDocument, options);
      }
export function useGetScheduledActivitiesForPlanLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>(GetScheduledActivitiesForPlanDocument, options);
        }
// @ts-ignore
export function useGetScheduledActivitiesForPlanSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>;
export function useGetScheduledActivitiesForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetScheduledActivitiesForPlanQuery | undefined, GetScheduledActivitiesForPlanQueryVariables>;
export function useGetScheduledActivitiesForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>(GetScheduledActivitiesForPlanDocument, options);
        }
export type GetScheduledActivitiesForPlanQueryHookResult = ReturnType<typeof useGetScheduledActivitiesForPlanQuery>;
export type GetScheduledActivitiesForPlanLazyQueryHookResult = ReturnType<typeof useGetScheduledActivitiesForPlanLazyQuery>;
export type GetScheduledActivitiesForPlanSuspenseQueryHookResult = ReturnType<typeof useGetScheduledActivitiesForPlanSuspenseQuery>;
export type GetScheduledActivitiesForPlanQueryResult = Apollo.QueryResult<GetScheduledActivitiesForPlanQuery, GetScheduledActivitiesForPlanQueryVariables>;
export const CreateScheduledActivityDocument = gql`
    mutation CreateScheduledActivity($placeId: ID!, $startTime: String!, $endTime: String!) {
  createScheduledActivity(
    placeId: $placeId
    startTime: $startTime
    endTime: $endTime
  ) {
    id
    startTime
    endTime
    place {
      id
      name
    }
  }
}
    `;
export type CreateScheduledActivityMutationFn = Apollo.MutationFunction<CreateScheduledActivityMutation, CreateScheduledActivityMutationVariables>;

/**
 * __useCreateScheduledActivityMutation__
 *
 * To run a mutation, you first call `useCreateScheduledActivityMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateScheduledActivityMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createScheduledActivityMutation, { data, loading, error }] = useCreateScheduledActivityMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *      startTime: // value for 'startTime'
 *      endTime: // value for 'endTime'
 *   },
 * });
 */
export function useCreateScheduledActivityMutation(baseOptions?: Apollo.MutationHookOptions<CreateScheduledActivityMutation, CreateScheduledActivityMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateScheduledActivityMutation, CreateScheduledActivityMutationVariables>(CreateScheduledActivityDocument, options);
      }
export type CreateScheduledActivityMutationHookResult = ReturnType<typeof useCreateScheduledActivityMutation>;
export type CreateScheduledActivityMutationResult = Apollo.MutationResult<CreateScheduledActivityMutation>;
export type CreateScheduledActivityMutationOptions = Apollo.BaseMutationOptions<CreateScheduledActivityMutation, CreateScheduledActivityMutationVariables>;
export const DeleteScheduledActivityDocument = gql`
    mutation DeleteScheduledActivity($id: ID!) {
  deleteScheduledActivity(id: $id)
}
    `;
export type DeleteScheduledActivityMutationFn = Apollo.MutationFunction<DeleteScheduledActivityMutation, DeleteScheduledActivityMutationVariables>;

/**
 * __useDeleteScheduledActivityMutation__
 *
 * To run a mutation, you first call `useDeleteScheduledActivityMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteScheduledActivityMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteScheduledActivityMutation, { data, loading, error }] = useDeleteScheduledActivityMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteScheduledActivityMutation(baseOptions?: Apollo.MutationHookOptions<DeleteScheduledActivityMutation, DeleteScheduledActivityMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteScheduledActivityMutation, DeleteScheduledActivityMutationVariables>(DeleteScheduledActivityDocument, options);
      }
export type DeleteScheduledActivityMutationHookResult = ReturnType<typeof useDeleteScheduledActivityMutation>;
export type DeleteScheduledActivityMutationResult = Apollo.MutationResult<DeleteScheduledActivityMutation>;
export type DeleteScheduledActivityMutationOptions = Apollo.BaseMutationOptions<DeleteScheduledActivityMutation, DeleteScheduledActivityMutationVariables>;
export const UpdatePlaceVisitStatusDocument = gql`
    mutation UpdatePlaceVisitStatus($id: ID!, $visitStatus: String!) {
  updatePlace(id: $id, visitStatus: $visitStatus) {
    id
    visitStatus
  }
}
    `;
export type UpdatePlaceVisitStatusMutationFn = Apollo.MutationFunction<UpdatePlaceVisitStatusMutation, UpdatePlaceVisitStatusMutationVariables>;

/**
 * __useUpdatePlaceVisitStatusMutation__
 *
 * To run a mutation, you first call `useUpdatePlaceVisitStatusMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePlaceVisitStatusMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePlaceVisitStatusMutation, { data, loading, error }] = useUpdatePlaceVisitStatusMutation({
 *   variables: {
 *      id: // value for 'id'
 *      visitStatus: // value for 'visitStatus'
 *   },
 * });
 */
export function useUpdatePlaceVisitStatusMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePlaceVisitStatusMutation, UpdatePlaceVisitStatusMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePlaceVisitStatusMutation, UpdatePlaceVisitStatusMutationVariables>(UpdatePlaceVisitStatusDocument, options);
      }
export type UpdatePlaceVisitStatusMutationHookResult = ReturnType<typeof useUpdatePlaceVisitStatusMutation>;
export type UpdatePlaceVisitStatusMutationResult = Apollo.MutationResult<UpdatePlaceVisitStatusMutation>;
export type UpdatePlaceVisitStatusMutationOptions = Apollo.BaseMutationOptions<UpdatePlaceVisitStatusMutation, UpdatePlaceVisitStatusMutationVariables>;
export const SetPlaceLocationDocument = gql`
    mutation SetPlaceLocation($id: ID!, $location: PlaceLocationInput) {
  updatePlace(id: $id, location: $location) {
    id
    location {
      ...PlaceLocationFields
    }
  }
}
    ${PlaceLocationFieldsFragmentDoc}`;
export type SetPlaceLocationMutationFn = Apollo.MutationFunction<SetPlaceLocationMutation, SetPlaceLocationMutationVariables>;

/**
 * __useSetPlaceLocationMutation__
 *
 * To run a mutation, you first call `useSetPlaceLocationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetPlaceLocationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setPlaceLocationMutation, { data, loading, error }] = useSetPlaceLocationMutation({
 *   variables: {
 *      id: // value for 'id'
 *      location: // value for 'location'
 *   },
 * });
 */
export function useSetPlaceLocationMutation(baseOptions?: Apollo.MutationHookOptions<SetPlaceLocationMutation, SetPlaceLocationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetPlaceLocationMutation, SetPlaceLocationMutationVariables>(SetPlaceLocationDocument, options);
      }
export type SetPlaceLocationMutationHookResult = ReturnType<typeof useSetPlaceLocationMutation>;
export type SetPlaceLocationMutationResult = Apollo.MutationResult<SetPlaceLocationMutation>;
export type SetPlaceLocationMutationOptions = Apollo.BaseMutationOptions<SetPlaceLocationMutation, SetPlaceLocationMutationVariables>;
export const CreateCategoryDocument = gql`
    mutation CreateCategory($name: String!) {
  createCategory(name: $name) {
    id
    name
  }
}
    `;
export type CreateCategoryMutationFn = Apollo.MutationFunction<CreateCategoryMutation, CreateCategoryMutationVariables>;

/**
 * __useCreateCategoryMutation__
 *
 * To run a mutation, you first call `useCreateCategoryMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCategoryMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCategoryMutation, { data, loading, error }] = useCreateCategoryMutation({
 *   variables: {
 *      name: // value for 'name'
 *   },
 * });
 */
export function useCreateCategoryMutation(baseOptions?: Apollo.MutationHookOptions<CreateCategoryMutation, CreateCategoryMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateCategoryMutation, CreateCategoryMutationVariables>(CreateCategoryDocument, options);
      }
export type CreateCategoryMutationHookResult = ReturnType<typeof useCreateCategoryMutation>;
export type CreateCategoryMutationResult = Apollo.MutationResult<CreateCategoryMutation>;
export type CreateCategoryMutationOptions = Apollo.BaseMutationOptions<CreateCategoryMutation, CreateCategoryMutationVariables>;
export const CreateDestinationDocument = gql`
    mutation CreateDestination($name: String!) {
  createDestination(name: $name) {
    id
    name
  }
}
    `;
export type CreateDestinationMutationFn = Apollo.MutationFunction<CreateDestinationMutation, CreateDestinationMutationVariables>;

/**
 * __useCreateDestinationMutation__
 *
 * To run a mutation, you first call `useCreateDestinationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateDestinationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createDestinationMutation, { data, loading, error }] = useCreateDestinationMutation({
 *   variables: {
 *      name: // value for 'name'
 *   },
 * });
 */
export function useCreateDestinationMutation(baseOptions?: Apollo.MutationHookOptions<CreateDestinationMutation, CreateDestinationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateDestinationMutation, CreateDestinationMutationVariables>(CreateDestinationDocument, options);
      }
export type CreateDestinationMutationHookResult = ReturnType<typeof useCreateDestinationMutation>;
export type CreateDestinationMutationResult = Apollo.MutationResult<CreateDestinationMutation>;
export type CreateDestinationMutationOptions = Apollo.BaseMutationOptions<CreateDestinationMutation, CreateDestinationMutationVariables>;
export const UpdateScheduledActivityDocument = gql`
    mutation UpdateScheduledActivity($id: ID!, $placeId: ID, $startTime: String, $endTime: String) {
  updateScheduledActivity(
    id: $id
    placeId: $placeId
    startTime: $startTime
    endTime: $endTime
  ) {
    id
    startTime
    endTime
    place {
      id
      name
    }
  }
}
    `;
export type UpdateScheduledActivityMutationFn = Apollo.MutationFunction<UpdateScheduledActivityMutation, UpdateScheduledActivityMutationVariables>;

/**
 * __useUpdateScheduledActivityMutation__
 *
 * To run a mutation, you first call `useUpdateScheduledActivityMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateScheduledActivityMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateScheduledActivityMutation, { data, loading, error }] = useUpdateScheduledActivityMutation({
 *   variables: {
 *      id: // value for 'id'
 *      placeId: // value for 'placeId'
 *      startTime: // value for 'startTime'
 *      endTime: // value for 'endTime'
 *   },
 * });
 */
export function useUpdateScheduledActivityMutation(baseOptions?: Apollo.MutationHookOptions<UpdateScheduledActivityMutation, UpdateScheduledActivityMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateScheduledActivityMutation, UpdateScheduledActivityMutationVariables>(UpdateScheduledActivityDocument, options);
      }
export type UpdateScheduledActivityMutationHookResult = ReturnType<typeof useUpdateScheduledActivityMutation>;
export type UpdateScheduledActivityMutationResult = Apollo.MutationResult<UpdateScheduledActivityMutation>;
export type UpdateScheduledActivityMutationOptions = Apollo.BaseMutationOptions<UpdateScheduledActivityMutation, UpdateScheduledActivityMutationVariables>;
export const SetEstimatedCostDocument = gql`
    mutation SetEstimatedCost($id: ID!, $estimatedCost: Float) {
  updatePlace(id: $id, estimatedCost: $estimatedCost) {
    id
    estimatedCost
  }
}
    `;
export type SetEstimatedCostMutationFn = Apollo.MutationFunction<SetEstimatedCostMutation, SetEstimatedCostMutationVariables>;

/**
 * __useSetEstimatedCostMutation__
 *
 * To run a mutation, you first call `useSetEstimatedCostMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetEstimatedCostMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setEstimatedCostMutation, { data, loading, error }] = useSetEstimatedCostMutation({
 *   variables: {
 *      id: // value for 'id'
 *      estimatedCost: // value for 'estimatedCost'
 *   },
 * });
 */
export function useSetEstimatedCostMutation(baseOptions?: Apollo.MutationHookOptions<SetEstimatedCostMutation, SetEstimatedCostMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetEstimatedCostMutation, SetEstimatedCostMutationVariables>(SetEstimatedCostDocument, options);
      }
export type SetEstimatedCostMutationHookResult = ReturnType<typeof useSetEstimatedCostMutation>;
export type SetEstimatedCostMutationResult = Apollo.MutationResult<SetEstimatedCostMutation>;
export type SetEstimatedCostMutationOptions = Apollo.BaseMutationOptions<SetEstimatedCostMutation, SetEstimatedCostMutationVariables>;
export const SetTravelCostDocument = gql`
    mutation SetTravelCost($id: ID!, $travelCost: Float) {
  updateScheduledActivity(id: $id, travelCost: $travelCost) {
    id
    travelCost
  }
}
    `;
export type SetTravelCostMutationFn = Apollo.MutationFunction<SetTravelCostMutation, SetTravelCostMutationVariables>;

/**
 * __useSetTravelCostMutation__
 *
 * To run a mutation, you first call `useSetTravelCostMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetTravelCostMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setTravelCostMutation, { data, loading, error }] = useSetTravelCostMutation({
 *   variables: {
 *      id: // value for 'id'
 *      travelCost: // value for 'travelCost'
 *   },
 * });
 */
export function useSetTravelCostMutation(baseOptions?: Apollo.MutationHookOptions<SetTravelCostMutation, SetTravelCostMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetTravelCostMutation, SetTravelCostMutationVariables>(SetTravelCostDocument, options);
      }
export type SetTravelCostMutationHookResult = ReturnType<typeof useSetTravelCostMutation>;
export type SetTravelCostMutationResult = Apollo.MutationResult<SetTravelCostMutation>;
export type SetTravelCostMutationOptions = Apollo.BaseMutationOptions<SetTravelCostMutation, SetTravelCostMutationVariables>;
export const SetVisitNotesDocument = gql`
    mutation SetVisitNotes($id: ID!, $notes: String) {
  updateScheduledActivity(id: $id, notes: $notes) {
    id
    notes
  }
}
    `;
export type SetVisitNotesMutationFn = Apollo.MutationFunction<SetVisitNotesMutation, SetVisitNotesMutationVariables>;

/**
 * __useSetVisitNotesMutation__
 *
 * To run a mutation, you first call `useSetVisitNotesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetVisitNotesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setVisitNotesMutation, { data, loading, error }] = useSetVisitNotesMutation({
 *   variables: {
 *      id: // value for 'id'
 *      notes: // value for 'notes'
 *   },
 * });
 */
export function useSetVisitNotesMutation(baseOptions?: Apollo.MutationHookOptions<SetVisitNotesMutation, SetVisitNotesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetVisitNotesMutation, SetVisitNotesMutationVariables>(SetVisitNotesDocument, options);
      }
export type SetVisitNotesMutationHookResult = ReturnType<typeof useSetVisitNotesMutation>;
export type SetVisitNotesMutationResult = Apollo.MutationResult<SetVisitNotesMutation>;
export type SetVisitNotesMutationOptions = Apollo.BaseMutationOptions<SetVisitNotesMutation, SetVisitNotesMutationVariables>;
export const SetOtherCostsDocument = gql`
    mutation SetOtherCosts($id: ID!, $otherCosts: [EstimatedCostInput!]!) {
  updatePlan(id: $id, otherCosts: $otherCosts) {
    id
    otherCosts {
      name
      amount
    }
  }
}
    `;
export type SetOtherCostsMutationFn = Apollo.MutationFunction<SetOtherCostsMutation, SetOtherCostsMutationVariables>;

/**
 * __useSetOtherCostsMutation__
 *
 * To run a mutation, you first call `useSetOtherCostsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetOtherCostsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setOtherCostsMutation, { data, loading, error }] = useSetOtherCostsMutation({
 *   variables: {
 *      id: // value for 'id'
 *      otherCosts: // value for 'otherCosts'
 *   },
 * });
 */
export function useSetOtherCostsMutation(baseOptions?: Apollo.MutationHookOptions<SetOtherCostsMutation, SetOtherCostsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetOtherCostsMutation, SetOtherCostsMutationVariables>(SetOtherCostsDocument, options);
      }
export type SetOtherCostsMutationHookResult = ReturnType<typeof useSetOtherCostsMutation>;
export type SetOtherCostsMutationResult = Apollo.MutationResult<SetOtherCostsMutation>;
export type SetOtherCostsMutationOptions = Apollo.BaseMutationOptions<SetOtherCostsMutation, SetOtherCostsMutationVariables>;
export const SetTravelModeDocument = gql`
    mutation SetTravelMode($id: ID!, $travelMode: TravelMode) {
  updateScheduledActivity(id: $id, travelMode: $travelMode) {
    id
    travelMode
  }
}
    `;
export type SetTravelModeMutationFn = Apollo.MutationFunction<SetTravelModeMutation, SetTravelModeMutationVariables>;

/**
 * __useSetTravelModeMutation__
 *
 * To run a mutation, you first call `useSetTravelModeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetTravelModeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setTravelModeMutation, { data, loading, error }] = useSetTravelModeMutation({
 *   variables: {
 *      id: // value for 'id'
 *      travelMode: // value for 'travelMode'
 *   },
 * });
 */
export function useSetTravelModeMutation(baseOptions?: Apollo.MutationHookOptions<SetTravelModeMutation, SetTravelModeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetTravelModeMutation, SetTravelModeMutationVariables>(SetTravelModeDocument, options);
      }
export type SetTravelModeMutationHookResult = ReturnType<typeof useSetTravelModeMutation>;
export type SetTravelModeMutationResult = Apollo.MutationResult<SetTravelModeMutation>;
export type SetTravelModeMutationOptions = Apollo.BaseMutationOptions<SetTravelModeMutation, SetTravelModeMutationVariables>;
export const GetCalendarConflictsDocument = gql`
    query GetCalendarConflicts($startTime: String!, $endTime: String!, $excludeActivityId: ID, $planId: ID) {
  calendarConflicts(
    startTime: $startTime
    endTime: $endTime
    excludeActivityId: $excludeActivityId
    planId: $planId
  ) {
    ...CalendarEventFields
  }
}
    ${CalendarEventFieldsFragmentDoc}`;

/**
 * __useGetCalendarConflictsQuery__
 *
 * To run a query within a React component, call `useGetCalendarConflictsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetCalendarConflictsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetCalendarConflictsQuery({
 *   variables: {
 *      startTime: // value for 'startTime'
 *      endTime: // value for 'endTime'
 *      excludeActivityId: // value for 'excludeActivityId'
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetCalendarConflictsQuery(baseOptions: Apollo.QueryHookOptions<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables> & ({ variables: GetCalendarConflictsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>(GetCalendarConflictsDocument, options);
      }
export function useGetCalendarConflictsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>(GetCalendarConflictsDocument, options);
        }
// @ts-ignore
export function useGetCalendarConflictsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>): Apollo.UseSuspenseQueryResult<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>;
export function useGetCalendarConflictsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>): Apollo.UseSuspenseQueryResult<GetCalendarConflictsQuery | undefined, GetCalendarConflictsQueryVariables>;
export function useGetCalendarConflictsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>(GetCalendarConflictsDocument, options);
        }
export type GetCalendarConflictsQueryHookResult = ReturnType<typeof useGetCalendarConflictsQuery>;
export type GetCalendarConflictsLazyQueryHookResult = ReturnType<typeof useGetCalendarConflictsLazyQuery>;
export type GetCalendarConflictsSuspenseQueryHookResult = ReturnType<typeof useGetCalendarConflictsSuspenseQuery>;
export type GetCalendarConflictsQueryResult = Apollo.QueryResult<GetCalendarConflictsQuery, GetCalendarConflictsQueryVariables>;
export const SetPlanCalendarSyncDocument = gql`
    mutation SetPlanCalendarSync($planId: ID!, $enabled: Boolean!) {
  setPlanCalendarSync(planId: $planId, enabled: $enabled) {
    id
    calendarSync
  }
}
    `;
export type SetPlanCalendarSyncMutationFn = Apollo.MutationFunction<SetPlanCalendarSyncMutation, SetPlanCalendarSyncMutationVariables>;

/**
 * __useSetPlanCalendarSyncMutation__
 *
 * To run a mutation, you first call `useSetPlanCalendarSyncMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetPlanCalendarSyncMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setPlanCalendarSyncMutation, { data, loading, error }] = useSetPlanCalendarSyncMutation({
 *   variables: {
 *      planId: // value for 'planId'
 *      enabled: // value for 'enabled'
 *   },
 * });
 */
export function useSetPlanCalendarSyncMutation(baseOptions?: Apollo.MutationHookOptions<SetPlanCalendarSyncMutation, SetPlanCalendarSyncMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetPlanCalendarSyncMutation, SetPlanCalendarSyncMutationVariables>(SetPlanCalendarSyncDocument, options);
      }
export type SetPlanCalendarSyncMutationHookResult = ReturnType<typeof useSetPlanCalendarSyncMutation>;
export type SetPlanCalendarSyncMutationResult = Apollo.MutationResult<SetPlanCalendarSyncMutation>;
export type SetPlanCalendarSyncMutationOptions = Apollo.BaseMutationOptions<SetPlanCalendarSyncMutation, SetPlanCalendarSyncMutationVariables>;
export const UpdatePlanDetailsDocument = gql`
    mutation UpdatePlanDetails($id: ID!, $title: String, $startDate: String, $endDate: String) {
  updatePlan(id: $id, title: $title, startDate: $startDate, endDate: $endDate) {
    id
    title
    startDate
    endDate
  }
}
    `;
export type UpdatePlanDetailsMutationFn = Apollo.MutationFunction<UpdatePlanDetailsMutation, UpdatePlanDetailsMutationVariables>;

/**
 * __useUpdatePlanDetailsMutation__
 *
 * To run a mutation, you first call `useUpdatePlanDetailsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePlanDetailsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePlanDetailsMutation, { data, loading, error }] = useUpdatePlanDetailsMutation({
 *   variables: {
 *      id: // value for 'id'
 *      title: // value for 'title'
 *      startDate: // value for 'startDate'
 *      endDate: // value for 'endDate'
 *   },
 * });
 */
export function useUpdatePlanDetailsMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePlanDetailsMutation, UpdatePlanDetailsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePlanDetailsMutation, UpdatePlanDetailsMutationVariables>(UpdatePlanDetailsDocument, options);
      }
export type UpdatePlanDetailsMutationHookResult = ReturnType<typeof useUpdatePlanDetailsMutation>;
export type UpdatePlanDetailsMutationResult = Apollo.MutationResult<UpdatePlanDetailsMutation>;
export type UpdatePlanDetailsMutationOptions = Apollo.BaseMutationOptions<UpdatePlanDetailsMutation, UpdatePlanDetailsMutationVariables>;
export const UpdatePlaceDetailsDocument = gql`
    mutation UpdatePlaceDetails($id: ID!, $name: String, $priceRange: String, $notes: String) {
  updatePlace(id: $id, name: $name, priceRange: $priceRange, notes: $notes) {
    id
    name
    priceRange
    notes
  }
}
    `;
export type UpdatePlaceDetailsMutationFn = Apollo.MutationFunction<UpdatePlaceDetailsMutation, UpdatePlaceDetailsMutationVariables>;

/**
 * __useUpdatePlaceDetailsMutation__
 *
 * To run a mutation, you first call `useUpdatePlaceDetailsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePlaceDetailsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePlaceDetailsMutation, { data, loading, error }] = useUpdatePlaceDetailsMutation({
 *   variables: {
 *      id: // value for 'id'
 *      name: // value for 'name'
 *      priceRange: // value for 'priceRange'
 *      notes: // value for 'notes'
 *   },
 * });
 */
export function useUpdatePlaceDetailsMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePlaceDetailsMutation, UpdatePlaceDetailsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePlaceDetailsMutation, UpdatePlaceDetailsMutationVariables>(UpdatePlaceDetailsDocument, options);
      }
export type UpdatePlaceDetailsMutationHookResult = ReturnType<typeof useUpdatePlaceDetailsMutation>;
export type UpdatePlaceDetailsMutationResult = Apollo.MutationResult<UpdatePlaceDetailsMutation>;
export type UpdatePlaceDetailsMutationOptions = Apollo.BaseMutationOptions<UpdatePlaceDetailsMutation, UpdatePlaceDetailsMutationVariables>;
export const DeletePlaceDocument = gql`
    mutation DeletePlace($id: ID!) {
  deletePlace(id: $id)
}
    `;
export type DeletePlaceMutationFn = Apollo.MutationFunction<DeletePlaceMutation, DeletePlaceMutationVariables>;

/**
 * __useDeletePlaceMutation__
 *
 * To run a mutation, you first call `useDeletePlaceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlaceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlaceMutation, { data, loading, error }] = useDeletePlaceMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeletePlaceMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlaceMutation, DeletePlaceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlaceMutation, DeletePlaceMutationVariables>(DeletePlaceDocument, options);
      }
export type DeletePlaceMutationHookResult = ReturnType<typeof useDeletePlaceMutation>;
export type DeletePlaceMutationResult = Apollo.MutationResult<DeletePlaceMutation>;
export type DeletePlaceMutationOptions = Apollo.BaseMutationOptions<DeletePlaceMutation, DeletePlaceMutationVariables>;
export const MeDocument = gql`
    query Me {
  me {
    id
    name
    email
    avatar
  }
}
    `;

/**
 * __useMeQuery__
 *
 * To run a query within a React component, call `useMeQuery` and pass it any options that fit your needs.
 * When your component renders, `useMeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMeQuery({
 *   variables: {
 *   },
 * });
 */
export function useMeQuery(baseOptions?: Apollo.QueryHookOptions<MeQuery, MeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<MeQuery, MeQueryVariables>(MeDocument, options);
      }
export function useMeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<MeQuery, MeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<MeQuery, MeQueryVariables>(MeDocument, options);
        }
// @ts-ignore
export function useMeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>): Apollo.UseSuspenseQueryResult<MeQuery, MeQueryVariables>;
export function useMeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>): Apollo.UseSuspenseQueryResult<MeQuery | undefined, MeQueryVariables>;
export function useMeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<MeQuery, MeQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<MeQuery, MeQueryVariables>(MeDocument, options);
        }
export type MeQueryHookResult = ReturnType<typeof useMeQuery>;
export type MeLazyQueryHookResult = ReturnType<typeof useMeLazyQuery>;
export type MeSuspenseQueryHookResult = ReturnType<typeof useMeSuspenseQuery>;
export type MeQueryResult = Apollo.QueryResult<MeQuery, MeQueryVariables>;
export const GetWardrobeDocument = gql`
    query GetWardrobe {
  wardrobe {
    ...WardrobeItemFields
  }
  lostItems: wardrobe(lost: true) {
    ...WardrobeItemFields
  }
}
    ${WardrobeItemFieldsFragmentDoc}`;

/**
 * __useGetWardrobeQuery__
 *
 * To run a query within a React component, call `useGetWardrobeQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetWardrobeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetWardrobeQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetWardrobeQuery(baseOptions?: Apollo.QueryHookOptions<GetWardrobeQuery, GetWardrobeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetWardrobeQuery, GetWardrobeQueryVariables>(GetWardrobeDocument, options);
      }
export function useGetWardrobeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetWardrobeQuery, GetWardrobeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetWardrobeQuery, GetWardrobeQueryVariables>(GetWardrobeDocument, options);
        }
// @ts-ignore
export function useGetWardrobeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetWardrobeQuery, GetWardrobeQueryVariables>): Apollo.UseSuspenseQueryResult<GetWardrobeQuery, GetWardrobeQueryVariables>;
export function useGetWardrobeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetWardrobeQuery, GetWardrobeQueryVariables>): Apollo.UseSuspenseQueryResult<GetWardrobeQuery | undefined, GetWardrobeQueryVariables>;
export function useGetWardrobeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetWardrobeQuery, GetWardrobeQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetWardrobeQuery, GetWardrobeQueryVariables>(GetWardrobeDocument, options);
        }
export type GetWardrobeQueryHookResult = ReturnType<typeof useGetWardrobeQuery>;
export type GetWardrobeLazyQueryHookResult = ReturnType<typeof useGetWardrobeLazyQuery>;
export type GetWardrobeSuspenseQueryHookResult = ReturnType<typeof useGetWardrobeSuspenseQuery>;
export type GetWardrobeQueryResult = Apollo.QueryResult<GetWardrobeQuery, GetWardrobeQueryVariables>;
export const GetWardrobeItemPhotoDocument = gql`
    query GetWardrobeItemPhoto($id: ID!) {
  wardrobeItem(id: $id) {
    id
    photo
  }
}
    `;

/**
 * __useGetWardrobeItemPhotoQuery__
 *
 * To run a query within a React component, call `useGetWardrobeItemPhotoQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetWardrobeItemPhotoQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetWardrobeItemPhotoQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetWardrobeItemPhotoQuery(baseOptions: Apollo.QueryHookOptions<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables> & ({ variables: GetWardrobeItemPhotoQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>(GetWardrobeItemPhotoDocument, options);
      }
export function useGetWardrobeItemPhotoLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>(GetWardrobeItemPhotoDocument, options);
        }
// @ts-ignore
export function useGetWardrobeItemPhotoSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>): Apollo.UseSuspenseQueryResult<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>;
export function useGetWardrobeItemPhotoSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>): Apollo.UseSuspenseQueryResult<GetWardrobeItemPhotoQuery | undefined, GetWardrobeItemPhotoQueryVariables>;
export function useGetWardrobeItemPhotoSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>(GetWardrobeItemPhotoDocument, options);
        }
export type GetWardrobeItemPhotoQueryHookResult = ReturnType<typeof useGetWardrobeItemPhotoQuery>;
export type GetWardrobeItemPhotoLazyQueryHookResult = ReturnType<typeof useGetWardrobeItemPhotoLazyQuery>;
export type GetWardrobeItemPhotoSuspenseQueryHookResult = ReturnType<typeof useGetWardrobeItemPhotoSuspenseQuery>;
export type GetWardrobeItemPhotoQueryResult = Apollo.QueryResult<GetWardrobeItemPhotoQuery, GetWardrobeItemPhotoQueryVariables>;
export const GetOutfitsForPlanDocument = gql`
    query GetOutfitsForPlan($planId: ID!) {
  outfitsForPlan(planId: $planId) {
    ...OutfitFields
  }
}
    ${OutfitFieldsFragmentDoc}`;

/**
 * __useGetOutfitsForPlanQuery__
 *
 * To run a query within a React component, call `useGetOutfitsForPlanQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetOutfitsForPlanQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetOutfitsForPlanQuery({
 *   variables: {
 *      planId: // value for 'planId'
 *   },
 * });
 */
export function useGetOutfitsForPlanQuery(baseOptions: Apollo.QueryHookOptions<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables> & ({ variables: GetOutfitsForPlanQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>(GetOutfitsForPlanDocument, options);
      }
export function useGetOutfitsForPlanLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>(GetOutfitsForPlanDocument, options);
        }
// @ts-ignore
export function useGetOutfitsForPlanSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>;
export function useGetOutfitsForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>): Apollo.UseSuspenseQueryResult<GetOutfitsForPlanQuery | undefined, GetOutfitsForPlanQueryVariables>;
export function useGetOutfitsForPlanSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>(GetOutfitsForPlanDocument, options);
        }
export type GetOutfitsForPlanQueryHookResult = ReturnType<typeof useGetOutfitsForPlanQuery>;
export type GetOutfitsForPlanLazyQueryHookResult = ReturnType<typeof useGetOutfitsForPlanLazyQuery>;
export type GetOutfitsForPlanSuspenseQueryHookResult = ReturnType<typeof useGetOutfitsForPlanSuspenseQuery>;
export type GetOutfitsForPlanQueryResult = Apollo.QueryResult<GetOutfitsForPlanQuery, GetOutfitsForPlanQueryVariables>;
export const CreateWardrobeItemDocument = gql`
    mutation CreateWardrobeItem($name: String!, $type: WardrobeItemType!, $color: String, $warmth: Warmth, $waterproof: Boolean, $quantity: Int, $notes: String) {
  createWardrobeItem(
    name: $name
    type: $type
    color: $color
    warmth: $warmth
    waterproof: $waterproof
    quantity: $quantity
    notes: $notes
  ) {
    ...WardrobeItemFields
  }
}
    ${WardrobeItemFieldsFragmentDoc}`;
export type CreateWardrobeItemMutationFn = Apollo.MutationFunction<CreateWardrobeItemMutation, CreateWardrobeItemMutationVariables>;

/**
 * __useCreateWardrobeItemMutation__
 *
 * To run a mutation, you first call `useCreateWardrobeItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateWardrobeItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createWardrobeItemMutation, { data, loading, error }] = useCreateWardrobeItemMutation({
 *   variables: {
 *      name: // value for 'name'
 *      type: // value for 'type'
 *      color: // value for 'color'
 *      warmth: // value for 'warmth'
 *      waterproof: // value for 'waterproof'
 *      quantity: // value for 'quantity'
 *      notes: // value for 'notes'
 *   },
 * });
 */
export function useCreateWardrobeItemMutation(baseOptions?: Apollo.MutationHookOptions<CreateWardrobeItemMutation, CreateWardrobeItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateWardrobeItemMutation, CreateWardrobeItemMutationVariables>(CreateWardrobeItemDocument, options);
      }
export type CreateWardrobeItemMutationHookResult = ReturnType<typeof useCreateWardrobeItemMutation>;
export type CreateWardrobeItemMutationResult = Apollo.MutationResult<CreateWardrobeItemMutation>;
export type CreateWardrobeItemMutationOptions = Apollo.BaseMutationOptions<CreateWardrobeItemMutation, CreateWardrobeItemMutationVariables>;
export const UpdateWardrobeItemDocument = gql`
    mutation UpdateWardrobeItem($id: ID!, $name: String, $type: WardrobeItemType, $color: String, $warmth: Warmth, $waterproof: Boolean, $quantity: Int, $notes: String, $lostOn: String, $lostNote: String) {
  updateWardrobeItem(
    id: $id
    name: $name
    type: $type
    color: $color
    warmth: $warmth
    waterproof: $waterproof
    quantity: $quantity
    notes: $notes
    lostOn: $lostOn
    lostNote: $lostNote
  ) {
    ...WardrobeItemFields
  }
}
    ${WardrobeItemFieldsFragmentDoc}`;
export type UpdateWardrobeItemMutationFn = Apollo.MutationFunction<UpdateWardrobeItemMutation, UpdateWardrobeItemMutationVariables>;

/**
 * __useUpdateWardrobeItemMutation__
 *
 * To run a mutation, you first call `useUpdateWardrobeItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateWardrobeItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateWardrobeItemMutation, { data, loading, error }] = useUpdateWardrobeItemMutation({
 *   variables: {
 *      id: // value for 'id'
 *      name: // value for 'name'
 *      type: // value for 'type'
 *      color: // value for 'color'
 *      warmth: // value for 'warmth'
 *      waterproof: // value for 'waterproof'
 *      quantity: // value for 'quantity'
 *      notes: // value for 'notes'
 *      lostOn: // value for 'lostOn'
 *      lostNote: // value for 'lostNote'
 *   },
 * });
 */
export function useUpdateWardrobeItemMutation(baseOptions?: Apollo.MutationHookOptions<UpdateWardrobeItemMutation, UpdateWardrobeItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateWardrobeItemMutation, UpdateWardrobeItemMutationVariables>(UpdateWardrobeItemDocument, options);
      }
export type UpdateWardrobeItemMutationHookResult = ReturnType<typeof useUpdateWardrobeItemMutation>;
export type UpdateWardrobeItemMutationResult = Apollo.MutationResult<UpdateWardrobeItemMutation>;
export type UpdateWardrobeItemMutationOptions = Apollo.BaseMutationOptions<UpdateWardrobeItemMutation, UpdateWardrobeItemMutationVariables>;
export const SetWardrobeItemPhotoDocument = gql`
    mutation SetWardrobeItemPhoto($id: ID!, $photo: String!, $thumbnail: String!) {
  setWardrobeItemPhoto(id: $id, photo: $photo, thumbnail: $thumbnail) {
    id
    thumbnail
  }
}
    `;
export type SetWardrobeItemPhotoMutationFn = Apollo.MutationFunction<SetWardrobeItemPhotoMutation, SetWardrobeItemPhotoMutationVariables>;

/**
 * __useSetWardrobeItemPhotoMutation__
 *
 * To run a mutation, you first call `useSetWardrobeItemPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetWardrobeItemPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setWardrobeItemPhotoMutation, { data, loading, error }] = useSetWardrobeItemPhotoMutation({
 *   variables: {
 *      id: // value for 'id'
 *      photo: // value for 'photo'
 *      thumbnail: // value for 'thumbnail'
 *   },
 * });
 */
export function useSetWardrobeItemPhotoMutation(baseOptions?: Apollo.MutationHookOptions<SetWardrobeItemPhotoMutation, SetWardrobeItemPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetWardrobeItemPhotoMutation, SetWardrobeItemPhotoMutationVariables>(SetWardrobeItemPhotoDocument, options);
      }
export type SetWardrobeItemPhotoMutationHookResult = ReturnType<typeof useSetWardrobeItemPhotoMutation>;
export type SetWardrobeItemPhotoMutationResult = Apollo.MutationResult<SetWardrobeItemPhotoMutation>;
export type SetWardrobeItemPhotoMutationOptions = Apollo.BaseMutationOptions<SetWardrobeItemPhotoMutation, SetWardrobeItemPhotoMutationVariables>;
export const RemoveWardrobeItemPhotoDocument = gql`
    mutation RemoveWardrobeItemPhoto($id: ID!) {
  removeWardrobeItemPhoto(id: $id) {
    id
    thumbnail
  }
}
    `;
export type RemoveWardrobeItemPhotoMutationFn = Apollo.MutationFunction<RemoveWardrobeItemPhotoMutation, RemoveWardrobeItemPhotoMutationVariables>;

/**
 * __useRemoveWardrobeItemPhotoMutation__
 *
 * To run a mutation, you first call `useRemoveWardrobeItemPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRemoveWardrobeItemPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [removeWardrobeItemPhotoMutation, { data, loading, error }] = useRemoveWardrobeItemPhotoMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useRemoveWardrobeItemPhotoMutation(baseOptions?: Apollo.MutationHookOptions<RemoveWardrobeItemPhotoMutation, RemoveWardrobeItemPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RemoveWardrobeItemPhotoMutation, RemoveWardrobeItemPhotoMutationVariables>(RemoveWardrobeItemPhotoDocument, options);
      }
export type RemoveWardrobeItemPhotoMutationHookResult = ReturnType<typeof useRemoveWardrobeItemPhotoMutation>;
export type RemoveWardrobeItemPhotoMutationResult = Apollo.MutationResult<RemoveWardrobeItemPhotoMutation>;
export type RemoveWardrobeItemPhotoMutationOptions = Apollo.BaseMutationOptions<RemoveWardrobeItemPhotoMutation, RemoveWardrobeItemPhotoMutationVariables>;
export const DeleteWardrobeItemDocument = gql`
    mutation DeleteWardrobeItem($id: ID!) {
  deleteWardrobeItem(id: $id)
}
    `;
export type DeleteWardrobeItemMutationFn = Apollo.MutationFunction<DeleteWardrobeItemMutation, DeleteWardrobeItemMutationVariables>;

/**
 * __useDeleteWardrobeItemMutation__
 *
 * To run a mutation, you first call `useDeleteWardrobeItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteWardrobeItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteWardrobeItemMutation, { data, loading, error }] = useDeleteWardrobeItemMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteWardrobeItemMutation(baseOptions?: Apollo.MutationHookOptions<DeleteWardrobeItemMutation, DeleteWardrobeItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteWardrobeItemMutation, DeleteWardrobeItemMutationVariables>(DeleteWardrobeItemDocument, options);
      }
export type DeleteWardrobeItemMutationHookResult = ReturnType<typeof useDeleteWardrobeItemMutation>;
export type DeleteWardrobeItemMutationResult = Apollo.MutationResult<DeleteWardrobeItemMutation>;
export type DeleteWardrobeItemMutationOptions = Apollo.BaseMutationOptions<DeleteWardrobeItemMutation, DeleteWardrobeItemMutationVariables>;
export const UpsertOutfitDocument = gql`
    mutation UpsertOutfit($planId: ID!, $date: String!, $occasion: String, $itemIds: [ID!]!, $note: String) {
  upsertOutfit(
    planId: $planId
    date: $date
    occasion: $occasion
    itemIds: $itemIds
    note: $note
  ) {
    ...OutfitFields
  }
}
    ${OutfitFieldsFragmentDoc}`;
export type UpsertOutfitMutationFn = Apollo.MutationFunction<UpsertOutfitMutation, UpsertOutfitMutationVariables>;

/**
 * __useUpsertOutfitMutation__
 *
 * To run a mutation, you first call `useUpsertOutfitMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpsertOutfitMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [upsertOutfitMutation, { data, loading, error }] = useUpsertOutfitMutation({
 *   variables: {
 *      planId: // value for 'planId'
 *      date: // value for 'date'
 *      occasion: // value for 'occasion'
 *      itemIds: // value for 'itemIds'
 *      note: // value for 'note'
 *   },
 * });
 */
export function useUpsertOutfitMutation(baseOptions?: Apollo.MutationHookOptions<UpsertOutfitMutation, UpsertOutfitMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpsertOutfitMutation, UpsertOutfitMutationVariables>(UpsertOutfitDocument, options);
      }
export type UpsertOutfitMutationHookResult = ReturnType<typeof useUpsertOutfitMutation>;
export type UpsertOutfitMutationResult = Apollo.MutationResult<UpsertOutfitMutation>;
export type UpsertOutfitMutationOptions = Apollo.BaseMutationOptions<UpsertOutfitMutation, UpsertOutfitMutationVariables>;
export const DeleteOutfitDocument = gql`
    mutation DeleteOutfit($id: ID!) {
  deleteOutfit(id: $id)
}
    `;
export type DeleteOutfitMutationFn = Apollo.MutationFunction<DeleteOutfitMutation, DeleteOutfitMutationVariables>;

/**
 * __useDeleteOutfitMutation__
 *
 * To run a mutation, you first call `useDeleteOutfitMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteOutfitMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteOutfitMutation, { data, loading, error }] = useDeleteOutfitMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteOutfitMutation(baseOptions?: Apollo.MutationHookOptions<DeleteOutfitMutation, DeleteOutfitMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteOutfitMutation, DeleteOutfitMutationVariables>(DeleteOutfitDocument, options);
      }
export type DeleteOutfitMutationHookResult = ReturnType<typeof useDeleteOutfitMutation>;
export type DeleteOutfitMutationResult = Apollo.MutationResult<DeleteOutfitMutation>;
export type DeleteOutfitMutationOptions = Apollo.BaseMutationOptions<DeleteOutfitMutation, DeleteOutfitMutationVariables>;