import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { errorText, groupItems, type Outfit } from '@/lib/wardrobe';
import {
  GetOutfitsForPlanDocument,
  useDeleteOutfitMutation,
  useGetWardrobeQuery,
  useUpsertOutfitMutation,
} from '../../__generated__/graphql';

interface OutfitDialogProps {
  planId: string;
  date: string;
  dayLabel: string;
  /** Null for a new outfit. */
  outfit: Outfit | null;
  /** The other outfits of the day, whose occasions are taken. */
  others: Outfit[];
  onClose: () => void;
}

/** Picks what to wear on one day from the wardrobe. */
export function OutfitDialog({ planId, date, dayLabel, outfit, others, onClose }: OutfitDialogProps) {
  // An agent may have added items since the page loaded.
  const { data, loading, error: loadError } = useGetWardrobeQuery({ fetchPolicy: 'cache-and-network' });
  const [selected, setSelected] = useState(() => new Set(outfit?.items.map((i) => i.id)));
  const [occasion, setOccasion] = useState(outfit?.occasion ?? '');
  const [note, setNote] = useState(outfit?.note ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const refetchQueries = [{ query: GetOutfitsForPlanDocument, variables: { planId } }];
  const [upsertOutfit] = useUpsertOutfitMutation();
  const [deleteOutfit] = useDeleteOutfitMutation();

  // What was lost since stays on the outfit until the user takes it out.
  const lost = outfit?.items.filter((i) => i.lostOn) ?? [];
  const items = data ? [...data.wardrobe, ...lost.filter((l) => !data.wardrobe.some((i) => i.id === l.id))] : [];
  const itemIds = items.filter((i) => selected.has(i.id)).map((i) => i.id);

  const save = async () => {
    setError(null);
    const name = occasion.trim();
    if (itemIds.length === 0) {
      setError('Choose at least one item');
      return;
    }
    if (others.some((o) => o.occasion === name)) {
      setError(
        name
          ? `This day already has an outfit for "${name}"`
          : 'This day already has an outfit. Write what this one is for, e.g. Dinner',
      );
      return;
    }
    setSaving(true);
    try {
      const renamed = outfit && outfit.occasion !== name;
      await upsertOutfit({
        variables: { planId, date, occasion: name, itemIds, note: note.trim() || null },
        ...(!renamed && { refetchQueries, awaitRefetchQueries: true }),
      });
      // The occasion identifies the outfit, so a new one leaves the old outfit behind.
      if (renamed) {
        await deleteOutfit({ variables: { id: outfit.id }, refetchQueries, awaitRefetchQueries: true });
      }
      onClose();
    } catch (e) {
      setError(errorText(e));
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>What to wear on {dayLabel}</DialogTitle>
        </DialogHeader>
        <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1">
          {loadError && !data && (
            <p className="text-sm text-destructive">Your wardrobe could not be loaded. Try again later.</p>
          )}
          {loading && !data && <Loader2 className="mx-auto animate-spin" />}
          {data && items.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Your wardrobe is empty.{' '}
              <Link to="/wardrobe" className="text-primary-soft-foreground hover:underline">
                Add what you own first
              </Link>
              .
            </p>
          )}
          {groupItems(items).map(({ value, label, items: group }) => (
            <fieldset key={value}>
              <legend className="mb-1 text-xs font-medium text-muted-foreground">{label}</legend>
              {group.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-primary"
                    checked={selected.has(item.id)}
                    onChange={() =>
                      setSelected((current) => {
                        const next = new Set(current);
                        if (!next.delete(item.id)) next.add(item.id);
                        return next;
                      })
                    }
                  />
                  {item.thumbnail && (
                    <img src={item.thumbnail} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
                  )}
                  <span className="min-w-0 break-words">
                    {item.name}
                    {item.color && <span className="text-muted-foreground"> · {item.color}</span>}
                    {item.lostOn && <span className="text-warning"> · Lost</span>}
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="outfit-occasion">For (optional)</Label>
            <Input
              id="outfit-occasion"
              placeholder="The whole day"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="outfit-note">Note (optional)</Label>
            <Textarea id="outfit-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={saving || !data} onClick={() => void save()}>
            {saving && <Loader2 className="animate-spin" />}
            {saving ? 'Saving…' : 'Save outfit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
