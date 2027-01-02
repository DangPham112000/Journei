import mongoose, { Schema, Document } from 'mongoose';
import { IPlace } from './Place';

export const TRAVEL_MODES = ['WALKING', 'DRIVING', 'TRAIN', 'FLIGHT'] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number];

export interface IScheduledActivity extends Document {
  placeId: mongoose.Types.ObjectId | IPlace;
  startTime: Date;
  endTime: Date;
  /** How the traveller gets here from the previous stop; null picks by distance. */
  travelMode?: TravelMode | null;
  /** Estimated cost of getting here: per person, in VND. */
  travelCost?: number | null;
  /** About this visit only; `Place.notes` is about the place and shows on every visit. */
  notes?: string | null;
  /** The matching event in another app; a reference, not a copy (DAN-95). */
  calendarEvent?: { app: 'event-manager'; id: string } | null;
}

const ScheduledActivitySchema: Schema = new Schema({
  placeId: { type: Schema.Types.ObjectId, ref: 'Place', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  travelMode: { type: String, enum: [...TRAVEL_MODES, null], default: null },
  travelCost: { type: Number, min: 0, default: null },
  notes: { type: String, trim: true, default: null },
  calendarEvent: {
    type: new Schema(
      { app: { type: String, enum: ['event-manager'], required: true }, id: { type: String, required: true } },
      { _id: false },
    ),
    default: null,
  },
}, { timestamps: true });

export const ScheduledActivity = mongoose.model<IScheduledActivity>('ScheduledActivity', ScheduledActivitySchema);
