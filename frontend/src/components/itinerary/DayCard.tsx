import { useEffect, useRef } from 'react';
import { format } from 'date-fns';
import {
  Car,
  ChevronDown,
  ExternalLink,
  Footprints,
  MapPin,
  Navigation,
  Plane,
  Route,
  Shirt,
  TrainFront,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  dayDirectionsUrl,
  formatDistance,
  formatDuration,
  placeUrl,
  type ItineraryDay,
  type Leg,
  type PlanPlace,
  type Stop,
} from '@/lib/itinerary';
import type { LegRoutes } from '@/lib/useLegRoutes';
import { formatVnd } from '@/lib/money';
import { openInSafari } from '@/lib/openInSafari';
import type { DayWeather } from '@/lib/useDayWeather';
import { sortItems, type Outfit } from '@/lib/wardrobe';
import {
  useSetEstimatedCostMutation,
  useSetTravelCostMutation,
  useSetVisitNotesMutation,
  useUpdatePlaceDetailsMutation,
  useUpdateScheduledActivityMutation,
  GetScheduledActivitiesForPlanDocument,
  type TravelMode,
} from '../../__generated__/graphql';
import { InlineNotes } from '../InlineNotes';
import { InlineRange } from '../InlineRange';
import { DayOutfits } from '../wardrobe/DayOutfits';
import { InlineCost } from './InlineCost';
import { WeatherLine } from './WeatherLine';

const LEG_ICONS = {
  WALKING: Footprints,
  DRIVING: Car,
  TRAIN: TrainFront,
  FLIGHT: Plane,
  FAR: Route,
};

const TRAVEL_MODES: { value: TravelMode; label: string }[] = [
  { value: 'WALKING', label: 'Walk' },
  { value: 'DRIVING', label: 'Drive' },
  { value: 'TRAIN', label: 'Train' },
  { value: 'FLIGHT', label: 'Flight' },
];

type SetTravelMode = (stopId: string, mode: TravelMode | null) => void;

function TravelCost({ stop }: { stop: Stop }) {
  const [setTravelCost] = useSetTravelCostMutation();
  return (
    <InlineCost
      value={stop.travelCost}
      label={`getting to ${stop.place.name}`}
      onSave={(travelCost) => setTravelCost({ variables: { id: stop.id, travelCost } })}
    />
  );
}

function LegRow({
  stop,
  leg,
  routes,
  onSetTravelMode,
}: {
  stop: Stop;
  leg: Leg;
  routes: LegRoutes;
  onSetTravelMode: SetTravelMode;
}) {
  const route = routes[leg.key];
  const Icon = LEG_ICONS[leg.mode];
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 py-1.5 text-xs text-muted-foreground">
      <Icon className="size-3.5 shrink-0" />
      <select
        aria-label="How you get to the next stop"
        value={leg.chosenMode ?? ''}
        onChange={(e) => onSetTravelMode(leg.toStopId, (e.target.value || null) as TravelMode | null)}
        className="cursor-pointer rounded-md bg-transparent py-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        <option value="">
          {`Auto${leg.chosenMode ? '' : `: ${TRAVEL_MODES.find((m) => m.value === leg.mode)?.label.toLowerCase() ?? 'far'}`}`}
        </option>
        {TRAVEL_MODES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {route
        ? [formatDistance(route.meters), route.durationMs && formatDuration(route.durationMs)]
            .filter(Boolean)
            .join(' · ')
        : `about ${formatDistance(leg.straightMeters)} in a straight line`}
      <span aria-hidden>·</span>
      <TravelCost stop={stop} />
    </div>
  );
}

export function PlaceDetails({
  place,
  onSetLocation,
}: {
  place: PlanPlace;
  onSetLocation: (place: PlanPlace) => void;
}) {
  const url = placeUrl(place);
  const [setEstimatedCost] = useSetEstimatedCostMutation();
  const [updatePlace] = useUpdatePlaceDetailsMutation();
  return (
    <div className="flex flex-col gap-1 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {[place.category.name, place.destination.name, place.priceRange].filter(Boolean).join(' · ')}
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            onClick={openInSafari}
            className="inline-flex items-center gap-1 text-primary-soft-foreground hover:underline"
          >
            Google Maps <ExternalLink className="size-3" />
          </a>
        )}
      </div>
      <InlineNotes
        value={place.notes ?? ''}
        label={place.name}
        addLabel="Notes about the place"
        onSave={(notes) => updatePlace({ variables: { id: place.id, notes } })}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <InlineCost
          value={place.estimatedCost}
          label={place.name}
          onSave={(estimatedCost) =>
            setEstimatedCost({ variables: { id: place.id, estimatedCost } })
          }
        />
        {place.reviewLinks.map((link, i) => (
          <a
            key={link}
            href={link}
            target="_blank"
            rel="noreferrer"
            onClick={openInSafari}
            className="inline-flex items-center gap-1 text-primary-soft-foreground hover:underline"
          >
            Link {i + 1} <ExternalLink className="size-3" />
          </a>
        ))}
        <button
          type="button"
          onClick={() => onSetLocation(place)}
          className={cn(
            'inline-flex items-center gap-1 text-left hover:underline',
            place.location ? 'text-muted-foreground' : 'font-medium text-warning',
          )}
        >
          <MapPin className="size-3 shrink-0" />
          {place.location
            ? place.location.address || 'Change location'
            : 'Not on the map yet. Find it'}
        </button>
      </div>
    </div>
  );
}

function VisitNotes({ stop }: { stop: Stop }) {
  const [setNotes] = useSetVisitNotesMutation();
  return (
    <div className={cn('flex flex-col py-1', stop.notes && 'my-1 rounded-xl bg-muted px-2.5 py-2')}>
      {stop.notes && (
        <span className="text-xs font-medium text-muted-foreground">Notes for this visit</span>
      )}
      <InlineNotes
        value={stop.notes ?? ''}
        label={`this visit to ${stop.place.name}`}
        addLabel="Notes for this visit"
        onSave={(notes) => setNotes({ variables: { id: stop.id, notes: notes || null } })}
      />
    </div>
  );
}

function StopTime({ stop }: { stop: Stop }) {
  // Its day, order and calendar conflicts may change too.
  const [update] = useUpdateScheduledActivityMutation({
    refetchQueries: [GetScheduledActivitiesForPlanDocument],
  });
  return (
    <InlineRange
      type="time"
      start={stop.start}
      end={stop.end}
      label={stop.place.name}
      className="block text-xs text-muted-foreground tabular-nums"
      onSave={(start, end) =>
        update({
          variables: { id: stop.id, startTime: start.toISOString(), endTime: end.toISOString() },
        })
      }
    >
      {`${format(stop.start, 'HH:mm')} - ${format(stop.end, 'HH:mm')}`}
    </InlineRange>
  );
}

function StopRow({
  stop,
  leg,
  color,
  routes,
  last,
  active,
  onSelect,
  onSetLocation,
  onSetTravelMode,
}: {
  stop: Stop;
  leg: Leg | undefined;
  color: string;
  routes: LegRoutes;
  last: boolean;
  active: boolean;
  onSelect: () => void;
  onSetLocation: (place: PlanPlace) => void;
  onSetTravelMode: SetTravelMode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [active]);

  return (
    <li ref={ref} className="scroll-mb-4 scroll-mt-[calc(42vh+5.5rem)] lg:scroll-mt-20">
      {leg && (
        <div className="ml-[13px] border-l-2 border-dotted pl-6" style={{ borderColor: color }}>
          <LegRow stop={stop} leg={leg} routes={routes} onSetTravelMode={onSetTravelMode} />
        </div>
      )}
      {/* No leg to draw (the first stop, or one not on the map), but getting here costs something. */}
      {!leg && stop.travelCost !== null && (
        <div className="flex items-center gap-1.5 py-1.5 pl-10 text-xs text-muted-foreground">
          Getting here: <TravelCost stop={stop} />
        </div>
      )}
      <div className={cn('flex gap-3 rounded-xl py-1.5', active && 'bg-muted')}>
        <div className="flex w-7 shrink-0 flex-col items-center">
          <span
            className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: color }}
          >
            {stop.number}
          </span>
          {!last && (
            <span
              className="-mb-1.5 mt-1 flex-1 border-l-2 border-dotted"
              style={{ borderColor: color }}
            />
          )}
        </div>
        <div className="min-w-0 flex-1 pb-1">
          <StopTime stop={stop} />
          <button type="button" onClick={onSelect} className="w-full text-left">
            <span className="flex items-center gap-2 font-medium">
              {stop.place.name}
              {stop.place.visitStatus === 'VISITED' && <Badge variant="secondary">Visited</Badge>}
            </span>
          </button>
          <VisitNotes stop={stop} />
          <PlaceDetails place={stop.place} onSetLocation={onSetLocation} />
        </div>
      </div>
    </li>
  );
}

interface DayCardProps {
  planId: string;
  day: ItineraryDay;
  outfits: Outfit[];
  routes: LegRoutes;
  weather: DayWeather | undefined;
  open: boolean;
  activeStopId: string | null;
  onToggle: () => void;
  onStopSelect: (stopId: string) => void;
  onSetLocation: (place: PlanPlace) => void;
  onSetTravelMode: SetTravelMode;
}

export function DayCard({
  planId,
  day,
  outfits,
  routes,
  weather,
  open,
  activeStopId,
  onToggle,
  onStopSelect,
  onSetLocation,
  onSetTravelMode,
}: DayCardProps) {
  const contentId = `day-${day.key}`;
  const directions = dayDirectionsUrl(day);
  const meters = day.legs.reduce((sum, l) => sum + (routes[l.key]?.meters ?? l.straightMeters), 0);
  const durations = day.legs.map((l) => routes[l.key]?.durationMs);
  const exact = day.legs.every((l) => routes[l.key]);
  const summary = [
    `${day.stops.length} ${day.stops.length === 1 ? 'stop' : 'stops'}`,
    day.legs.length > 0 && `${exact ? '' : 'about '}${formatDistance(meters)}`,
    durations.length > 0 &&
      durations.every((d) => d != null) &&
      `${formatDuration(durations.reduce<number>((sum, d) => sum + (d ?? 0), 0))} travel`,
    day.estimatedCost > 0 && `est. ${formatVnd(day.estimatedCost)}`,
  ].filter(Boolean);

  const lostItems = [
    ...new Set(outfits.flatMap((o) => o.items.filter((i) => i.lostOn && i.lostOn < day.key).map((i) => i.name))),
  ];

  return (
    <section className="glass rounded-3xl">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={onToggle}
          className="flex w-full items-start gap-3 rounded-3xl p-3.5 text-left transition-colors hover:bg-muted"
        >
          <span
            className="mt-0.5 h-10 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: day.stops.length > 0 ? day.color : 'var(--border)' }}
          />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold">
                {day.number ? `Day ${day.number}` : 'Outside the plan'}
              </span>
              <span className="text-sm text-muted-foreground">{format(day.date, 'EEE, MMM d')}</span>
            </span>
            {weather && <WeatherLine weather={weather} />}
            {day.stops.length > 0 ? (
              <>
                <span className="block text-xs text-muted-foreground">{summary.join(' · ')}</span>
                {!open && (
                  <span className="mt-1 line-clamp-2 text-sm">
                    {day.stops.map((s) => s.place.name).join(' → ')}
                  </span>
                )}
              </>
            ) : (
              <span className="block text-xs text-muted-foreground">Nothing planned</span>
            )}
            {!open && outfits.length > 0 && (
              <span className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
                <Shirt className="mt-px size-3.5 shrink-0" aria-hidden />
                <span className="line-clamp-1">
                  {outfits
                    .map((o) => o.occasion || sortItems(o.items).map((i) => i.name).join(', '))
                    .join(' · ')}
                </span>
              </span>
            )}
            {!open && lostItems.length > 0 && (
              <span className="mt-1 block text-xs font-medium text-warning">Lost: {lostItems.join(', ')}</span>
            )}
          </span>
          <ChevronDown
            className={cn('mt-1 size-4 shrink-0 transition-transform', open && 'rotate-180')}
          />
        </button>
      </h3>

      {open && (
        <div id={contentId} className="px-3.5 pb-3.5">
          <DayOutfits planId={planId} day={day} outfits={outfits} />
          {directions && (
            <Button
              variant="outline"
              size="sm"
              className="mb-2"
              nativeButton={false}
              render={
                <a href={directions} target="_blank" rel="noreferrer" onClick={openInSafari} />
              }
            >
              <Navigation /> Directions in Google Maps
            </Button>
          )}
          {day.stops.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ask your assistant to plan this day, or pick a time in the "Plan a time" tab.
            </p>
          ) : (
            <ol>
              {day.stops.map((stop, i) => (
                <StopRow
                  key={stop.id}
                  stop={stop}
                  leg={day.legs.find((l) => l.toStopId === stop.id)}
                  color={day.color}
                  routes={routes}
                  last={i === day.stops.length - 1}
                  active={stop.id === activeStopId}
                  onSelect={() => onStopSelect(stop.id)}
                  onSetLocation={onSetLocation}
                  onSetTravelMode={onSetTravelMode}
                />
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
