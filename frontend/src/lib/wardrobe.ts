import {
  Backpack,
  Camera,
  Footprints,
  Glasses,
  Layers,
  Package,
  Shirt,
  type LucideIcon,
} from 'lucide-react';
import type {
  OutfitFieldsFragment,
  Warmth,
  WardrobeItemFieldsFragment,
  WardrobeItemType,
} from '../__generated__/graphql';

export type WardrobeItem = WardrobeItemFieldsFragment;
export type Outfit = OutfitFieldsFragment;

/** In the order one gets dressed; screens group items in this order. */
export const ITEM_TYPES: { value: WardrobeItemType; label: string; Icon: LucideIcon }[] = [
  { value: 'BASE_LAYER', label: 'Base layers', Icon: Layers },
  { value: 'TOP', label: 'Tops', Icon: Shirt },
  { value: 'BOTTOM', label: 'Bottoms', Icon: Shirt },
  { value: 'ONE_PIECE', label: 'Dresses and one-pieces', Icon: Shirt },
  { value: 'OUTERWEAR', label: 'Outerwear', Icon: Shirt },
  { value: 'FOOTWEAR', label: 'Shoes', Icon: Footprints },
  { value: 'ACCESSORY', label: 'Accessories', Icon: Glasses },
  { value: 'BAG', label: 'Bags', Icon: Backpack },
  { value: 'ELECTRONICS', label: 'Electronics', Icon: Camera },
  { value: 'OTHER', label: 'Other', Icon: Package },
];

export const WARMTHS: { value: Warmth; label: string }[] = [
  { value: 'LIGHT', label: 'Light' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'WARM', label: 'Warm' },
  { value: 'VERY_WARM', label: 'Very warm' },
];

/** Items under their type, leaving out types with none. */
export const groupItems = (items: WardrobeItem[]) =>
  ITEM_TYPES.map((type) => ({ ...type, items: items.filter((i) => i.type === type.value) })).filter(
    (group) => group.items.length > 0,
  );

/** Items in the order one gets dressed. */
export const sortItems = (items: WardrobeItem[]) => groupItems(items).flatMap((g) => g.items);

export const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));
