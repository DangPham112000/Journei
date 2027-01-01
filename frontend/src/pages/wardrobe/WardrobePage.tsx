import { useState } from 'react';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { errorText, groupItems, type WardrobeItem } from '@/lib/wardrobe';
import {
  GetWardrobeDocument,
  useDeleteWardrobeItemMutation,
  useGetWardrobeQuery,
  useUpdateWardrobeItemMutation,
} from '../../__generated__/graphql';
import { AddItemForm } from '../../components/wardrobe/AddItemForm';
import { LostItems } from '../../components/wardrobe/LostItems';
import { WardrobeItemRow } from '../../components/wardrobe/WardrobeItemRow';

/** What the user owns and may take on a trip, by type. */
export default function WardrobePage() {
  // An agent may have added items since the last visit.
  const { data, loading, error } = useGetWardrobeQuery({ fetchPolicy: 'cache-and-network' });
  const [toRemove, setToRemove] = useState<WardrobeItem | null>(null);
  const [showLost, setShowLost] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [deleteItem, { loading: deleting }] = useDeleteWardrobeItemMutation({
    refetchQueries: [GetWardrobeDocument],
    // Its outfits have changed too.
    update: (cache) => {
      cache.evict({ fieldName: 'outfitsForPlan' });
    },
  });
  const [updateItem, { loading: marking }] = useUpdateWardrobeItemMutation({
    refetchQueries: [GetWardrobeDocument],
    awaitRefetchQueries: true,
  });

  if (loading && !data) {
    return (
      <div className="mt-8 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (error && !data) {
    return <p className="p-4 text-destructive">Your wardrobe could not be loaded. Try again later.</p>;
  }

  const items = data?.wardrobe ?? [];
  const lostItems = data?.lostItems ?? [];
  const askRemove = (item: WardrobeItem) => {
    setRemoveError(null);
    setToRemove(item);
  };
  const remove = async (change: (id: string) => Promise<unknown>) => {
    if (!toRemove) return;
    setRemoveError(null);
    try {
      await change(toRemove.id);
      setToRemove(null);
    } catch (e) {
      setRemoveError(errorText(e));
    }
  };
  const markLost = async (id: string) => {
    await updateItem({ variables: { id, lostOn: format(new Date(), 'yyyy-MM-dd') } });
    // Shows where the item went, and lets the user add how it was lost.
    setShowLost(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-5 md:py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">Wardrobe</h1>
        <p className="text-sm text-muted-foreground">
          {items.length > 0
            ? `${items.length} ${items.length === 1 ? 'item' : 'items'}. Click a value to change it.`
            : 'Clothes, shoes and electronics you may take on a trip. Tell your assistant what you own, or send it photos, and it fills this list.'}
        </p>
      </div>

      <AddItemForm />

      {groupItems(items).map(({ value, label, Icon, items: group }) => (
        <section key={value} className="glass overflow-hidden rounded-3xl">
          <h2 className="flex items-center gap-2 px-4 pt-3.5 text-sm font-semibold">
            <Icon className="size-4 text-muted-foreground" /> {label}
          </h2>
          <ul className="divide-y">
            {group.map((item) => (
              <WardrobeItemRow
                key={item.id}
                item={item}
                onRemove={() => askRemove(item)}
              />
            ))}
          </ul>
        </section>
      ))}

      {lostItems.length > 0 && (
        <LostItems items={lostItems} open={showLost} onOpenChange={setShowLost} onDelete={askRemove} />
      )}

      <Dialog open={!!toRemove} onOpenChange={(open) => !open && setToRemove(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {toRemove?.lostOn ? 'Delete' : 'Remove'} {toRemove?.name}?
            </DialogTitle>
            <DialogDescription>
              {toRemove && !toRemove.lostOn &&
                'If you lost it, mark it as lost: it moves to Lost items with its photo, and past outfits keep it. '}
              Deleting also takes it out of every outfit and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {removeError && <p className="text-sm text-destructive">{removeError}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setToRemove(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting || marking}
              onClick={() => void remove((id) => deleteItem({ variables: { id } }))}
            >
              {deleting ? 'Deleting…' : 'Delete for good'}
            </Button>
            {toRemove && !toRemove.lostOn && (
              <Button disabled={deleting || marking} onClick={() => void remove(markLost)}>
                {marking ? 'Saving…' : 'Mark as lost'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
