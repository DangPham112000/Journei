import { getForecast } from './weather';

interface Located {
  lat: number;
  lng: number;
}

/** yyyy-MM-dd and HH:mm of an instant, as a clock in the time zone shows it. */
export function localTime(date: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

const nextDay = (day: string) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

/**
 * The days of a plan with what decides the clothes: the stops, and the weather where most of the
 * day is spent. `activities` are populated and sorted by start time.
 */
export async function buildOutfitDays(
  plan: { startDate: Date; endDate: Date },
  activities: any[],
  timeZone: string,
) {
  const days = new Map<string, any[]>();
  const last = localTime(plan.endDate, timeZone).day;
  for (let day = localTime(plan.startDate, timeZone).day; day <= last; day = nextDay(day)) {
    days.set(day, []);
  }
  for (const activity of activities) {
    const { day } = localTime(activity.startTime, timeZone);
    if (!days.has(day)) days.set(day, []);
    days.get(day)!.push(activity);
  }

  let lastSpot: Located | null = null;
  const withSpots = [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stops]) => {
      const located = stops.filter((s) => s.placeId.location);
      const length = (s: any) => s.endTime.getTime() - s.startTime.getTime();
      const longest = located.reduce((best, s) => (!best || length(s) > length(best) ? s : best), null);
      // A day with nothing on the map: the trip is most likely still where it was.
      const spot: Located | null = longest?.placeId.location ?? lastSpot;
      lastSpot = located.at(-1)?.placeId.location ?? lastSpot;
      return { date, stops, spot };
    });

  return Promise.all(
    withSpots.map(async ({ date, stops, spot }) => ({
      date,
      weather: spot ? ((await getForecast(spot))[date] ?? null) : null,
      stops: stops.map((s) => ({
        time: `${localTime(s.startTime, timeZone).time}-${localTime(s.endTime, timeZone).time}`,
        place: s.placeId.name,
        category: s.placeId.categoryId?.name,
        destination: s.placeId.destinationId?.name,
        ...(s.placeId.notes && { notes: s.placeId.notes }),
        ...(s.notes && { visitNotes: s.notes }),
      })),
    })),
  );
}
