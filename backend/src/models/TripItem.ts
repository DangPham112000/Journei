import mongoose, { Schema, Document } from 'mongoose';
import { IPlan } from './Plan';

/** The lists of a trip: things to get ready, and things to buy before leaving or on the way. */
export const TRIP_LISTS = ['PREPARE', 'BUY_BEFORE', 'BUY_DURING'] as const;
export type TripList = (typeof TRIP_LISTS)[number];

/** Something to prepare or buy for a trip (DAN-144). */
export interface ITripItem extends Document {
  planId: mongoose.Types.ObjectId | IPlan;
  list: TripList;
  name: string;
  notes?: string | null;
  done: boolean;
  /** Per person, in VND, like every cost Journei stores. */
  estimatedCost?: number | null;
  /** What was really paid: an expense in the plan's splitter. Never a copy of the amount. */
  expense?: { app: 'bill-splitter'; id: string; personal: boolean } | null;
  /**
   * Set while an expense is being added, and left when that call fails, because it may have worked:
   * trying again with the same id finds that expense instead of adding a second one.
   */
  expenseRequest?: { id: string; personal: boolean } | null;
}

const TripItemSchema: Schema = new Schema({
  planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true, index: true },
  list: { type: String, enum: TRIP_LISTS, required: true },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  notes: { type: String, default: null },
  done: { type: Boolean, default: false },
  estimatedCost: { type: Number, min: 0, default: null },
  expense: {
    type: new Schema(
      {
        app: { type: String, enum: ['bill-splitter'], required: true },
        id: { type: String, required: true },
        personal: { type: Boolean, required: true },
      },
      { _id: false },
    ),
    default: null,
  },
  expenseRequest: {
    type: new Schema(
      { id: { type: String, required: true }, personal: { type: Boolean, required: true } },
      { _id: false },
    ),
    default: null,
  },
}, { timestamps: true });

export const TripItem = mongoose.model<ITripItem>('TripItem', TripItemSchema);
