import { useGetMyPlansQuery, useCreatePlanMutation, useGetDestinationsQuery, useDeletePlanMutation } from '../../__generated__/graphql';
import PlanCard from '../../components/PlanCard';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddDestinationModal } from '../../components/AddDestinationModal';

export default function ManagePlansPage() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useGetMyPlansQuery();
  const { data: destData, refetch: refetchDestinations } = useGetDestinationsQuery();

  const [createPlan] = useCreatePlanMutation();
  const [deletePlan] = useDeletePlanMutation();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<string | null>(null);

  const [addDestModalOpen, setAddDestModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);
  const [errors, setErrors] = useState<{title?: string, destination?: string, startDate?: string, endDate?: string}>({});

  if (loading) {
    return (
      <div className="flex justify-center mt-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (error) return <p className="text-destructive">Error loading your plans</p>;

  const handleCreateOpen = () => setCreateModalOpen(true);
  const handleCreateClose = () => {
    setCreateModalOpen(false);
    setTitle('');
    setStartDate(undefined);
    setEndDate(undefined);
    setSelectedDestinations([]);
    setErrors({});
  };

  const handleCreateSubmit = async () => {
    const newErrors: {title?: string, destination?: string, startDate?: string, endDate?: string} = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (selectedDestinations.length === 0) newErrors.destination = 'Destination is required';
    if (!startDate) newErrors.startDate = 'Start date is required';
    if (!endDate) newErrors.endDate = 'End date is required';

    if (startDate && endDate && endDate < startDate) {
      newErrors.endDate = 'End date must be after or equal to start date';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!startDate || !endDate) return;

    try {
      const res = await createPlan({
        variables: {
          title,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          destinationIds: selectedDestinations,
        }
      });
      refetch();
      handleCreateClose();
      if (res.data?.createPlan) {
         navigate(`/plans/${res.data.createPlan.id}`);
      }
    } catch (e) {
      console.error('Failed to create plan', e);
    }
  };

  const handleDeleteClick = (id: string) => {
    setPlanToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (planToDelete) {
      try {
        await deletePlan({ variables: { id: planToDelete } });
        refetch();
      } catch (e) {
        console.error('Failed to delete plan', e);
      } finally {
        setDeleteModalOpen(false);
        setPlanToDelete(null);
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setPlanToDelete(null);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 md:py-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">My plans</h1>
        <Button size="lg" className="px-4" onClick={handleCreateOpen}>
          <Plus /> Create plan
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {data?.myPlans.map((plan) => (
          <div key={plan.id} className="relative group">
            <PlanCard
              plan={plan}
              onClick={() => navigate(`/plans/${plan.id}`)}
            />
            <div className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Button size="icon" variant="destructive" aria-label={`Delete ${plan.title}`} onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick(plan.id);
              }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {(!data?.myPlans || data.myPlans.length === 0) && (
        <div className="glass flex flex-col items-center gap-2 rounded-3xl px-6 py-12 text-center">
          <h2 className="font-semibold">No plans yet</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Ask your assistant, for example "Plan 3 days in Da Nang", or create a plan yourself.
          </p>
        </div>
      )}

      <Dialog open={createModalOpen} onOpenChange={(open) => !open && handleCreateClose()}>
        <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create plan</DialogTitle>
            <DialogDescription>Plan your next journey.</DialogDescription>
          </DialogHeader>
          <div className="-mx-1 min-h-0 overflow-y-auto px-1">
                <div className="grid gap-4 py-1">
                  <div className="grid gap-2">
                    <Label htmlFor="title" className={errors.title ? "text-destructive" : ""}>Title</Label>
                    <Input id="title" value={title} onChange={e => { setTitle(e.target.value); setErrors(prev => ({...prev, title: undefined})); }} placeholder="e.g. Summer in Da Lat" aria-invalid={!!errors.title} className={errors.title ? "border-destructive focus-visible:ring-destructive/50" : ""} />
                    {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                  </div>

                  <div className="grid gap-2">
                    <Label className={errors.destination ? "text-destructive" : ""}>Destination (Primary)</Label>
                    <div className="flex gap-2">
                      <Select
                        value={selectedDestinations[0] || ''}
                        onValueChange={(val) => {
                          if (val) {
                            setSelectedDestinations([val]);
                            setErrors(prev => ({...prev, destination: undefined}));
                          }
                        }}
                      >
                        <SelectTrigger className={cn("grow", errors.destination && "border-destructive ring-destructive/20")}>
                          <SelectValue placeholder="Select a destination" className={cn(!selectedDestinations[0] && "text-muted-foreground")}>
                            {selectedDestinations[0] ? destData?.destinations.find(d => d.id === selectedDestinations[0])?.name : "Select a destination"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {destData?.destinations.map(d => (
                              <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setAddDestModalOpen(true)}><Plus className="w-4 h-4"/></Button>
                    </div>
                    <p className="text-xs text-muted-foreground">You can add more destinations later.</p>
                    {errors.destination && <p className="text-sm text-destructive">{errors.destination}</p>}
                  </div>

                  <div className="grid gap-2">
                    <Label className={errors.startDate ? "text-destructive" : ""}>Start Date</Label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <input
                        type="datetime-local"
                        className={cn(
                          "flex h-9 w-full rounded-xl border border-input bg-transparent py-1 pr-3 pl-9 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30",
                          !startDate && "text-muted-foreground",
                          errors.startDate && "border-destructive focus-visible:ring-destructive/50"
                        )}
                        value={startDate ? new Date(startDate.getTime() - startDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                        onChange={(e) => {
                          setStartDate(e.target.value ? new Date(e.target.value) : undefined);
                          setErrors(prev => ({...prev, startDate: undefined}));
                        }}
                      />
                    </div>
                    {errors.startDate && <p className="text-sm text-destructive">{errors.startDate}</p>}
                  </div>

                  <div className="grid gap-2">
                    <Label className={errors.endDate ? "text-destructive" : ""}>End Date</Label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <input
                        type="datetime-local"
                        min={startDate ? new Date(startDate.getTime() - startDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : undefined}
                        className={cn(
                          "flex h-9 w-full rounded-xl border border-input bg-transparent py-1 pr-3 pl-9 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30",
                          !endDate && "text-muted-foreground",
                          errors.endDate && "border-destructive focus-visible:ring-destructive/50"
                        )}
                        value={endDate ? new Date(endDate.getTime() - endDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                        onChange={(e) => {
                          setEndDate(e.target.value ? new Date(e.target.value) : undefined);
                          setErrors(prev => ({...prev, endDate: undefined}));
                        }}
                      />
                    </div>
                    {errors.endDate && <p className="text-sm text-destructive">{errors.endDate}</p>}
                  </div>
                </div>
          </div>
          <DialogFooter>
            <div className="flex gap-2 w-full sm:w-auto sm:justify-end">
              <Button variant="outline" className="flex-1 sm:flex-none" onClick={handleCreateClose}>Cancel</Button>
              <Button className="flex-1 sm:flex-none" onClick={handleCreateSubmit}>Create</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteModalOpen} onOpenChange={(open) => !open && handleCancelDelete()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this plan?</DialogTitle>
            <DialogDescription>All its places and schedules are lost. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="flex-1 sm:flex-none" onClick={handleCancelDelete}>Cancel</Button>
            <Button variant="destructive" className="flex-1 sm:flex-none" onClick={handleConfirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AddDestinationModal
        open={addDestModalOpen}
        onClose={() => setAddDestModalOpen(false)}
        onSuccess={(id) => {
            refetchDestinations();
            setSelectedDestinations([id]);
        }}
      />
    </div>
  );
}
