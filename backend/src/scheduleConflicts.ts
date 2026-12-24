import { Place } from './models/Place';
import { Plan } from './models/Plan';
import { ScheduledActivity } from './models/ScheduledActivity';

export interface ScheduleConflict {
  activityId: string;
  place: string;
  plan: string;
  startTime: string;
  endTime: string;
}

/**
 * The user's activities, in any of their plans, that overlap a time range. One that ends when the
 * range starts does not. Only Journei's own data: an agent asks Event Manager about the calendar.
 */
export async function findScheduleConflicts(
  userId: string,
  start: Date,
  end: Date,
  excludeActivityId?: string,
): Promise<ScheduleConflict[]> {
  const plans = await Plan.find({ userId }).select('title');
  const places = await Place.find({ planId: { $in: plans.map((p) => p._id) } }).select('name planId');
  const activities = await ScheduledActivity.find({
    placeId: { $in: places.map((p) => p._id) },
    startTime: { $lt: end },
    endTime: { $gt: start },
    ...(excludeActivityId && { _id: { $ne: excludeActivityId } }),
  }).sort({ startTime: 1 });

  const planTitles = new Map(plans.map((p) => [String(p._id), p.title]));
  const placeById = new Map(places.map((p) => [String(p._id), p]));
  return activities.map((activity) => {
    const place = placeById.get(String(activity.placeId));
    return {
      activityId: String(activity._id),
      place: place?.name ?? '',
      plan: planTitles.get(String(place?.planId)) ?? '',
      startTime: activity.startTime.toISOString(),
      endTime: activity.endTime.toISOString(),
    };
  });
}
