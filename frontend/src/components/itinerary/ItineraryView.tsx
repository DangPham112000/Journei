import { lazy, Suspense, useMemo, useState } from 'react';
import { ChevronDown, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildDays, type PlanPlace } from '@/lib/itinerary';
import { useDayWeather } from '@/lib/useDayWeather';
import { useLegRoutes } from '@/lib/useLegRoutes';
import { locatePlace } from '@/lib/placeFinder';
import {
  useSetPlaceLocationMutation,
  useSetTravelModeMutation,
  useGetOutfitsForPlanQuery,
  type GetPlanQuery,
  type GetScheduledActivitiesForPlanQuery,
} from '../../__generated__/graphql';
import { CostSummary } from './CostSummary';
import { openInSafari } from '@/lib/openInSafari';
import { DayCard, PlaceDetails } from './DayCard';
import { LocationDialog } from './LocationDialog';

// The map library is large, so it loads after the page.
const ItineraryMap = lazy(() =>
  import('./ItineraryMap').then((module) => ({ default: module.ItineraryMap })),
);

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
  // An agent may have saved outfits since the last visit.
  const { data: outfitData } = useGetOutfitsForPlanQuery({
    variables: { planId: plan.id },
    fetchPolicy: 'cache-and-network',
  });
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
  const [locating, setLocating] = useState(false);
  const [locateMessage, setLocateMessage] = useState<string | null>(null);

  const locateMissing = async () => {
    setLocating(true);
    setLocateMessage(null);
    let notFound = 0;
    let failed = 0;
    for (const place of missing) {
      try {
        const found = await locatePlace(place.name, place.destination.name);
        if (found) await setLocation({ variables: { id: place.id, location: found.location } });
        else notFound++;
      } catch (e) {
        console.error(e);
        failed++;
        // The search is down: do not make the user wait for every other place to fail too.
        if (failed === 3) break;
      }
    }
    if (failed > 0) {
      setLocateMessage('The search did not answer for some places. Try again, or set them one by one.');
    } else if (notFound > 0) {
      setLocateMessage(
        `${notFound} not found. Set those one by one, and check the addresses of the others.`,
      );
    } else {
      setLocateMessage('Done. Check the addresses, and click one to correct it.');
    }
    setLocating(false);
  };

  const toggleDay = (key: string) => {
    setOpenDayKey((current) => (current === key ? null : key));
    setActiveStopId(null);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(340px,2fr)_3fr]">
      {/* An iPhone has no real full screen: the map only grows over the page, so it needs to be above
          the header, which would hide the button that closes it. */}
      <div className="glass sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 h-[42vh] overflow-hidden rounded-3xl has-[.maplibregl-pseudo-fullscreen]:z-40 lg:top-[4.5rem] lg:order-2 lg:h-[calc(100vh-16rem)] lg:min-h-[420px]">
        <Suspense fallback={null}>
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
        </Suspense>
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:order-1">
        <CostSummary
          planId={plan.id}
          days={days}
          unscheduled={unscheduled}
          otherCosts={plan.otherCosts}
        />
        {missing.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-warning-soft p-3.5 text-sm text-warning">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" />
              {missing.length} {missing.length === 1 ? 'place is' : 'places are'} not on the map yet
            </span>
            <Button size="sm" variant="outline" disabled={locating} onClick={locateMissing}>
              {locating && <Loader2 className="animate-spin" />}
              {locating ? 'Finding…' : 'Find them'}
            </Button>
          </div>
        )}
        {locateMessage && <p className="text-sm text-muted-foreground">{locateMessage}</p>}

        {days.map((day) => (
          <DayCard
            key={day.key}
            planId={plan.id}
            day={day}
            outfits={outfitData?.outfitsForPlan.filter((o) => o.date === day.key) ?? []}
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
          <details className="group glass rounded-3xl">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-3xl p-3.5 text-sm transition-colors hover:bg-muted">
              <span>
                <span className="font-semibold">Not scheduled yet</span>{' '}
                <span className="text-muted-foreground">
                  {unscheduled.length} {unscheduled.length === 1 ? 'place' : 'places'}
                </span>
              </span>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="flex flex-col gap-3 px-3.5 pb-3.5">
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
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              onClick={openInSafari}
              className="underline"
            >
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
