import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ChevronDown, PackageSearch, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { errorText, ITEM_TYPES, type WardrobeItem } from '@/lib/wardrobe';
import { GetWardrobeDocument, useUpdateWardrobeItemMutation } from '../../__generated__/graphql';
import { InlineText } from '../InlineText';
import { ItemPhoto } from './ItemPhoto';

interface LostItemsProps {
  items: WardrobeItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (item: WardrobeItem) => void;
}

/** What the user lost, kept to look back at; folded until asked for. */
export function LostItems({ items, open, onOpenChange, onDelete }: LostItemsProps) {
  return (
    <section className="glass overflow-hidden rounded-3xl">
      <h2 className="text-sm font-semibold">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
          className="flex w-full items-center gap-2 px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <PackageSearch className="size-4 text-muted-foreground" /> Lost items
          <span className="font-normal text-muted-foreground">{items.length}</span>
          <ChevronDown
            className={cn('ml-auto size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
          />
        </button>
      </h2>
      {open && (
        <ul className="divide-y">
          {items.map((item) => (
            <LostItemRow key={item.id} item={item} onDelete={() => onDelete(item)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function LostItemRow({ item, onDelete }: { item: WardrobeItem; onDelete: () => void }) {
  const [update, { loading }] = useUpdateWardrobeItemMutation();
  const [error, setError] = useState<string | null>(null);

  const found = async () => {
    setError(null);
    try {
      await update({
        variables: { id: item.id, lostOn: null },
        refetchQueries: [GetWardrobeDocument],
        awaitRefetchQueries: true,
      });
    } catch (e) {
      setError(errorText(e));
    }
  };
  const details = [
    ITEM_TYPES.find((t) => t.value === item.type)?.label,
    item.color,
    item.quantity > 1 && `Qty ${item.quantity}`,
  ].filter(Boolean);

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <ItemPhoto item={item} />
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{item.name}</p>
        <p className="text-xs text-muted-foreground">{details.join(' · ')}</p>
        {item.lostOn && (
          <LostDate
            value={item.lostOn}
            name={item.name}
            onSave={(lostOn) =>
              // Refetched because the list is sorted by this date.
              update({ variables: { id: item.id, lostOn }, refetchQueries: [GetWardrobeDocument] })
            }
          />
        )}
        <InlineText
          value={item.lostNote ?? ''}
          label={`Where or how ${item.name} was lost`}
          placeholder="+ Where or how it was lost"
          className="text-xs"
          onSave={(lostNote) => update({ variables: { id: item.id, lostNote: lostNote || null } })}
        />
        {item.notes && <p className="whitespace-pre-line break-words text-xs text-muted-foreground">{item.notes}</p>}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <Button variant="outline" size="sm" disabled={loading} onClick={() => void found()}>
        Found it
      </Button>
      <Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} onClick={onDelete}>
        <Trash2 className="size-4 text-muted-foreground" />
      </Button>
    </li>
  );
}

/** The day of the loss, edited in place: Enter or blur saves, Escape cancels. */
function LostDate({
  value,
  name,
  onSave,
}: {
  value: string;
  name: string;
  onSave: (value: string) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shown = `Lost on ${format(parseISO(value), 'MMM d, yyyy')}`;

  const save = async () => {
    if (draft === null) return;
    if (!draft) {
      setError('Choose a day');
      return;
    }
    try {
      if (draft !== value) await onSave(draft);
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  if (draft === null) {
    return (
      <button
        type="button"
        aria-label={`${shown}. Change the day ${name} was lost`}
        onClick={() => {
          setError(null);
          setDraft(value);
        }}
        className="block text-left text-xs hover:underline"
      >
        {shown}
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-1 text-xs">
      <input
        type="date"
        autoFocus
        aria-label={`Day ${name} was lost`}
        value={draft}
        max={format(new Date(), 'yyyy-MM-dd')}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void save()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setDraft(null);
        }}
        className="h-8 min-w-0 rounded-md border border-input bg-background px-1.5 outline-none focus-visible:border-ring"
      />
      {error && <span className="text-destructive">{error}</span>}
    </span>
  );
}
