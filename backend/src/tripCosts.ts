import { randomUUID } from 'crypto';
import type { IPlan } from './models/Plan';
import { TripItem, type ITripItem } from './models/TripItem';
import {
  addExpense,
  deleteExpense,
  isNotFound,
  updateExpenseMoney,
  type ExpenseRef,
  type Money,
} from './billSplitter';

// What was paid for an item of a trip's lists is an expense in the plan's splitter (DAN-144). The
// item keeps only a reference to it.

const refOf = (expense: ExpenseRef): ExpenseRef => ({ id: expense.id, personal: expense.personal });

/** The id that makes adding this item's expense safe to repeat, and whether it was sent before. */
async function expenseRequest(item: ITripItem, personal: boolean) {
  const fresh = await TripItem.findOneAndUpdate(
    { _id: item._id, 'expenseRequest.personal': { $ne: personal } },
    { $set: { expenseRequest: { id: randomUUID(), personal } } },
    { new: true },
  );
  if (fresh) return { id: fresh.expenseRequest!.id, repeated: false };
  const pending = await TripItem.findById(item._id);
  if (!pending?.expenseRequest) throw new Error('This item just changed. Try again.');
  return { id: pending.expenseRequest.id, repeated: true };
}

/** Save what an item cost, as a new expense or as a change to the one it has, and tick it off. */
export async function saveItemCost(
  item: ITripItem,
  plan: IPlan,
  token: string,
  cost: Money & { personal: boolean; date?: string },
): Promise<void> {
  const splitterId = plan.splitter!.id;
  const money = { amount: cost.amount, currency: cost.currency };
  const old = item.expense ? refOf(item.expense) : null;

  if (old && old.personal === cost.personal) {
    try {
      await updateExpenseMoney(token, splitterId, old, money);
      await TripItem.updateOne({ _id: item._id }, { $set: { done: true } });
      return;
    } catch (error) {
      // Deleted in Bill Splitter: add it again below.
      if (!isNotFound(error)) throw error;
    }
  }

  const request = await expenseRequest(item, cost.personal);
  const added = await addExpense(
    token,
    splitterId,
    {
      description: item.name,
      date: cost.date,
      category: item.list === 'PREPARE' ? undefined : 'shopping',
      requestId: request.id,
    },
    money,
    cost.personal,
  );
  // The earlier try may have gone through with another amount.
  if (request.repeated) await updateExpenseMoney(token, splitterId, added, money);
  await TripItem.updateOne(
    { _id: item._id },
    { $set: { expense: { app: 'bill-splitter', ...added }, expenseRequest: null, done: true } },
  );
  // Moved between the group's expenses and the user's own.
  if (old && old.personal !== cost.personal) await deleteExpense(token, old);
}

/** Delete the item's expense in Bill Splitter. The item itself stays, ticked or not. */
export async function removeItemCost(item: ITripItem, token: string): Promise<void> {
  if (item.expense) await deleteExpense(token, refOf(item.expense));
  await TripItem.updateOne({ _id: item._id }, { $set: { expense: null } });
}
