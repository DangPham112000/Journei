import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatVnd, parseVnd } from '@/lib/money';

interface InlineCostProps {
  value: number | null | undefined;
  /** What the cost is for, e.g. "Lien Hoa Bakery". */
  label: string;
  onSave: (value: number | null) => Promise<unknown>;
}

/** An estimated cost that is edited in place: Enter or blur saves, Escape cancels, empty removes. */
export function InlineCost({ value, label, onSave }: InlineCostProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);

  const save = async () => {
    if (draft === null || cancelled.current) return;
    const next = draft.trim() ? parseVnd(draft) : null;
    if (draft.trim() && next === null) {
      setError('Write an amount such as 220000, 300k or 1.2tr');
      return;
    }
    setError(null);
    try {
      if (next !== (value ?? null)) await onSave(next);
      setDraft(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  if (draft === null) {
    return (
      <button
        type="button"
        aria-label={value == null ? `Add an estimated cost for ${label}` : undefined}
        onClick={() => {
          cancelled.current = false;
          setError(null);
          setDraft(value == null ? '' : String(value));
        }}
        className={cn('text-xs hover:underline', value == null ? 'text-muted-foreground' : 'font-medium')}
      >
        {value == null ? '+ Est. cost' : `Est. ${formatVnd(value)}`}
      </button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-xs">
      <input
        autoFocus
        inputMode="text"
        aria-label={`Estimated cost per person for ${label}, in VND`}
        placeholder="300k"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void save()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            cancelled.current = true;
            setDraft(null);
          }
        }}
        className="h-6 w-28 rounded-md border border-input bg-background px-1.5 outline-none focus-visible:border-ring"
      />
      {error && <span className="text-destructive">{error}</span>}
    </span>
  );
}
