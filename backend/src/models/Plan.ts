import mongoose, { Schema, Document } from 'mongoose';
import { IDestination } from './Destination';

export interface IPlan extends Document {
  title: string;
  startDate: Date;
  endDate: Date;
  destinations: mongoose.Types.ObjectId[] | IDestination[];
  /** Clerk user id of the owner; the user's details are in core.users (DAN-93). */
  userId: string;
  googleEventId?: string;
  /** Whether the plan's activities are copied to the owner's Event Manager calendar (DAN-95). */
  calendarSync: boolean;
  /** Estimated costs that belong to no place, such as flights: per person, in VND. */
  otherCosts: { name: string; amount: number }[];
  /** The splitter in Bill Splitter that holds the trip's real spending (DAN-144). */
  splitter?: { app: 'bill-splitter'; id: string } | null;
}

const PlanSchema: Schema = new Schema({
  title: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  destinations: [{ type: Schema.Types.ObjectId, ref: 'Destination', required: true }],
  userId: { type: String, required: true, index: true },
  googleEventId: { type: String },
  calendarSync: { type: Boolean, default: false },
  otherCosts: {
    type: [
      new Schema(
        { name: { type: String, required: true }, amount: { type: Number, required: true, min: 0 } },
        { _id: false },
      ),
    ],
    default: [],
  },
  splitter: {
    type: new Schema(
      {
        app: { type: String, enum: ['bill-splitter'], required: true },
        id: { type: String, required: true },
      },
      { _id: false },
    ),
    default: null,
  },
}, { timestamps: true });

export const Plan = mongoose.model<IPlan>('Plan', PlanSchema);
