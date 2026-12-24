import mongoose, { Schema, Document } from 'mongoose';
import { IWardrobeItem } from './WardrobeItem';

/**
 * The full photo of a wardrobe item. Kept apart from the item, which holds only the thumbnail, so
 * that listing the wardrobe does not load every photo.
 */
export interface IWardrobePhoto extends Document {
  itemId: mongoose.Types.ObjectId | IWardrobeItem;
  data: Buffer;
}

const WardrobePhotoSchema: Schema = new Schema({
  itemId: { type: Schema.Types.ObjectId, ref: 'WardrobeItem', required: true, unique: true },
  data: { type: Buffer, required: true },
}, { timestamps: true });

export const WardrobePhoto = mongoose.model<IWardrobePhoto>('WardrobePhoto', WardrobePhotoSchema);
