import { useState } from 'react';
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
} from '../../__generated__/graphql';
import { AddItemForm } from '../../components/wardrobe/AddItemForm';
import { WardrobeItemRow } from '../../components/wardrobe/WardrobeItemRow';

/** What the user owns and may take on a trip, by type. */
export default function WardrobePage() {
  // An agent may have added items since the last visit.
  const { data, loading, error } = useGetWardrobeQuery({ fetchPolicy: 'cache-and-network' });
  const [toDelete, setToDelete] = useState<WardrobeItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteItem, { loading: deleting }] = useDeleteWardrobeItemMutation({
    refetchQueries: [GetWardrobeDocument],
    // Its outfits have changed too.
    update: (cache) => {
      cache.evict({ fieldName: 'outfitsForPlan' });
    },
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
  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleteError(null);
    try {
      await deleteItem({ variables: { id: toDelete.id } });
      setToDelete(null);
    } catch (e) {
      setDeleteError(errorText(e));
    }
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
                onDelete={() => {
                  setDeleteError(null);
                  setToDelete(item);
                }}
              />
            ))}
          </ul>
        </section>
      ))}

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {toDelete?.name}?</DialogTitle>
            <DialogDescription>
              It is also taken out of every outfit that uses it. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteError && <p className="text-sm text-destructive">{deleteError}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={() => void confirmDelete()}>
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
