import { useState } from 'react';
import { Droplets, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { errorText, ITEM_TYPES, WARMTHS, type WardrobeItem } from '@/lib/wardrobe';
import {
  useUpdateWardrobeItemMutation,
  type UpdateWardrobeItemMutationVariables,
  type Warmth,
  type WardrobeItemType,
} from '../../__generated__/graphql';
import { InlineText } from './InlineText';
import { ItemPhoto } from './ItemPhoto';

const selectClass =
  'cursor-pointer rounded bg-transparent py-0.5 hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring';

/** Warmth says nothing about these. */
const NOT_WORN: WardrobeItemType[] = ['BAG', 'ELECTRONICS', 'OTHER'];

/** One item; every value is edited in place. */
export function WardrobeItemRow({ item, onDelete }: { item: WardrobeItem; onDelete: () => void }) {
  const [update] = useUpdateWardrobeItemMutation();
  const [error, setError] = useState<string | null>(null);

  const save = (changes: Omit<UpdateWardrobeItemMutationVariables, 'id'>) =>
    update({ variables: { id: item.id, ...changes } });
  const saveNow = async (changes: Omit<UpdateWardrobeItemMutationVariables, 'id'>) => {
    setError(null);
    try {
      await save(changes);
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <li className="flex items-start gap-3 px-3 py-2">
      <ItemPhoto item={item} />
      <div className="min-w-0 flex-1">
        <InlineText
          value={item.name}
          label="Name"
          placeholder="Name"
          required
          className="font-medium"
          onSave={(name) => save({ name })}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <InlineText
            value={item.color ?? ''}
            label={`Colour of ${item.name}`}
            placeholder="+ Colour"
            onSave={(color) => save({ color: color || null })}
          />
          {(item.warmth || !NOT_WORN.includes(item.type)) && (
            <select
              aria-label={`Warmth of ${item.name}`}
              value={item.warmth ?? ''}
              onChange={(e) => void saveNow({ warmth: (e.target.value || null) as Warmth | null })}
              className={selectClass}
            >
              <option value="">Warmth not set</option>
              {WARMTHS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            aria-pressed={item.waterproof}
            onClick={() => void saveNow({ waterproof: !item.waterproof })}
            className={cn('inline-flex items-center gap-1 hover:underline', item.waterproof && 'font-medium text-blue-700')}
          >
            <Droplets className="size-3" /> {item.waterproof ? 'Waterproof' : '+ Waterproof'}
          </button>
          <span className="inline-flex items-center gap-1">
            Qty
            <InlineText
              value={String(item.quantity)}
              label={`Quantity of ${item.name}`}
              placeholder="1"
              required
              inputMode="numeric"
              onSave={async (text) => {
                const quantity = Number(text);
                if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Write a whole number from 1');
                await save({ quantity });
              }}
            />
          </span>
          <select
            aria-label={`Type of ${item.name}`}
            value={item.type}
            onChange={(e) => void saveNow({ type: e.target.value as WardrobeItemType })}
            className={selectClass}
          >
            {ITEM_TYPES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <InlineText
          value={item.notes ?? ''}
          label={`Notes on ${item.name}`}
          placeholder="+ Notes"
          className="text-xs"
          onSave={(notes) => save({ notes: notes || null })}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} onClick={onDelete}>
        <Trash2 className="size-4 text-muted-foreground" />
      </Button>
    </li>
  );
}
