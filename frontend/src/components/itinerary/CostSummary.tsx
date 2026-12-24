import { useState } from 'react';
import { ChevronDown, Wallet, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ItineraryDay, PlanPlace } from '@/lib/itinerary';
import { formatVnd, parseVnd } from '@/lib/money';
import { useGetTripItemsQuery, useSetOtherCostsMutation, type GetPlanQuery } from '../../__generated__/graphql';
import { InlineCost } from './InlineCost';

type OtherCosts = NonNullable<GetPlanQuery['plan']>['otherCosts'];

interface CostSummaryProps {
  planId: string;
  days: ItineraryDay[];
  unscheduled: PlanPlace[];
  otherCosts: OtherCosts;
}

/** The trip's estimated cost per person, and the costs that belong to no place. */
export function CostSummary({ planId, days, unscheduled, otherCosts }: CostSummaryProps) {
  const [setOtherCosts] = useSetOtherCostsMutation();
  const { data: listData } = useGetTripItemsQuery({
    variables: { planId },
    fetchPolicy: 'cache-and-network',
  });
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const scheduledCost = days.reduce((sum, d) => sum + d.estimatedCost, 0);
  const unscheduledCost = unscheduled.reduce((sum, p) => sum + (p.estimatedCost ?? 0), 0);
  const otherCost = otherCosts.reduce((sum, c) => sum + c.amount, 0);
  const listCost = listData?.tripItems.reduce((sum, i) => sum + (i.estimatedCost ?? 0), 0) ?? 0;
  const total = scheduledCost + unscheduledCost + otherCost + listCost;

  const save = (costs: { name: string; amount: number }[]) =>
    setOtherCosts({
      variables: {
        id: planId,
        otherCosts: costs.map((c) => ({ name: c.name, amount: c.amount })),
      },
    });

  const add = async () => {
    const value = parseVnd(amount);
    if (!name.trim() || value === null) {
      setError('Write a name and an amount such as 220000, 300k or 1.2tr');
      return;
    }
    setError(null);
    try {
      await save([...otherCosts, { name: name.trim(), amount: value }]);
      setName('');
      setAmount('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <details className="group glass rounded-3xl">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-3.5 transition-colors hover:bg-muted">
        <Wallet className="size-5 shrink-0 text-muted-foreground" />
        <span className="flex-1">
          <span className="block text-xs text-muted-foreground">Estimated cost per person</span>
          <span className="font-semibold tabular-nums">
            {total > 0 ? formatVnd(total) : 'No estimates yet'}
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-2 px-3.5 pb-3.5 text-sm">
        <p className="text-xs text-muted-foreground">
          A plan, not what you have really spent. Add costs to places and travel in each day below.
        </p>
        <dl className="flex flex-col gap-1">
          <div className="flex justify-between">
            <dt>Places and travel in the schedule</dt>
            <dd className="tabular-nums">{formatVnd(scheduledCost)}</dd>
          </div>
          {unscheduledCost > 0 && (
            <div className="flex justify-between">
              <dt>Places not scheduled yet</dt>
              <dd className="tabular-nums">{formatVnd(unscheduledCost)}</dd>
            </div>
          )}
          {listCost > 0 && (
            <div className="flex justify-between">
              <dt>Things to prepare and buy</dt>
              <dd className="tabular-nums">{formatVnd(listCost)}</dd>
            </div>
          )}
          {otherCosts.map((cost, i) => (
            <div key={`${i}:${cost.name}`} className="flex items-center justify-between gap-2">
              <dt>{cost.name}</dt>
              <dd className="flex items-center gap-1">
                <InlineCost
                  value={cost.amount}
                  label={cost.name}
                  onSave={(value) =>
                    save(
                      value === null
                        ? otherCosts.filter((_, j) => j !== i)
                        : otherCosts.map((c, j) => (j === i ? { ...c, amount: value } : c)),
                    )
                  }
                />
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${cost.name}`}
                  onClick={() => {
                    save(otherCosts.filter((_, j) => j !== i)).catch((e) => setError(String(e)));
                  }}
                >
                  <X />
                </Button>
              </dd>
            </div>
          ))}
        </dl>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void add();
          }}
        >
          <Input
            aria-label="Name of another cost"
            placeholder="Flights, visa..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            aria-label="Estimated amount per person, in VND"
            placeholder="1.2tr"
            className="w-28"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button type="submit" variant="outline">
            Add
          </Button>
        </form>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </details>
  );
}
