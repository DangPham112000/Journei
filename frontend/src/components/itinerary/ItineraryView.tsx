import { useMemo, useState } from 'react';
import { ChevronDown, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildDays, type PlanPlace } from '@/lib/itinerary';
import { useDayWeather } from '@/lib/useDayWeather';
import { useLegRoutes } from '@/lib/useLegRoutes';
import { usePlaceFinder } from '@/lib/usePlaceFinder';
import {
  useSetPlaceLocationMutation,
  useSetTravelModeMutation,
  type GetPlanQuery,
  type GetScheduledActivitiesForPlanQuery,
} from '../../__generated__/graphql';
import { CostSummary } from './CostSummary';
import { DayCard, PlaceDetails } from './DayCard';
import { ItineraryMap } from './ItineraryMap';
import { LocationDialog } from './LocationDialog';

interface ItineraryViewProps {
  plan: NonNullable<GetPlanQuery['plan']>;
  places: PlanPlace[];
  activities: GetScheduledActivitiesForPlanQuery['scheduledActivitiesForPlan'];
}

/** The trip day by day, next to a map with each day's stops and the way between them. */
export function ItineraryView({ plan, places, activities }: ItineraryViewProps) {
  const { startDate, endDate } = plan;
  const days = useMemo(
    () => buildDays(startDate, endDate, places, activities),
    [startDate, endDate, places, activities],
  );
  const legs = useMemo(() => days.flatMap((d) => d.legs), [days]);
  const routes = useLegRoutes(legs);
  const weather = useDayWeather(days);
  const unscheduled = useMemo(() => {
    const scheduled = new Set(days.flatMap((d) => d.stops.map((s) => s.place.id)));
    return places.filter((p) => !scheduled.has(p.id));
  }, [days, places]);
  const missing = places.filter((p) => !p.location);

  const [openDayKey, setOpenDayKey] = useState<string | null>(null);
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [placeToLocate, setPlaceToLocate] = useState<PlanPlace | null>(null);
  const [setLocation] = useSetPlaceLocationMutation();
  const [setTravelMode] = useSetTravelModeMutation();
  const findPlaces = usePlaceFinder();
  const [locating, setLocating] = useState(false);
  const [locateMessage, setLocateMessage] = useState<string | null>(null);

  const locateMissing = async () => {
    if (!findPlaces) return;
    setLocating(true);
    setLocateMessage(null);
    let notFound = 0;
    try {
      for (const place of missing) {
        const [found] = await findPlaces(`${place.name}, ${place.destination.name}`, 1);
        if (found) await setLocation({ variables: { id: place.id, location: found.location } });
        else notFound++;
      }
      setLocateMessage(
        notFound > 0
          ? `Google Maps does not know ${notFound} of them. Find those one by one.`
          : 'Done. Check the addresses, and click one to correct it.',
      );
    } catch (e) {
      console.error(e);
      setLocateMessage('Google Maps search failed. Set the places one by one instead.');
    } finally {
      setLocating(false);
    }
  };

  const toggleDay = (key: string) => {
    setOpenDayKey((current) => (current === key ? null : key));
    setActiveStopId(null);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(340px,2fr)_3fr]">
      <div className="sticky top-14 z-10 h-[42vh] overflow-hidden rounded-xl border bg-muted lg:top-[4.5rem] lg:order-2 lg:h-[calc(100vh-16rem)] lg:min-h-[420px]">
        {import.meta.env.VITE_GOOGLE_MAPS_API_KEY || import.meta.env.VITE_MOCK_MODE === 'true' ? (
          <ItineraryMap
            days={days}
            unscheduled={unscheduled}
            routes={routes}
            openDayKey={openDayKey}
            activeStopId={activeStopId}
            onStopClick={(dayKey, stopId) => {
              setOpenDayKey(dayKey);
              setActiveStopId(stopId);
            }}
          />
        ) : (
          <p className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
            The map needs VITE_GOOGLE_MAPS_API_KEY.
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:order-1">
        <CostSummary
          planId={plan.id}
          days={days}
          unscheduled={unscheduled}
          otherCosts={plan.otherCosts}
        />
        {missing.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" />
              {missing.length} {missing.length === 1 ? 'place is' : 'places are'} not on the map yet
            </span>
            {findPlaces && (
              <Button size="sm" variant="outline" disabled={locating} onClick={locateMissing}>
                {locating && <Loader2 className="animate-spin" />}
                {locating ? 'Finding…' : 'Find on Google Maps'}
              </Button>
            )}
          </div>
        )}
        {locateMessage && <p className="text-sm text-muted-foreground">{locateMessage}</p>}

        {days.map((day) => (
          <DayCard
            key={day.key}
            day={day}
            routes={routes}
            weather={weather[day.key]}
            open={day.key === openDayKey}
            activeStopId={activeStopId}
            onToggle={() => toggleDay(day.key)}
            onStopSelect={setActiveStopId}
            onSetLocation={setPlaceToLocate}
            onSetTravelMode={(id, travelMode) => {
              setTravelMode({ variables: { id, travelMode } }).catch(console.error);
            }}
          />
        ))}

        {unscheduled.length > 0 && (
          <details className="group rounded-xl border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl p-3 text-sm hover:bg-muted/50">
              <span>
                <span className="font-semibold">Not scheduled yet</span>{' '}
                <span className="text-muted-foreground">
                  {unscheduled.length} {unscheduled.length === 1 ? 'place' : 'places'}
                </span>
              </span>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="flex flex-col gap-3 px-3 pb-3">
              {unscheduled.map((place) => (
                <li key={place.id}>
                  <div className="font-medium">{place.name}</div>
                  <PlaceDetails place={place} onSetLocation={setPlaceToLocate} />
                </li>
              ))}
            </ul>
          </details>
        )}
        {Object.keys(weather).length > 0 && (
          <p className="text-xs text-muted-foreground">
            Weather by{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">
              Open-Meteo.com
            </a>
            , up to 16 days ahead.
          </p>
        )}
      </div>

      {placeToLocate && (
        <LocationDialog
          key={placeToLocate.id}
          place={placeToLocate}
          onClose={() => setPlaceToLocate(null)}
          onSave={async (location) => {
            await setLocation({ variables: { id: placeToLocate.id, location } });
          }}
        />
      )}
    </div>
  );
}
