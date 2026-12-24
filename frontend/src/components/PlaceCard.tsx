import { ExternalLink, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { PlanPlace } from '@/lib/itinerary';
import { openInSafari } from '@/lib/openInSafari';
import { useUpdatePlaceDetailsMutation } from '../__generated__/graphql';
import { InlineNotes } from './InlineNotes';
import { InlineText } from './InlineText';

interface PlaceCardProps {
  place: PlanPlace;
  onToggleVisited: () => void;
  onDelete: () => void;
}

/** A place of the plan; its name, price and notes are edited in place. */
export function PlaceCard({ place, onToggleVisited, onDelete }: PlaceCardProps) {
  const [update] = useUpdatePlaceDetailsMutation();
  const save = (changes: { name?: string; priceRange?: string; notes?: string }) =>
    update({ variables: { id: place.id, ...changes } });

  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-2">
        <div className="flex w-full items-start justify-between gap-2">
          <h3 className="min-w-0 font-semibold">
            <InlineText
              value={place.name}
              label="Name of the place"
              placeholder="Name"
              required
              onSave={(name) => save({ name })}
            />
          </h3>
          <Badge
            variant={place.visitStatus === 'VISITED' ? 'default' : 'secondary'}
            render={<button type="button" onClick={onToggleVisited} />}
            className="cursor-pointer"
          >
            {place.visitStatus}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground">{place.category.name}</div>
        <div className="text-sm">
          <InlineText
            value={place.priceRange ?? ''}
            label={`Price range of ${place.name}`}
            placeholder="+ Price range"
            className="text-sm"
            onSave={(priceRange) => save({ priceRange })}
          />
        </div>
        <div className="flex w-full flex-col">
          <InlineNotes value={place.notes ?? ''} label={place.name} onSave={(notes) => save({ notes })} />
        </div>
        <div className="flex w-full items-end justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {place.reviewLinks.map((link, i) => (
              <a
                key={i}
                href={link}
                target="_blank"
                rel="noreferrer"
                onClick={openInSafari}
                className="flex items-center text-xs text-primary-soft-foreground hover:underline"
              >
                Link {i + 1} <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${place.name}`}
            onClick={onDelete}
            className="text-muted-foreground"
          >
            <Trash2 />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
