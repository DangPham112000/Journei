import { AppError, callApp } from './appClient';
import { logger } from './utils/logger';

// Client for Bill Splitter's GraphQL API (DAN-94). Real spending lives only there: Journei keeps
// references and reads the amounts live, so a change made in either app shows in both.

/** Internal address on the shared `ecosystem` Docker network (alias set in Bill Splitter's compose). */
const graphqlUrl = () =>
  process.env.BILL_SPLITTER_GRAPHQL_URL || 'http://bill-splitter-backend:4000/graphql';

/** Public origin of Bill Splitter, for links shown to the user. */
const origin = () =>
  (process.env.BILL_SPLITTER_URL || 'https://bills.dantepham.site').replace(/\/$/, '');

export const splitterUrl = (splitterId: string) => `${origin()}/s/${encodeURIComponent(splitterId)}`;

export const isNotFound = (error: unknown) =>
  error instanceof AppError && error.code === 'NOT_FOUND';

/** Bill Splitter's own message when it gave one, otherwise a plain one. */
async function call<T>(token: string, query: string, variables: Record<string, unknown> = {}) {
  try {
    return await callApp<T>({ name: 'Bill Splitter', graphqlUrl: graphqlUrl() }, token, query, variables);
  } catch (error) {
    logger.warn({ err: error }, 'Bill Splitter call failed');
    const code = error instanceof AppError ? error.code : undefined;
    if (!code || code === 'INTERNAL_SERVER_ERROR' || code === 'GRAPHQL_VALIDATION_FAILED') {
      throw new AppError('Could not reach Bill Splitter. Try again in a moment.');
    }
    throw error;
  }
}

// Bill Splitter counts in a currency's smallest unit (đồng, but fen for yuan); Journei's API uses
// the amount as people write it.
const unit = (currency: string) =>
  10 **
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits!;
const toMinor = (amount: number, currency: string) => Math.round(amount * unit(currency));
const toMajor = (amount: number, currency: string) => amount / unit(currency);

export interface SplitterSummary {
  id: string;
  name: string;
  /** yyyy-MM-dd */
  startDate: string | null;
  endDate: string | null;
}

export async function listSplitters(token: string): Promise<SplitterSummary[]> {
  const data = await call<{ mySplitters: SplitterSummary[] }>(
    token,
    'query { mySplitters { id name startDate endDate } }',
  );
  return data.mySplitters;
}

export async function createSplitter(
  token: string,
  input: { name: string; startDate: string; endDate: string; adminName: string },
): Promise<string> {
  const data = await call<{ createSplitter: { id: string } }>(
    token,
    'mutation ($input: CreateSplitterInput!) { createSplitter(input: $input) { id } }',
    { input },
  );
  return data.createSplitter.id;
}

/** Where an expense lives: the group's expenses, or the user's private ones. */
export interface ExpenseRef {
  id: string;
  personal: boolean;
}

/** An amount as people write it, e.g. 12.5 CNY. */
export interface Money {
  amount: number;
  currency: string;
}

interface RawExpense {
  id: string;
  description: string;
  date: string;
  amount: number;
  estimated: boolean;
  original: Money | null;
}

interface RawTransaction extends RawExpense {
  type: string;
  canEdit: boolean;
  paidFromFund: boolean;
  paidBy: { displayName: string } | null;
  split: { participants: { member: { id: string }; amount: number }[] } | null;
}

interface RawSplitter {
  id: string;
  name: string;
  settlementCurrency: string;
  members: { id: string }[];
  me: { id: string } | null;
  mySpending: { total: number; personal: number; groupShare: number; expenses: RawExpense[] } | null;
  transactions: RawTransaction[];
}

const EXPENSE = 'id description date amount estimated original { currency amount }';

/** What was really spent on a trip, as the signed-in user sees it in Bill Splitter. */
export async function getSpending(token: string, splitterId: string) {
  const { splitter } = await call<{ splitter: RawSplitter }>(
    token,
    `query ($id: ID!) {
      splitter(id: $id) {
        id name settlementCurrency
        members { id }
        me { id }
        mySpending { total personal groupShare expenses { ${EXPENSE} } }
        transactions {
          ${EXPENSE} type canEdit paidFromFund
          paidBy { displayName }
          split { participants { member { id } amount } }
        }
      }
    }`,
    { id: splitterId },
  );
  const currency = splitter.settlementCurrency;
  const major = (amount: number) => toMajor(amount, currency);
  const common = (e: RawExpense) => ({
    id: e.id,
    description: e.description,
    date: e.date,
    amount: major(e.amount),
    estimated: e.estimated,
    original: e.original && {
      currency: e.original.currency,
      amount: toMajor(e.original.amount, e.original.currency),
    },
  });
  const personal = (splitter.mySpending?.expenses ?? []).map((e) => ({
    ...common(e),
    personal: true,
    canEdit: true,
    paidBy: null as string | null,
    myShare: major(e.amount),
  }));
  const shared = splitter.transactions
    .filter((t) => t.type === 'expense')
    .map((t) => ({
      ...common(t),
      personal: false,
      canEdit: t.canEdit,
      paidBy: t.paidFromFund ? 'the fund' : (t.paidBy?.displayName ?? null),
      myShare: major(t.split?.participants.find((p) => p.member.id === splitter.me?.id)?.amount ?? 0),
    }));
  return {
    splitterId: splitter.id,
    splitterName: splitter.name,
    url: splitterUrl(splitter.id),
    currency,
    memberCount: splitter.members.length,
    myTotal: major(splitter.mySpending?.total ?? 0),
    myPersonal: major(splitter.mySpending?.personal ?? 0),
    myGroupShare: major(splitter.mySpending?.groupShare ?? 0),
    expenses: [...personal, ...shared].sort((a, b) => b.date.localeCompare(a.date)),
  };
}

/** The amount as Bill Splitter takes it; another currency is converted there at the day's rate. */
function moneyInput({ amount, currency }: Money, settlementCurrency: string) {
  const minor = toMinor(amount, currency);
  return currency === settlementCurrency
    ? { amount: minor, original: null }
    : { original: { currency, amount: minor } };
}

const settlementOf = async (token: string, splitterId: string) =>
  (
    await call<{ splitter: { settlementCurrency: string; members: { id: string }[] } }>(
      token,
      'query ($id: ID!) { splitter(id: $id) { settlementCurrency members { id } } }',
      { id: splitterId },
    )
  ).splitter;

/**
 * Add what the user paid: split equally between everyone, or just for themselves. Repeating a call
 * with the same `requestId` does not add it twice.
 */
export async function addExpense(
  token: string,
  splitterId: string,
  expense: { description: string; date?: string; category?: string; requestId: string },
  money: Money,
  personal: boolean,
): Promise<ExpenseRef> {
  const { settlementCurrency, members } = await settlementOf(token, splitterId);
  const input = { ...expense, ...moneyInput(money, settlementCurrency) };
  if (personal) {
    const data = await call<{ addPersonalExpense: { id: string } }>(
      token,
      `mutation ($splitterId: ID!, $input: AddPersonalExpenseInput!) {
        addPersonalExpense(splitterId: $splitterId, input: $input) { id }
      }`,
      { splitterId, input },
    );
    return { id: data.addPersonalExpense.id, personal };
  }
  const split = { method: 'equal', participants: members.map((m) => ({ memberId: m.id })) };
  const data = await call<{ addExpense: { id: string } }>(
    token,
    `mutation ($splitterId: ID!, $input: AddExpenseInput!) {
      addExpense(splitterId: $splitterId, input: $input) { id }
    }`,
    { splitterId, input: { ...input, split } },
  );
  return { id: data.addExpense.id, personal };
}

/** Change only what was paid. The description, the date and who shares it stay as they are. */
export async function updateExpenseMoney(
  token: string,
  splitterId: string,
  { id, personal }: ExpenseRef,
  money: Money,
): Promise<void> {
  const { settlementCurrency } = await settlementOf(token, splitterId);
  const [field, type] = personal
    ? ['updatePersonalExpense', 'UpdatePersonalExpenseInput']
    : ['updateExpense', 'UpdateExpenseInput'];
  await call(token, `mutation ($id: ID!, $input: ${type}!) { ${field}(id: $id, input: $input) { id } }`, {
    id,
    input: moneyInput(money, settlementCurrency),
  });
}

/** Delete an expense. One that is already gone counts as deleted. */
export async function deleteExpense(token: string, { id, personal }: ExpenseRef): Promise<void> {
  const field = personal ? 'deletePersonalExpense' : 'deleteExpense';
  try {
    await call(token, `mutation ($id: ID!) { ${field}(id: $id) { id } }`, { id });
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
}
