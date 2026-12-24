import mongoose, { Schema, Document } from 'mongoose';
import { IPlan } from './Plan';
import { IDestination } from './Destination';
import { ICategory } from './Category';

/** Where the place is on the map (DAN-67). */
export interface IPlaceLocation {
  lat: number;
  lng: number;
  address?: string | null;
  googlePlaceId?: string | null;
}

export interface IPlace extends Document {
  name: string;
  planId: mongoose.Types.ObjectId | IPlan;
  destinationId: mongoose.Types.ObjectId | IDestination;
  categoryId: mongoose.Types.ObjectId | ICategory;
  priceRange?: string;
  reviewLinks: string[];
  notes?: string;
  visitStatus: 'PLANNED' | 'VISITED';
  location?: IPlaceLocation | null;
  /** Per person, in VND. */
  estimatedCost?: number | null;
}

const PlaceSchema: Schema = new Schema({
  name: { type: String, required: true },
  planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
  destinationId: { type: Schema.Types.ObjectId, ref: 'Destination', required: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  priceRange: { type: String },
  reviewLinks: [{ type: String }],
  notes: { type: String },
  visitStatus: { type: String, enum: ['PLANNED', 'VISITED'], default: 'PLANNED' },
  location: {
    type: new Schema(
      {
        lat: { type: Number, required: true, min: -90, max: 90 },
        lng: { type: Number, required: true, min: -180, max: 180 },
        address: { type: String },
        googlePlaceId: { type: String },
      },
      { _id: false },
    ),
    default: null,
  },
  estimatedCost: { type: Number, min: 0, default: null },
}, { timestamps: true });

export const Place = mongoose.model<IPlace>('Place', PlaceSchema);
