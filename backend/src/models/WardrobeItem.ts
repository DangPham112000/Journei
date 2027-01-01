import mongoose, { Schema, Document } from 'mongoose';

export const WARDROBE_ITEM_TYPES = [
  'BASE_LAYER',
  'TOP',
  'BOTTOM',
  'ONE_PIECE',
  'OUTERWEAR',
  'FOOTWEAR',
  'ACCESSORY',
  'BAG',
  'ELECTRONICS',
  'OTHER',
] as const;
export type WardrobeItemType = (typeof WARDROBE_ITEM_TYPES)[number];

export const WARMTHS = ['LIGHT', 'MEDIUM', 'WARM', 'VERY_WARM'] as const;
export type Warmth = (typeof WARMTHS)[number];

/** Something the user owns and may take on a trip: clothes, shoes, electronics. */
export interface IWardrobeItem extends Document {
  /** Clerk user id of the owner. */
  userId: string;
  name: string;
  type: WardrobeItemType;
  color?: string | null;
  warmth?: Warmth | null;
  waterproof: boolean;
  quantity: number;
  notes?: string | null;
  /** Small JPEG data URL, for lists; the photo itself is a WardrobePhoto. Null without a photo. */
  thumbnail?: string | null;
  /** yyyy-MM-dd as the user sees the day. Set when the item was lost; null while the user has it. */
  lostOn?: string | null;
  /** Where or how it was lost. */
  lostNote?: string | null;
}

const WardrobeItemSchema: Schema = new Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: WARDROBE_ITEM_TYPES, required: true },
  color: { type: String, default: null },
  warmth: { type: String, enum: [...WARMTHS, null], default: null },
  waterproof: { type: Boolean, default: false },
  quantity: { type: Number, min: 1, default: 1 },
  notes: { type: String, default: null },
  thumbnail: { type: String, default: null },
  lostOn: { type: String, default: null },
  lostNote: { type: String, default: null },
}, { timestamps: true });

export const WardrobeItem = mongoose.model<IWardrobeItem>('WardrobeItem', WardrobeItemSchema);
