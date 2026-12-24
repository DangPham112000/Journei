import { useEffect, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { TRIP_LISTS, type TripItem } from '@/lib/checklist';
import { errorText } from '@/lib/wardrobe';
import {
  GetTripItemsDocument,
  useCreateTripItemMutation,
  useDeleteTripItemMutation,
  useGetPlanSplitterQuery,
  useGetTripItemsQuery,
  useGetTripSpendingQuery,
  type TripList,
} from '../../__generated__/graphql';
import { BillSplitterCard } from './BillSplitterCard';
import { TripItemRow } from './TripItemRow';

interface ChecklistViewProps {
  plan: { id: string; startDate: string; endDate: string };
}

/** What to prepare and buy for a trip, with what was really paid from Bill Splitter (DAN-144). */
export function ChecklistView({ plan }: ChecklistViewProps) {
  // An agent, or the other app, may have changed any of these since the last visit.
  const options = { variables: { planId: plan.id }, fetchPolicy: 'cache-and-network' } as const;
  const items = useGetTripItemsQuery(options);
  const link = useGetPlanSplitterQuery(options);
  const splitter = link.data?.plan?.splitter ?? null;
  const bill = useGetTripSpendingQuery({ ...options, skip: !splitter });
  const spending = (splitter && bill.data?.tripSpending) || null;

  const [toDelete, setToDelete] = useState<TripItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteItem, { loading: deleting }] = useDeleteTripItemMutation({
    refetchQueries: [GetTripItemsDocument],
  });

  // Coming back from Bill Splitter shows what changed there.
  const { refetch: refetchItems } = items;
  const { refetch: refetchBill } = bill;
  const hasSplitter = !!splitter;
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      refetchItems().catch(() => {});
      if (hasSplitter) refetchBill().catch(() => {});
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [refetchItems, refetchBill, hasSplitter]);

  if (!items.data) {
    return items.error ? (
      <p className="text-destructive">The lists could not be loaded. Try again later.</p>
    ) : (
      <Loader2 className="mx-auto mt-8 size-8 animate-spin text-primary" />
    );
  }

  const all = items.data.tripItems;
  const taken = new Set(all.map((i) => i.expense?.id));
  const unlinked = spending?.expenses.filter((e) => !taken.has(e.id)) ?? [];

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
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-8">
      {link.data && (
        <BillSplitterCard
          plan={plan}
          splitter={splitter}
          spending={spending}
          error={bill.error?.message ?? null}
        />
      )}

      {TRIP_LISTS.map(({ value, label, example }) => {
        const inList = all.filter((i) => i.list === value);
        const done = inList.filter((i) => i.done).length;
        return (
          <section key={value} aria-label={label} className="glass rounded-3xl border bg-card">
            <h2 className="flex items-baseline justify-between gap-2 px-4 pt-3.5 text-sm font-semibold">
              {label}
              {inList.length > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  {done} of {inList.length} done
                </span>
              )}
            </h2>
            <ul className="divide-y">
              {[...inList.filter((i) => !i.done), ...inList.filter((i) => i.done)].map((item) => (
                <TripItemRow
                  key={item.id}
                  item={item}
                  spending={spending}
                  unlinked={unlinked}
                  onDelete={() => {
                    setDeleteError(null);
                    setToDelete(item);
                  }}
                />
              ))}
            </ul>
            <AddTripItem planId={plan.id} list={value} label={label} example={example} />
          </section>
        );
      })}

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {toDelete?.name}?</DialogTitle>
            <DialogDescription>
              This cannot be undone.
              {toDelete?.expense && ' What you paid for it stays in Bill Splitter.'}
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

interface AddTripItemProps {
  planId: string;
  list: TripList;
  label: string;
  example: string;
}

/** Adds an item from its name; the rest is filled in on the item itself. */
function AddTripItem({ planId, list, label, example }: AddTripItemProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [create, { loading }] = useCreateTripItemMutation({ refetchQueries: [GetTripItemsDocument] });

  const add = async () => {
    if (!name.trim() || loading) return;
    setError(null);
    try {
      await create({ variables: { planId, list, name: name.trim() } });
      setName('');
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <form
      className="flex flex-col gap-1 px-4 pt-2 pb-4"
      onSubmit={(e) => {
        e.preventDefault();
        void add();
      }}
    >
      <div className="flex gap-2">
        <Input
          aria-label={`Add to ${label}`}
          placeholder={example}
          maxLength={200}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" variant="outline">
          <Plus /> Add
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </form>
  );
}
