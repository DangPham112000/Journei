import { useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { parseCoordinates, type PlanPlace } from '@/lib/itinerary';
import { usePlaceFinder, type FoundPlace } from '@/lib/usePlaceFinder';
import type { PlaceLocationInput } from '../../__generated__/graphql';

interface LocationDialogProps {
  place: PlanPlace;
  onClose: () => void;
  onSave: (location: PlaceLocationInput) => Promise<void>;
}

/** Finds a place on Google Maps, or takes a pasted Google Maps link or coordinates. */
export function LocationDialog({ place, onClose, onSave }: LocationDialogProps) {
  const findPlaces = usePlaceFinder();
  const [query, setQuery] = useState(`${place.name}, ${place.destination.name}`);
  const [results, setResults] = useState<FoundPlace[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (location: PlaceLocationInput) => {
    setBusy(true);
    setError(null);
    try {
      await onSave(location);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const search = async () => {
    const coordinates = parseCoordinates(query);
    if (coordinates) {
      await save(coordinates);
      return;
    }
    if (/^\s*https?:/i.test(query)) {
      setError('This link has no coordinates. Open it, then copy the full link from the address bar.');
      return;
    }
    if (!findPlaces) {
      setError('Google Maps is not available. Paste coordinates such as 11.9416, 108.4483 instead.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      setResults(await findPlaces(query));
    } catch (e) {
      console.error(e);
      setError('Google Maps search failed. Paste a Google Maps link or coordinates instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Where is {place.name}?</DialogTitle>
        </DialogHeader>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void search();
          }}
        >
          <Input
            autoFocus
            aria-label="Search Google Maps, or paste a link or coordinates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" disabled={busy || !query.trim()}>
            {busy ? <Loader2 className="animate-spin" /> : <Search />} Find
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          Search by name or address, or paste a Google Maps link or coordinates.
        </p>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {results?.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing found. Try adding the city.</p>
        )}
        {results && results.length > 0 && (
          <ul className="flex flex-col gap-1">
            {results.map((result) => (
              <li key={result.location.googlePlaceId}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void save(result.location)}
                  className="flex w-full items-start gap-2 rounded-md p-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span>
                    <span className="block font-medium">{result.name}</span>
                    <span className="text-xs text-muted-foreground">{result.location.address}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
