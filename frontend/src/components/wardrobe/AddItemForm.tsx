import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { readPhoto, type Photo } from '@/lib/photo';
import { errorText, ITEM_TYPES } from '@/lib/wardrobe';
import {
  GetWardrobeDocument,
  useCreateWardrobeItemMutation,
  useSetWardrobeItemPhotoMutation,
  type WardrobeItemType,
} from '../../__generated__/graphql';

/** Adds an item from its name and type; the rest is filled in on the item itself. */
export function AddItemForm() {
  const [name, setName] = useState('');
  const [type, setType] = useState<WardrobeItemType>('TOP');
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [create, { client }] = useCreateWardrobeItemMutation();
  const [savePhoto] = useSetWardrobeItemPhotoMutation();

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setPhoto(await readPhoto(file));
    } catch (e) {
      setError(errorText(e));
    }
  };

  const submit = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Write what the item is, e.g. Black down jacket');
      return;
    }
    setSaving(true);
    try {
      const { data } = await create({ variables: { name: name.trim(), type } });
      setName('');
      setPhoto(null);
      if (photo && data) {
        await savePhoto({ variables: { id: data.createWardrobeItem.id, ...photo } }).catch((e) =>
          setError(`The item was added without its photo. Add the photo on the item. ${errorText(e)}`),
        );
      }
      await client.refetchQueries({ include: [GetWardrobeDocument] });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="flex flex-wrap gap-2">
        <Input
          aria-label="Item name"
          placeholder="Black down jacket"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-48 flex-1"
        />
        <select
          aria-label="Item type"
          value={type}
          onChange={(e) => setType(e.target.value as WardrobeItemType)}
          className="h-8 rounded-xl border border-input bg-transparent px-2 text-sm"
        >
          {ITEM_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          aria-label="Item photo"
          className="hidden"
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            // Picking the same file again must count as a change.
            e.target.value = '';
          }}
        />
        {photo ? (
          <span className="relative">
            <img src={photo.thumbnail} alt="Chosen photo" className="size-8 rounded-lg object-cover" />
            <button
              type="button"
              aria-label="Leave out the photo"
              onClick={() => setPhoto(null)}
              className="absolute -right-1.5 -top-1.5 rounded-full border bg-background p-0.5"
            >
              <X className="size-3" />
            </button>
          </span>
        ) : (
          <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
            <ImagePlus /> Photo (optional)
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Plus />} Add item
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
