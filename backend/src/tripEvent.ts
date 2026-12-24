import type { CalendarEvent } from './eventManager';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

interface Trip {
  startDate: Date;
  endDate: Date;
}

/**
 * Whether a calendar event stands for the trip itself, such as "Trip to Jilin" over all nine days.
 * The trip's activities happen inside it, so it never conflicts with them.
 *
 * The event must span the same days as the plan: a longer event (a month of leave) or a shorter one
 * (a conference during the trip) is a real conflict. `startDate` and `endDate` usually hold midnight
 * at the start of the first and last day, but may hold a time or midnight in another time zone, and
 * people add the evening before or the morning after to the event, hence the margins. A trip or an
 * event of a day or less is never matched: an ordinary working day would look the same.
 */
export function isTripEvent(event: Pick<CalendarEvent, 'startTime' | 'endTime'>, trip: Trip): boolean {
  const tripStart = trip.startDate.getTime();
  const tripEnd = trip.endDate.getTime();
  const start = Date.parse(event.startTime);
  const end = Date.parse(event.endTime);
  return (
    tripEnd - tripStart >= DAY &&
    end - start > DAY &&
    Math.abs(start - tripStart) <= DAY &&
    end > tripEnd - 6 * HOUR &&
    end <= tripEnd + 2 * DAY
  );
}
