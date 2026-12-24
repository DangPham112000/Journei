import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { expenseOf, type TripExpense, type TripItem, type TripSpending } from '@/lib/checklist';
import { formatMoney } from '@/lib/money';
import { errorText } from '@/lib/wardrobe';
import {
  useUpdateTripItemMutation,
  type UpdateTripItemMutationVariables,
} from '../../__generated__/graphql';
import { InlineCost } from '../itinerary/InlineCost';
import { InlineText } from '../wardrobe/InlineText';
import { CostEditor } from './CostEditor';

interface TripItemRowProps {
  item: TripItem;
  /** Null until Bill Splitter is connected and has answered. */
  spending: TripSpending | null;
  unlinked: TripExpense[];
  onDelete: () => void;
}

/** One thing to prepare or buy; every value is edited in place. */
export function TripItemRow({ item, spending, unlinked, onDelete }: TripItemRowProps) {
  const [update] = useUpdateTripItemMutation();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const expense = expenseOf(item, spending);

  const save = (changes: Omit<UpdateTripItemMutationVariables, 'id'>) =>
    update({ variables: { id: item.id, ...changes } });

  const tick = async (done: boolean) => {
    setError(null);
    // Something bought has a price, so ask for it while it is known.
    if (done && spending && !expense && item.list !== 'PREPARE') setPaying(true);
    try {
      await update({
        variables: { id: item.id, done },
        optimisticResponse: { updateTripItem: { ...item, done } },
      });
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <Checkbox
        className="mt-1"
        aria-label={`${item.name} is done`}
        checked={item.done}
        onCheckedChange={(checked) => void tick(checked)}
      />
      <div className="min-w-0 flex-1">
        <InlineText
          value={item.name}
          label="Name"
          placeholder="Name"
          required
          className={cn('font-medium', item.done && 'text-muted-foreground line-through')}
          onSave={(name) => save({ name })}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <InlineText
            value={item.notes ?? ''}
            label={`Notes on ${item.name}`}
            placeholder="+ Notes"
            onSave={(notes) => save({ notes: notes || null })}
          />
          <InlineCost
            value={item.estimatedCost}
            label={item.name}
            onSave={(estimatedCost) => save({ estimatedCost })}
          />
          {spending && !paying && (
            <button
              type="button"
              className={cn('hover:underline', expense && 'font-medium text-primary-soft-foreground')}
              onClick={() => setPaying(true)}
            >
              {expense ? paidText(expense, spending) : '+ Paid'}
            </button>
          )}
          {spending && item.expense && !expense && <span>Its expense was deleted in Bill Splitter</span>}
          {!spending && item.expense && <span>Paid, see Bill Splitter</span>}
        </div>
        {paying && spending && (
          <CostEditor
            item={item}
            expense={expense}
            spending={spending}
            unlinked={unlinked}
            onClose={() => setPaying(false)}
          />
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} onClick={onDelete}>
        <Trash2 className="size-4 text-muted-foreground" />
      </Button>
    </li>
  );
}

/** "Paid 45 CNY ≈ 175.097 ₫ · just me" */
function paidText(expense: TripExpense, { currency }: TripSpending) {
  const { original, estimated, amount, personal } = expense;
  const settled = formatMoney(amount, currency);
  const paid = original
    ? `${formatMoney(original.amount, original.currency)} ${estimated ? '≈' : '='} ${settled}`
    : settled;
  return `Paid ${paid} · ${personal ? 'just me' : 'shared'}`;
}
