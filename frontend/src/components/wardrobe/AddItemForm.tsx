import { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { errorText, ITEM_TYPES } from '@/lib/wardrobe';
import {
  GetWardrobeDocument,
  useCreateWardrobeItemMutation,
  type WardrobeItemType,
} from '../../__generated__/graphql';

/** Adds an item from its name and type; the rest is filled in on the item itself. */
export function AddItemForm() {
  const [name, setName] = useState('');
  const [type, setType] = useState<WardrobeItemType>('TOP');
  const [error, setError] = useState<string | null>(null);
  const [create, { loading }] = useCreateWardrobeItemMutation({
    refetchQueries: [GetWardrobeDocument],
    awaitRefetchQueries: true,
  });

  const submit = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Write what the item is, e.g. Black down jacket');
      return;
    }
    try {
      await create({ variables: { name: name.trim(), type } });
      setName('');
    } catch (e) {
      setError(errorText(e));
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
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
        >
          {ITEM_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <Plus />} Add item
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
