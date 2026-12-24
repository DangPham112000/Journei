import { useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { readPhoto } from '@/lib/photo';
import { errorText, type WardrobeItem } from '@/lib/wardrobe';
import {
  useGetWardrobeItemPhotoQuery,
  useRemoveWardrobeItemPhotoMutation,
  useSetWardrobeItemPhotoMutation,
} from '../../__generated__/graphql';

/** An item's thumbnail, which opens the whole photo, or a button to add one. */
export function ItemPhoto({ item }: { item: WardrobeItem }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setPhoto] = useSetWardrobeItemPhotoMutation();
  const [removePhoto] = useRemoveWardrobeItemPhotoMutation();
  const { data, error: loadError } = useGetWardrobeItemPhotoQuery({
    variables: { id: item.id },
    skip: !open,
    // Photos are large, and one replaced on another device must not show the old picture.
    fetchPolicy: 'no-cache',
  });

  const run = async (change: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await change();
      setOpen(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const pick = (file: File | undefined) => {
    if (!file) return;
    void run(async () => setPhoto({ variables: { id: item.id, ...(await readPhoto(file)) } }));
  };
  const chooseFile = () => fileInput.current?.click();
  const photo = data?.wardrobeItem.photo;

  return (
    <div className="w-14 shrink-0">
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        aria-label={`Photo of ${item.name}`}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          // Picking the same file again must count as a change.
          e.target.value = '';
        }}
      />
      <button
        type="button"
        disabled={busy}
        aria-label={item.thumbnail ? `See the photo of ${item.name}` : `Add a photo of ${item.name}`}
        onClick={item.thumbnail ? () => setOpen(true) : chooseFile}
        className="flex size-14 items-center justify-center overflow-hidden rounded-lg border bg-muted/50 text-muted-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : item.thumbnail ? (
          <img src={item.thumbnail} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-4" />
        )}
      </button>
      {error && !open && <p className="mt-1 text-xs text-destructive">{error}</p>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>{item.name}</DialogTitle>
          </DialogHeader>
          <div className="flex h-[55vh] items-center justify-center">
            {photo ? (
              <img src={photo} alt={item.name} className="max-h-full max-w-full rounded-lg object-contain" />
            ) : data || loadError ? (
              <p className="text-sm text-muted-foreground">The photo could not be loaded.</p>
            ) : (
              <Loader2 className="animate-spin" />
            )}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void run(() => removePhoto({ variables: { id: item.id } }))}
            >
              Remove photo
            </Button>
            <Button disabled={busy} onClick={chooseFile}>
              Replace photo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
