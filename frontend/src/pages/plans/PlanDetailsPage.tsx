import { useParams, useNavigate } from 'react-router-dom';
import { useGetPlanQuery, useGetPlacesForPlanQuery, useGetCategoriesQuery, useCreatePlaceMutation, useGetRecommendedPlacesLazyQuery, useGetScheduledActivitiesForPlanQuery, useCreateScheduledActivityMutation, useDeleteScheduledActivityMutation, useUpdatePlaceVisitStatusMutation, useUpdateScheduledActivityMutation, useSetPlanCalendarSyncMutation, useGetCalendarConflictsLazyQuery, useSetPlaceLocationMutation, useUpdatePlanDetailsMutation, useDeletePlaceMutation } from '../../__generated__/graphql';
import type { CalendarEventFieldsFragment, PlaceLocationInput } from '../../__generated__/graphql';
import ScheduleGrid from '../../components/ScheduleGrid';
import { Loader2, Plus, ArrowLeft, ExternalLink, MapPin, CalendarCheck, CalendarPlus, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AddCategoryModal } from '../../components/AddCategoryModal';
import { ItineraryView } from '../../components/itinerary/ItineraryView';
import { ChecklistView } from '../../components/checklist/ChecklistView';
import { DisabledReason } from '../../components/DisabledReason';
import { InlineRange } from '../../components/InlineRange';
import { InlineText } from '../../components/InlineText';
import { MoreOptionsToggle } from '../../components/MoreOptions';
import { PlaceCard } from '../../components/PlaceCard';
import type { PlanPlace } from '@/lib/itinerary';
import { useMoreOptions } from '@/lib/moreOptions';
import { errorText } from '@/lib/wardrobe';
import { locatePlace } from '@/lib/placeFinder';
import { openInSafari } from '@/lib/openInSafari';

const formatRange = (start: string, end: string) =>
  `${new Date(start).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} - ${new Date(end).toLocaleTimeString([], { timeStyle: 'short' })}`;

/** Events in the user's Event Manager calendar that overlap an activity (DAN-95). */
function ConflictList({ conflicts }: { conflicts: CalendarEventFieldsFragment[] }) {
  if (conflicts.length === 0) return null;
  return (
    <div className="rounded-2xl bg-warning-soft p-3 text-sm">
      <p className="flex items-center gap-1 font-medium text-warning">
        <AlertTriangle className="w-4 h-4" /> Overlaps your calendar
      </p>
      <ul className="mt-1 flex flex-col gap-1">
        {conflicts.map((c) => (
          <li key={c.id}>
            <a href={c.url} target="_blank" rel="noreferrer" onClick={openInSafari} className="text-foreground hover:underline">
              {c.title}
            </a>{' '}
            <span className="text-muted-foreground">{formatRange(c.startTime, c.endTime)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PlanDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: planData, loading: planLoading } = useGetPlanQuery({ variables: { id: id! }, skip: !id });
  const { data: placesData, loading: placesLoading, refetch: refetchPlaces } = useGetPlacesForPlanQuery({ variables: { planId: id! }, skip: !id });
  const { data: scheduleData, refetch: refetchSchedule } = useGetScheduledActivitiesForPlanQuery({ variables: { planId: id! }, skip: !id });
  const { data: catData, refetch: refetchCategories } = useGetCategoriesQuery();

  const [getRecommendedPlaces, { data: recData, loading: recLoading }] = useGetRecommendedPlacesLazyQuery();
  const [createPlace] = useCreatePlaceMutation();
  const [updatePlaceStatus] = useUpdatePlaceVisitStatusMutation();
  const [createSchedule] = useCreateScheduledActivityMutation();
  const [deleteSchedule] = useDeleteScheduledActivityMutation();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addCatModalOpen, setAddCatModalOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const placeOptions = useMoreOptions('place');

  const [updatePlan] = useUpdatePlanDetailsMutation();
  const [deletePlace, { loading: deletingPlace }] = useDeletePlaceMutation();
  const [placeToDelete, setPlaceToDelete] = useState<PlanPlace | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [selectedDestId, setSelectedDestId] = useState('');
  const [selectedCatId, setSelectedCatId] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [notes, setNotes] = useState('');
  const [reviewLinkInput, setReviewLinkInput] = useState('');
  // Known when the place is copied from a recommendation; otherwise looked up after adding it.
  const [recLocation, setRecLocation] = useState<{ name: string; location: PlaceLocationInput } | null>(null);
  const [setPlaceLocation] = useSetPlaceLocationMutation();

  // Scheduling State
  const [selectedTimeRange, setSelectedTimeRange] = useState<{start: Date, end: Date} | null>(null);
  const [selectedPlaceIdForSchedule, setSelectedPlaceIdForSchedule] = useState<string | null>(null);
  const [confirmScheduleModalOpen, setConfirmScheduleModalOpen] = useState(false);

  // Edit/Delete Schedule Modal State
  const [editScheduleModalOpen, setEditScheduleModalOpen] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<string | null>(null);

  // Edit form state
  const [editSchedulePlaceId, setEditSchedulePlaceId] = useState<string>('');
  const [updateSchedule] = useUpdateScheduledActivityMutation();

  // Event Manager calendar (DAN-95)
  const [setCalendarSync, { loading: syncLoading }] = useSetPlanCalendarSyncMutation();
  const [syncError, setSyncError] = useState<string | null>(null);
  const [getConflicts, { data: newSlotConflicts }] = useGetCalendarConflictsLazyQuery({ fetchPolicy: 'network-only' });

  useEffect(() => {
    if (confirmScheduleModalOpen && selectedTimeRange) {
      getConflicts({
        variables: {
          startTime: selectedTimeRange.start.toISOString(),
          endTime: selectedTimeRange.end.toISOString(),
          planId: id,
        },
      });
    }
  }, [confirmScheduleModalOpen, selectedTimeRange, getConflicts, id]);

  if (planLoading || placesLoading) {
    return (
      <div className="flex justify-center mt-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const plan = planData?.plan;
  if (!plan) return <p>Plan not found</p>;

  // Group places by destination
  const placesByDest = placesData?.placesForPlan.reduce((acc, place) => {
    const destName = place.destination.name;
    if (!acc[destName]) acc[destName] = [];
    acc[destName].push(place);
    return acc;
  }, {} as Record<string, typeof placesData.placesForPlan>) || {};

  const handleAddOpen = () => {
    setAddModalOpen(true);
    setAddError(null);
    placeOptions.reset(false);
    setName('');
    if (plan.destinations.length === 1) handleDestChange(plan.destinations[0].id);
    else setSelectedDestId('');
    setSelectedCatId('');
    setPriceRange('');
    setNotes('');
    setReviewLinkInput('');
    setRecLocation(null);
  };

  const handleDestChange = (destId: string) => {
    setSelectedDestId(destId);
    if (destId) {
      getRecommendedPlaces({ variables: { destinationId: destId } });
    }
  };

  const confirmDeletePlace = async () => {
    if (!placeToDelete) return;
    setDeleteError(null);
    try {
      await deletePlace({ variables: { id: placeToDelete.id } });
      await Promise.all([refetchPlaces(), refetchSchedule()]);
      setPlaceToDelete(null);
    } catch (e) {
      setDeleteError(errorText(e));
    }
  };

  const handleCreateSubmit = async () => {
    setAddError(null);
    try {
      const location = recLocation?.name === name ? recLocation.location : null;
      const { data: created } = await createPlace({
        variables: {
          location,
          planId: plan.id,
          name,
          destinationId: selectedDestId,
          categoryId: selectedCatId,
          priceRange,
          notes,
          reviewLinks: reviewLinkInput ? [reviewLinkInput] : [],
        }
      });
      refetchPlaces();
      setAddModalOpen(false);
      const destination = plan.destinations.find(d => d.id === selectedDestId);
      if (created && !location && destination) {
        const found = await locatePlace(name, destination.name);
        if (found) {
          await setPlaceLocation({ variables: { id: created.createPlace.id, location: found.location } });
        }
      }
    } catch (e) {
      console.error(e);
      setAddError(errorText(e));
    }
  };

  const toggleVisitStatus = async (placeId: string, currentStatus: string) => {
     try {
         await updatePlaceStatus({
             variables: {
                 id: placeId,
                 visitStatus: currentStatus === 'VISITED' ? 'PLANNED' : 'VISITED'
             }
         });
         refetchPlaces();
     } catch (e) {
         console.error(e);
     }
  };

  const autofillRec = (rec: NonNullable<typeof recData>['recommendedPlaces'][0]) => {
      setName(rec.name);
      setSelectedCatId(rec.category.id);
      if (rec.priceRange) setPriceRange(rec.priceRange);
      if (rec.notes) setNotes(rec.notes);
      if (rec.location) {
        const { lat, lng, address, googlePlaceId } = rec.location;
        setRecLocation({ name: rec.name, location: { lat, lng, address, googlePlaceId } });
      }
      if (rec.reviewLinks?.length) setReviewLinkInput(rec.reviewLinks[0]);
  };

  const handleTimeRangeSelect = (start: Date, end: Date) => {
      setSelectedTimeRange({ start, end });
      if (selectedPlaceIdForSchedule) {
          setConfirmScheduleModalOpen(true);
      }
  };

  const handlePlaceSelectForSchedule = (placeId: string) => {
      setSelectedPlaceIdForSchedule(placeId);
      if (selectedTimeRange) {
          setConfirmScheduleModalOpen(true);
      }
  };

  const handleConfirmSchedule = async () => {
      if (!selectedTimeRange || !selectedPlaceIdForSchedule) return;
      try {
          await createSchedule({
              variables: {
                  placeId: selectedPlaceIdForSchedule,
                  startTime: selectedTimeRange.start.toISOString(),
                  endTime: selectedTimeRange.end.toISOString()
              }
          });
          refetchSchedule();
      } catch (e) {
          console.error(e);
      } finally {
          setConfirmScheduleModalOpen(false);
          setSelectedTimeRange(null);
          setSelectedPlaceIdForSchedule(null);
      }
  };

  const handleCancelSchedule = () => {
      setConfirmScheduleModalOpen(false);
      setSelectedTimeRange(null);
      setSelectedPlaceIdForSchedule(null);
  };

  const handleActivityClick = (activityId: string) => {
      setScheduleToEdit(activityId);
      const activity = scheduleData?.scheduledActivitiesForPlan.find(a => a.id === activityId);
      if (activity) {
          setEditSchedulePlaceId(activity.place.id);
      }
      setEditScheduleModalOpen(true);
  };

  const handleUpdateSchedule = async () => {
      if (!scheduleToEdit || !editSchedulePlaceId) return;
      try {
          await updateSchedule({
             variables: {
                 id: scheduleToEdit,
                 placeId: editSchedulePlaceId
             }
          });
          refetchSchedule();
          setEditScheduleModalOpen(false);
          setScheduleToEdit(null);
      } catch (e) {
          console.error(e);
      }
  };

  const handleDeleteSchedule = async () => {
      if (!scheduleToEdit) return;
      try {
          await deleteSchedule({ variables: { id: scheduleToEdit }});
          refetchSchedule();
          setEditScheduleModalOpen(false);
          setScheduleToEdit(null);
      } catch (e) {
          console.error(e);
      }
  };

  const handleCalendarSync = async (enabled: boolean) => {
      if (!enabled && !window.confirm('Remove this plan\'s activities from your Event Manager calendar?')) return;
      setSyncError(null);
      try {
          await setCalendarSync({ variables: { planId: plan.id, enabled } });
      } catch (e) {
          setSyncError(e instanceof Error ? e.message : String(e));
      } finally {
          refetchSchedule();
      }
  };

  const missingForPlace = [
    !selectedDestId && 'a destination',
    !selectedCatId && 'a category',
    !name.trim() && 'a name',
  ].filter((part): part is string => !!part);
  const visitsToDelete = scheduleData?.scheduledActivitiesForPlan.filter(a => a.place.id === placeToDelete?.id).length ?? 0;

  // Derive scheduled place IDs to split the bucket list in Tab 2
  const scheduledPlaceIds = new Set(scheduleData?.scheduledActivitiesForPlan.map(a => a.place.id) || []);
  const unscheduledPlaces = placesData?.placesForPlan.filter(p => !scheduledPlaceIds.has(p.id)) || [];
  const scheduledPlaces = placesData?.placesForPlan.filter(p => scheduledPlaceIds.has(p.id)) || [];

  const activities = scheduleData?.scheduledActivitiesForPlan.map(a => ({
      id: a.id,
      startTime: a.startTime,
      endTime: a.endTime,
      title: a.calendarConflicts.length > 0 ? `⚠ ${a.place.name}` : a.place.name,
  })) || [];
  const unsyncedCount = plan.calendarSync
      ? scheduleData?.scheduledActivitiesForPlan.filter(a => !a.calendarEvent).length ?? 0
      : 0;
  const conflictingCount = scheduleData?.scheduledActivitiesForPlan.filter(a => a.calendarConflicts.length > 0).length ?? 0;
  const activityToEdit = scheduleData?.scheduledActivitiesForPlan.find(a => a.id === scheduleToEdit);


  return (
    <div className="mx-auto flex h-full w-full max-w-7xl flex-col px-4 py-5 md:py-8">
      <div className="mb-4 flex items-center gap-2">
        <Button variant="ghost" size="icon-lg" aria-label="Back to my plans" onClick={() => navigate('/plans')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">
            <InlineText
              value={plan.title}
              label="Name of the plan"
              placeholder="Name"
              required
              inputClassName="w-full"
              onSave={(title) => updatePlan({ variables: { id: plan.id, title } })}
            />
          </h1>
          <InlineRange
            type="date"
            start={new Date(plan.startDate)}
            end={new Date(plan.endDate)}
            label="the trip"
            className="text-sm text-muted-foreground"
            onSave={(start, end) =>
              updatePlan({
                variables: { id: plan.id, startDate: start.toISOString(), endDate: end.toISOString() },
              })
            }
          >
            {`${new Date(plan.startDate).toLocaleDateString()} - ${new Date(plan.endDate).toLocaleDateString()}`}
          </InlineRange>
        </div>
      </div>

      <Tabs defaultValue="itinerary" className="grow flex flex-col min-h-0">
        <TabsList className="mb-3 w-full shrink-0 sm:w-fit">
          <TabsTrigger value="itinerary">
            Itinerary
          </TabsTrigger>
          <TabsTrigger value="bucket-list">
            Places to go
          </TabsTrigger>
          <TabsTrigger value="schedule">
            Plan a time
          </TabsTrigger>
          <TabsTrigger value="checklist">
            Checklist
          </TabsTrigger>
        </TabsList>

        <TabsContent value="itinerary" className="mt-0">
          <ItineraryView
            plan={plan}
            places={placesData?.placesForPlan ?? []}
            activities={scheduleData?.scheduledActivitiesForPlan ?? []}
          />
        </TabsContent>

        <TabsContent value="bucket-list" className="grow mt-0 flex flex-col min-h-0">
          <div className="flex justify-end mb-4">
             <Button onClick={handleAddOpen}><Plus /> Add place</Button>
          </div>

          <ScrollArea className="grow min-h-0 sm:pr-4">
            {Object.entries(placesByDest).length === 0 ? (
               <p className="text-muted-foreground text-center mt-8">Your bucket list is empty. Add some places!</p>
            ) : (
               Object.entries(placesByDest).map(([destName, places]) => (
                 <div key={destName} className="mb-8">
                   <div className="flex items-center gap-2 mb-4">
                     <MapPin className="text-primary w-5 h-5" />
                     <h2 className="text-lg font-semibold">{destName}</h2>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     {places.map(place => (
                        <PlaceCard
                          key={place.id}
                          place={place}
                          onToggleVisited={() => toggleVisitStatus(place.id, place.visitStatus)}
                          onDelete={() => {
                            setDeleteError(null);
                            setPlaceToDelete(place);
                          }}
                        />
                     ))}
                   </div>
                 </div>
               ))
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="schedule" className="grow mt-0 flex flex-col md:flex-row gap-4 min-h-[500px]">
          <div className="grow md:w-2/3 h-full min-h-[400px] flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-sm shrink-0">
                {plan.calendarSync ? (
                  <>
                    <Badge variant="secondary" className="gap-1"><CalendarCheck className="w-3 h-3" /> On your Event Manager calendar</Badge>
                    {unsyncedCount > 0 && (
                      <>
                        <span className="text-muted-foreground">{unsyncedCount} not on the calendar yet</span>
                        <Button size="sm" variant="outline" disabled={syncLoading} onClick={() => handleCalendarSync(true)}>Sync now</Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" disabled={syncLoading} onClick={() => handleCalendarSync(false)}>Turn off</Button>
                  </>
                ) : (
                  <Button size="sm" variant="outline" disabled={syncLoading} onClick={() => handleCalendarSync(true)}>
                    <CalendarPlus /> Show on Event Manager calendar
                  </Button>
                )}
                {syncLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {conflictingCount > 0 && (
                  <span className="flex items-center gap-1 text-warning">
                    <AlertTriangle className="w-4 h-4" /> {conflictingCount} {conflictingCount === 1 ? 'activity overlaps' : 'activities overlap'} other events
                  </span>
                )}
                {syncError && <span className="text-destructive">{syncError}</span>}
              </div>
              <div className="grow min-h-0">
              <ScheduleGrid
                 startDate={plan.startDate}
                 endDate={plan.endDate}
                 activities={activities}
                 onTimeRangeSelect={handleTimeRangeSelect}
                 onActivityClick={handleActivityClick}
                 selectedRange={selectedTimeRange}
              />
              </div>
          </div>
          <div className="md:w-1/3 w-full flex flex-col gap-4 h-full">
              <Card className="grow flex flex-col overflow-hidden">
                 <CardContent className="flex flex-col h-full">
                    <h3 className="font-semibold mb-3 shrink-0">Select Place</h3>
                    <ScrollArea className="grow pr-3">
                       {unscheduledPlaces.length === 0 && scheduledPlaces.length === 0 && (
                          <p className="text-sm text-muted-foreground text-center">No places in your bucket list.</p>
                       )}

                       {unscheduledPlaces.length > 0 && (
                          <div className="mb-6 flex flex-col gap-2">
                             {unscheduledPlaces.map(p => (
                                <Card
                                   key={p.id}
                                   className={cn("cursor-pointer rounded-2xl py-3 transition-colors hover:bg-card", selectedPlaceIdForSchedule === p.id && "border-primary bg-primary-soft")}
                                   onClick={() => handlePlaceSelectForSchedule(p.id)}
                                >
                                   <CardContent className="text-sm">
                                      <div className="font-medium">{p.name}</div>
                                      <div className="text-xs text-muted-foreground">{p.destination.name}</div>
                                   </CardContent>
                                </Card>
                             ))}
                          </div>
                       )}

                       {scheduledPlaces.length > 0 && (
                          <div>
                             <h4 className="text-sm font-medium text-muted-foreground mb-2 pb-1 border-b">Planned Places</h4>
                             <div className="flex flex-col gap-2">
                               {scheduledPlaces.map(p => (
                                  <Card
                                     key={p.id}
                                     className={cn("cursor-pointer rounded-2xl py-3 opacity-70 transition-colors hover:bg-card", selectedPlaceIdForSchedule === p.id && "border-primary bg-primary-soft opacity-100")}
                                     onClick={() => handlePlaceSelectForSchedule(p.id)}
                                  >
                                     <CardContent className="text-sm">
                                        <div className="font-medium">{p.name}</div>
                                        <div className="text-xs text-muted-foreground">{p.destination.name}</div>
                                     </CardContent>
                                  </Card>
                               ))}
                             </div>
                          </div>
                       )}
                    </ScrollArea>
                 </CardContent>
              </Card>
          </div>
        </TabsContent>

        <TabsContent value="checklist" className="mt-0">
          <ChecklistView plan={plan} />
        </TabsContent>
      </Tabs>

      <Dialog open={addModalOpen} onOpenChange={(o) => !o && setAddModalOpen(false)}>
        <DialogContent className="sm:max-w-[800px] h-[90dvh] sm:h-[80vh] flex flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="shrink-0 p-5">
            <DialogTitle>Add a place</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col md:flex-row grow min-h-0 border-t">
              <ScrollArea className="min-h-0 flex-3 px-5 py-4 md:flex-1 md:border-r">
                <div className="flex flex-col gap-4 pr-2 pb-4">
                  <div className="grid gap-2">
                    <Label>Destination</Label>
                    <Select items={plan.destinations.map(d => ({ value: d.id, label: d.name }))} value={selectedDestId} onValueChange={(val) => val && handleDestChange(val)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                      <SelectContent>
                         {plan.destinations.map(d => (
                            <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                         ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label>Category</Label>
                    <div className="flex gap-2">
                      <Select items={catData?.categories.map(c => ({ value: c.id, label: c.name })) ?? []} value={selectedCatId} onValueChange={(val) => val && setSelectedCatId(val)}>
                        <SelectTrigger className="grow">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {catData?.categories.map(c => (
                              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setAddCatModalOpen(true)}><Plus className="w-4 h-4"/></Button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label>Name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} />
                  </div>

                  <MoreOptionsToggle
                    open={placeOptions.open}
                    onOpenChange={placeOptions.setOpen}
                    onPick={placeOptions.reveal}
                    items={[
                      { key: 'price', label: priceRange, field: 'place-price', hint: 'Change the price range' },
                      { key: 'notes', label: notes, field: 'place-notes', hint: 'Change the notes' },
                      { key: 'link', label: reviewLinkInput && 'review link', field: 'place-link', hint: 'Change the review link' },
                    ].filter((item) => item.label)}
                  />

                  {placeOptions.open && (<>
                  <div className="grid gap-2">
                    <Label htmlFor="place-price">Price Range</Label>
                    <Input id="place-price" placeholder="e.g. 50k - 100k VND" value={priceRange} onChange={e => setPriceRange(e.target.value)} />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="place-notes">Notes</Label>
                    <Textarea id="place-notes" value={notes} onChange={e => setNotes(e.target.value)} />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="place-link">Review Link</Label>
                    <Input id="place-link" value={reviewLinkInput} onChange={e => setReviewLinkInput(e.target.value)} />
                  </div>
                  </>)}
                </div>
              </ScrollArea>

              <div className="flex-2 bg-muted flex flex-col min-h-0 md:flex-1">
                 <div className="p-4 border-b shrink-0 font-semibold text-sm ">
                    Recommendations
                 </div>
                 <ScrollArea className="min-h-0 grow p-4">
                    {!selectedDestId ? (
                       <p className="text-sm text-muted-foreground text-center mt-4">Select a destination to see recommendations</p>
                    ) : recLoading ? (
                       <div className="flex justify-center mt-4"><Loader2 className="w-5 h-5 animate-spin" /></div>
                    ) : recData?.recommendedPlaces.length === 0 ? (
                       <p className="text-sm text-muted-foreground text-center mt-4">No recommendations found for this destination.</p>
                    ) : (
                       <div className="flex flex-col gap-2">
                         {recData?.recommendedPlaces.map(rec => (
                            <Card key={rec.id} className="cursor-pointer rounded-2xl py-3 transition-colors hover:bg-card" onClick={() => autofillRec(rec)}>
                              <CardContent className="text-sm flex justify-between items-center">
                                 <div>
                                   <div className="font-semibold">{rec.name}</div>
                                   <div className="text-muted-foreground text-xs">{rec.category.name}</div>
                                 </div>
                                 <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">Autofill</Button>
                              </CardContent>
                            </Card>
                         ))}
                       </div>
                    )}
                 </ScrollArea>
              </div>
          </div>
          <DialogFooter className="mx-0 mb-0 shrink-0">
            {addError && <p className="self-center text-sm text-destructive sm:mr-auto">{addError}</p>}
            <div className="flex gap-2 w-full sm:w-auto sm:justify-end">
              <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setAddModalOpen(false)}>Cancel</Button>
              <DisabledReason
                className="flex flex-1 *:grow sm:flex-none"
                reason={missingForPlace.length > 0 && `Still needed: ${missingForPlace.join(', ')}.`}
              >
                <Button className="flex-1 sm:flex-none" onClick={handleCreateSubmit} disabled={missingForPlace.length > 0}>Add place</Button>
              </DisabledReason>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!placeToDelete} onOpenChange={(o) => !o && setPlaceToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {placeToDelete?.name}?</DialogTitle>
            <DialogDescription>
              {visitsToDelete > 0 && `Its ${visitsToDelete === 1 ? 'visit' : `${visitsToDelete} visits`} in the itinerary ${visitsToDelete === 1 ? 'is' : 'are'} deleted too. `}
              This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteError && <p className="text-sm text-destructive">{deleteError}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlaceToDelete(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deletingPlace} onClick={() => void confirmDeletePlace()}>
              {deletingPlace ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmScheduleModalOpen} onOpenChange={(o) => !o && handleCancelSchedule()}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Schedule</DialogTitle>
          </DialogHeader>
          <div className="py-4">
             <p className="text-sm mb-2">You are scheduling:</p>
             <p className="font-medium">{placesData?.placesForPlan.find(p => p.id === selectedPlaceIdForSchedule)?.name}</p>
             <p className="text-sm text-muted-foreground mt-2">Time:</p>
             <p className="font-medium">
               {selectedTimeRange && `${selectedTimeRange.start.toLocaleString()} - ${selectedTimeRange.end.toLocaleTimeString()}`}
             </p>
             <div className="mt-4">
               <ConflictList conflicts={newSlotConflicts?.calendarConflicts ?? []} />
             </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelSchedule}>Cancel</Button>
            <Button onClick={handleConfirmSchedule}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editScheduleModalOpen} onOpenChange={(o) => !o && setEditScheduleModalOpen(false)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Edit Scheduled Activity</DialogTitle>
          </DialogHeader>
          <div className="py-4 flex flex-col gap-4">
             {activityToEdit && (
               <div className="flex flex-col gap-2 text-sm">
                 <p className="text-muted-foreground">{formatRange(activityToEdit.startTime, activityToEdit.endTime)}</p>
                 {activityToEdit.calendarEvent && (
                   <a href={activityToEdit.calendarEvent.url} target="_blank" rel="noreferrer" onClick={openInSafari} className="flex items-center text-primary-soft-foreground hover:underline">
                     Open in Event Manager <ExternalLink className="w-3 h-3 ml-1" />
                   </a>
                 )}
                 <ConflictList conflicts={activityToEdit.calendarConflicts} />
               </div>
             )}
             <div className="grid gap-2">
                <Label>Change Place</Label>
                <Select items={placesData?.placesForPlan.map(p => ({ value: p.id, label: p.name })) ?? []} value={editSchedulePlaceId} onValueChange={(val) => val && setEditSchedulePlaceId(val)}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a new place" />
                    </SelectTrigger>
                    <SelectContent>
                        {placesData?.placesForPlan.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
             </div>
             <Button variant="outline" onClick={handleUpdateSchedule}>Save Changes</Button>

             <div className="mt-4 pt-4 border-t">
               <p className="text-sm mb-2 text-muted-foreground">Or remove this activity entirely:</p>
               <Button variant="destructive" className="w-full" onClick={handleDeleteSchedule}>Delete Activity</Button>
             </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditScheduleModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AddCategoryModal
        open={addCatModalOpen}
        onClose={() => setAddCatModalOpen(false)}
        onSuccess={(id) => {
            refetchCategories();
            setSelectedCatId(id);
        }}
      />
    </div>
  );
}
