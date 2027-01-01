import { useState } from 'react';
import { format } from 'date-fns';
import { Pencil, Plus, Shirt, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ItineraryDay } from '@/lib/itinerary';
import { errorText, sortItems, type Outfit } from '@/lib/wardrobe';
import { GetOutfitsForPlanDocument, useDeleteOutfitMutation } from '../../__generated__/graphql';
import { OutfitDialog } from './OutfitDialog';

interface DayOutfitsProps {
  planId: string;
  day: ItineraryDay;
  outfits: Outfit[];
}

/** What to wear and carry on one day of the plan. */
export function DayOutfits({ planId, day, outfits }: DayOutfitsProps) {
  const [editing, setEditing] = useState<Outfit | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteOutfit] = useDeleteOutfitMutation({
    refetchQueries: [{ query: GetOutfitsForPlanDocument, variables: { planId } }],
  });

  const remove = async (outfit: Outfit) => {
    setError(null);
    try {
      await deleteOutfit({ variables: { id: outfit.id } });
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <div className="mb-3 rounded-2xl bg-muted p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 font-medium">
          <Shirt className="size-4 shrink-0" /> What to wear
        </h4>
        <Button variant="ghost" size="sm" onClick={() => setEditing('new')}>
          <Plus /> Outfit
        </Button>
      </div>
      {outfits.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Ask your assistant: "What should I wear on this trip?"
        </p>
      )}
      {outfits.map((outfit) => {
        const name = outfit.occasion || 'The whole day';
        return (
          <div key={outfit.id} className="mt-1.5 flex items-start gap-1">
            <div className="min-w-0 flex-1">
              {(outfit.occasion || outfits.length > 1) && (
                <p className="text-xs font-medium text-muted-foreground">{name}</p>
              )}
              <ul className="flex flex-wrap gap-1 py-1">
                {sortItems(outfit.items).map((item) => (
                  <li key={item.id} className="flex items-center gap-1.5 rounded-full border bg-card px-2 py-0.5 text-xs">
                    {item.thumbnail && (
                      <img src={item.thumbnail} alt="" className="-ml-1 size-6 rounded-full object-cover" />
                    )}
                    {item.name}
                    {item.lostOn && item.lostOn < day.key && (
                      <span className="font-medium text-warning">Lost</span>
                    )}
                  </li>
                ))}
              </ul>
              {outfit.note && <p className="whitespace-pre-line text-foreground/85">{outfit.note}</p>}
            </div>
            <Button variant="ghost" size="icon" aria-label={`Edit outfit: ${name}`} onClick={() => setEditing(outfit)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Delete outfit: ${name}`} onClick={() => void remove(outfit)}>
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        );
      })}
      {error && <p className="text-xs text-destructive">{error}</p>}
      {editing && (
        <OutfitDialog
          planId={planId}
          date={day.key}
          dayLabel={format(day.date, 'EEE, MMM d')}
          outfit={editing === 'new' ? null : editing}
          others={outfits.filter((o) => o !== editing)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
