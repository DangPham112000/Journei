import type { GetTripSpendingQuery, TripItemFieldsFragment, TripList } from '../__generated__/graphql';

export type TripItem = TripItemFieldsFragment;
export type TripSpending = NonNullable<GetTripSpendingQuery['tripSpending']>;
export type TripExpense = TripSpending['expenses'][number];

export const TRIP_LISTS: { value: TripList; label: string; example: string }[] = [
  { value: 'PREPARE', label: 'To prepare', example: 'Travel insurance' },
  { value: 'BUY_BEFORE', label: 'To buy before the trip', example: 'Heat patches x20' },
  { value: 'BUY_DURING', label: 'To buy on the trip', example: 'Tea for mum' },
];

/** The expense an item was paid with; undefined when it has none or it was deleted. */
export const expenseOf = (item: TripItem, spending: TripSpending | null | undefined) =>
  spending?.expenses.find((e) => e.id === item.expense?.id && e.personal === item.expense.personal);
