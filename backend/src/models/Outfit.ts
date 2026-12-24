import mongoose, { Schema, Document } from 'mongoose';
import { IPlan } from './Plan';
import { IWardrobeItem } from './WardrobeItem';

/** What the user wears and carries on one day of a plan. */
export interface IOutfit extends Document {
  planId: mongoose.Types.ObjectId | IPlan;
  /** yyyy-MM-dd as the user sees the day; not a Date, so no time zone can move it. */
  date: string;
  /** Tells outfits of the same day apart, e.g. "Skiing"; empty for the whole day. */
  occasion: string;
  itemIds: mongoose.Types.ObjectId[] | IWardrobeItem[];
  note?: string | null;
}

const OutfitSchema: Schema = new Schema({
  planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  occasion: { type: String, trim: true, default: '' },
  itemIds: [{ type: Schema.Types.ObjectId, ref: 'WardrobeItem' }],
  note: { type: String, default: null },
}, { timestamps: true });

OutfitSchema.index({ planId: 1, date: 1, occasion: 1 }, { unique: true });

export const Outfit = mongoose.model<IOutfit>('Outfit', OutfitSchema);
