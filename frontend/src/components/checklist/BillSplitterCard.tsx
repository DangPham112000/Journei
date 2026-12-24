import { useState } from 'react';
import { ChevronDown, ExternalLink, Loader2, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import type { TripSpending } from '@/lib/checklist';
import { formatMoney } from '@/lib/money';
import { openInSafari } from '@/lib/openInSafari';
import { errorText } from '@/lib/wardrobe';
import {
  GetTripItemsDocument,
  useCreatePlanSplitterMutation,
  useGetSplittersLazyQuery,
  useSetPlanSplitterMutation,
} from '../../__generated__/graphql';

interface BillSplitterCardProps {
  plan: { id: string; startDate: string; endDate: string };
  splitter: { id: string; url: string } | null;
  spending: TripSpending | null;
  /** Why the spending could not be read. */
  error: string | null;
}

/** What the trip has really cost, live from Bill Splitter, or the way to connect it. */
export function BillSplitterCard({ plan, splitter, spending, error }: BillSplitterCardProps) {
  const [failure, setFailure] = useState<string | null>(null);
  const [setSplitter, { loading: disconnecting }] = useSetPlanSplitterMutation({
    refetchQueries: [GetTripItemsDocument],
  });

  if (!splitter) return <ConnectSplitter plan={plan} />;

  const disconnect = async () => {
    if (!window.confirm('Disconnect this plan from Bill Splitter? The expenses stay there, but the items here lose their link to them.')) return;
    setFailure(null);
    try {
      await setSplitter({ variables: { planId: plan.id, splitterId: null } });
    } catch (e) {
      setFailure(errorText(e));
    }
  };

  const money = (amount: number) => formatMoney(amount, spending!.currency);
  return (
    <details className="group glass rounded-3xl border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-3.5 transition-colors hover:bg-muted">
        <Receipt className="size-5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">
            Really spent by you{spending && `, from ${spending.splitterName} in Bill Splitter`}
          </span>
          {spending ? (
            <span className="font-semibold tabular-nums">{money(spending.myTotal)}</span>
          ) : error ? (
            <span className="text-sm text-destructive">{error}</span>
          ) : (
            <Loader2 className="size-4 animate-spin" />
          )}
        </span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-2 px-3.5 pb-3.5 text-sm">
        {spending && (
          <>
            <p className="text-xs text-muted-foreground">
              {money(spending.myPersonal)} just for you and {money(spending.myGroupShare)} as your part
              of the group's expenses.
            </p>
            {spending.expenses.length === 0 ? (
              <p>No expenses yet. Tick off something you bought, or add one in Bill Splitter.</p>
            ) : (
              <ul className="divide-y">
                {spending.expenses.map((e) => (
                  <li key={`${e.personal}:${e.id}`} className="flex justify-between gap-3 py-1.5">
                    <span className="min-w-0">
                      <span className="block break-words">{e.description}</span>
                      <span className="text-xs text-muted-foreground">
                        {e.date} · {e.personal ? 'just you' : `paid by ${e.paidBy ?? 'someone'}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-right tabular-nums">
                      {e.estimated && '≈ '}
                      {money(e.amount)}
                      {!e.personal && (
                        <span className="block text-xs text-muted-foreground">your part {money(e.myShare)}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<a href={splitter.url} target="_blank" rel="noreferrer" onClick={openInSafari} />}
          >
            Open Bill Splitter <ExternalLink />
          </Button>
          <Button variant="ghost" size="sm" disabled={disconnecting} onClick={() => void disconnect()}>
            Disconnect
          </Button>
        </div>
        {failure && <p className="text-xs text-destructive">{failure}</p>}
      </div>
    </details>
  );
}

const day = (date: string) => format(new Date(date), 'yyyy-MM-dd');

function ConnectSplitter({ plan }: Pick<BillSplitterCardProps, 'plan'>) {
  const [load, { data, loading, called, error }] = useGetSplittersLazyQuery({ fetchPolicy: 'network-only' });
  const [connect, { loading: connecting }] = useSetPlanSplitterMutation();
  const [create, { loading: creating }] = useCreatePlanSplitterMutation();
  const [failure, setFailure] = useState<string | null>(null);
  const busy = connecting || creating;

  const run = async (action: () => Promise<unknown>) => {
    setFailure(null);
    try {
      await action();
    } catch (e) {
      setFailure(errorText(e));
    }
  };

  // The trip's own splitter has the same days, so those come first.
  const overlaps = (s: { startDate?: string | null; endDate?: string | null }) => {
    const [start, end] = [s.startDate ?? s.endDate, s.endDate ?? s.startDate];
    return !!start && !!end && start <= day(plan.endDate) && end >= day(plan.startDate);
  };
  const splitters = [...(data?.splitters ?? [])].sort((a, b) => Number(overlaps(b)) - Number(overlaps(a)));

  return (
    <section className="flex flex-col gap-2 glass rounded-3xl border bg-card p-3.5 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <Receipt className="size-5 shrink-0 text-muted-foreground" />
        <p className="min-w-48 flex-1">
          Connect Bill Splitter to save what you really pay. A change in either app shows in both.
        </p>
        {!called && (
          <Button size="sm" onClick={() => void load()}>
            Connect Bill Splitter
          </Button>
        )}
      </div>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {error && (
        <p className="text-destructive">
          {error.message}{' '}
          <button type="button" className="underline" onClick={() => void load()}>
            Try again
          </button>
        </p>
      )}
      {data && (
        <div className="flex flex-col items-start gap-2">
          {splitters.map((s) => (
            <Button
              key={s.id}
              variant="outline"
              size="sm"
              disabled={busy}
              className="max-w-full"
              onClick={() => void run(() => connect({ variables: { planId: plan.id, splitterId: s.id } }))}
            >
              <span className="truncate">{s.name}</span>
              {overlaps(s) && <span className="text-xs text-primary-soft-foreground">Same dates</span>}
            </Button>
          ))}
          <Button
            variant={splitters.some(overlaps) ? 'ghost' : 'default'}
            size="sm"
            disabled={busy}
            onClick={() =>
              void run(() =>
                create({
                  variables: {
                    planId: plan.id,
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                  },
                }),
              )
            }
          >
            Create a new splitter for this trip
          </Button>
        </div>
      )}
      {failure && <p className="text-destructive">{failure}</p>}
    </section>
  );
}
