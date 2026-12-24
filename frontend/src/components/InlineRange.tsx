import { useRef, useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { errorText } from '@/lib/wardrobe';

interface InlineRangeProps {
  /** Which part is edited; the other part of both values stays as it is. */
  type: 'date' | 'time';
  start: Date;
  end: Date;
  /** What the range is for, e.g. "the trip". */
  label: string;
  /** The range as shown while it is not edited. */
  children: string;
  className?: string;
  onSave: (start: Date, end: Date) => Promise<unknown>;
}

const PATTERN = { date: 'yyyy-MM-dd', time: 'HH:mm' };

/** The original with its date or its time replaced by what the input holds. */
function withPart(type: 'date' | 'time', original: Date, value: string) {
  const next = new Date(original);
  if (type === 'date') {
    const [year, month, day] = value.split('-').map(Number);
    next.setFullYear(year, month - 1, day);
  } else {
    const [hours, minutes] = value.split(':').map(Number);
    next.setHours(hours, minutes, 0, 0);
  }
  return next;
}

/** Two dates or times edited in place: Enter, Done or leaving them saves, Escape cancels. */
export function InlineRange({ type, start, end, label, children, className, onSave }: InlineRangeProps) {
  const [draft, setDraft] = useState<{ start: string; end: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const groupRef = useRef<HTMLSpanElement>(null);
  const saving = useRef(false);

  const save = async () => {
    if (!draft || saving.current) return;
    if (!draft.start || !draft.end) {
      setError(`Choose both ${type}s`);
      return;
    }
    const nextStart = withPart(type, start, draft.start);
    const nextEnd = withPart(type, end, draft.end);
    if (type === 'date' ? draft.end < draft.start : nextEnd <= nextStart) {
      setError(type === 'date' ? 'The last day is before the first' : 'The end must be after the start');
      return;
    }
    saving.current = true;
    try {
      if (nextStart.getTime() !== start.getTime() || nextEnd.getTime() !== end.getTime()) {
        await onSave(nextStart, nextEnd);
      }
      setError(null);
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      saving.current = false;
    }
  };

  if (!draft) {
    return (
      <button
        type="button"
        aria-label={`${children}. Change the ${type}s of ${label}`}
        onClick={() => {
          setError(null);
          setDraft({ start: format(start, PATTERN[type]), end: format(end, PATTERN[type]) });
        }}
        className={cn('text-left hover:underline', className)}
      >
        {children}
      </button>
    );
  }

  const input = (part: 'start' | 'end') => (
    <input
      type={type}
      autoFocus={part === 'start'}
      aria-label={`${part === 'start' ? 'Start' : 'End'} ${type} of ${label}`}
      value={draft[part]}
      onChange={(e) => setDraft({ ...draft, [part]: e.target.value })}
      className="h-8 min-w-0 rounded-md border border-input bg-background px-1.5 text-foreground outline-none focus-visible:border-ring"
    />
  );

  return (
    <span
      ref={groupRef}
      className={cn('inline-flex max-w-full flex-wrap items-center gap-1.5', className)}
      onBlur={(e) => {
        if (!groupRef.current?.contains(e.relatedTarget)) void save();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          void save();
        }
        if (e.key === 'Escape') setDraft(null);
      }}
    >
      {input('start')}
      <span aria-hidden>-</span>
      {input('end')}
      <button
        type="button"
        onClick={() => void save()}
        className="px-1.5 py-1 font-medium text-primary-soft-foreground hover:underline"
      >
        Done
      </button>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </span>
  );
}
