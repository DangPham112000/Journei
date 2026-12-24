import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { TripExpense, TripItem, TripSpending } from '@/lib/checklist';
import { CURRENCIES, formatMoney, parseMoney } from '@/lib/money';
import { errorText } from '@/lib/wardrobe';
import { format } from 'date-fns';
import {
  GetTripSpendingDocument,
  useRemoveTripItemCostMutation,
  useSetTripItemCostMutation,
  useUpdateTripItemMutation,
} from '../../__generated__/graphql';

/** The currency paid in last, so shopping abroad does not mean picking it every time. */
const LAST_CURRENCY = 'journei.paidCurrency';

const selectClass = 'h-8 min-w-0 rounded-xl border border-input bg-transparent px-2 text-sm';

interface CostEditorProps {
  item: TripItem;
  /** What it was paid with, when it already has an expense. */
  expense: TripExpense | undefined;
  spending: TripSpending;
  /** Expenses that belong to no item yet. */
  unlinked: TripExpense[];
  onClose: () => void;
}

/** What was really paid for an item; saved as an expense in Bill Splitter. */
export function CostEditor({ item, expense, spending, unlinked, onClose }: CostEditorProps) {
  const paid = expense && (expense.original ?? { amount: expense.amount, currency: spending.currency });
  const [amount, setAmount] = useState(paid ? String(paid.amount) : '');
  const [currency, setCurrency] = useState(
    () => paid?.currency ?? localStorage.getItem(LAST_CURRENCY) ?? spending.currency,
  );
  const [personal, setPersonal] = useState(expense?.personal ?? true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const options = { refetchQueries: [GetTripSpendingDocument], awaitRefetchQueries: true };
  const [setCost] = useSetTripItemCostMutation(options);
  const [removeCost] = useRemoveTripItemCostMutation(options);
  const [update] = useUpdateTripItemMutation();

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    setBusy(true);
    try {
      await action();
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  const save = () => {
    const value = parseMoney(amount, currency);
    if (!value) {
      setError('Write what you paid, such as 45, 300k or 1.2tr');
      return;
    }
    localStorage.setItem(LAST_CURRENCY, currency);
    void run(() =>
      setCost({
        variables: { id: item.id, amount: value, currency, personal, date: format(new Date(), 'yyyy-MM-dd') },
      }),
    );
  };

  const connect = (key: string) => {
    const found = unlinked.find((e) => `${e.personal}:${e.id}` === key);
    if (!found) return;
    void run(() =>
      update({
        variables: { id: item.id, done: true, expense: { id: found.id, personal: found.personal } },
      }),
    );
  };

  return (
    <form
      className="mt-1 flex flex-col gap-2 rounded-2xl bg-muted p-3"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="flex flex-wrap gap-2">
        <Input
          autoFocus
          aria-label={`What you paid for ${item.name}`}
          placeholder="Paid, e.g. 45"
          inputMode="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-32"
        />
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className={selectClass}
        >
          {[...new Set([currency, spending.currency, ...CURRENCIES])].map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
        <div role="group" aria-label="Who it was for" className="flex rounded-full border border-input p-0.5">
          {[true, false].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={personal === value}
              onClick={() => setPersonal(value)}
              className={cn(
                'rounded-full px-2 text-xs',
                personal === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              {value ? 'Just me' : `Split between ${spending.memberCount}`}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {personal
          ? 'Saved in Bill Splitter as your own expense. Nobody else sees it.'
          : 'Saved in Bill Splitter as paid by you and split equally. The whole group sees it.'}
      </p>
      {!expense && unlinked.length > 0 && (
        <select
          aria-label="Or pick an expense that is already in Bill Splitter"
          value=""
          disabled={busy}
          onChange={(e) => connect(e.target.value)}
          className={cn(selectClass, 'w-full')}
        >
          <option value="">Already in Bill Splitter? Pick it here</option>
          {unlinked.map((e) => (
            <option key={`${e.personal}:${e.id}`} value={`${e.personal}:${e.id}`}>
              {e.description} · {formatMoney(e.amount, spending.currency)} · {e.date}
            </option>
          ))}
        </select>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Save
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        {expense && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={busy}
            onClick={() => void run(() => removeCost({ variables: { id: item.id } }))}
          >
            Delete from Bill Splitter
          </Button>
        )}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </form>
  );
}
