import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { errorText } from '@/lib/wardrobe';

interface InlineTextProps {
  value: string;
  /** What the text is, for screen readers, e.g. "Colour of Rain jacket". */
  label: string;
  /** Shown when the value is empty. */
  placeholder: string;
  required?: boolean;
  inputMode?: 'text' | 'numeric';
  className?: string;
  /** Only while editing, e.g. a wider field. */
  inputClassName?: string;
  onSave: (value: string) => Promise<unknown>;
}

/** Text that is edited in place: Enter or blur saves, Escape cancels. */
export function InlineText({
  value,
  label,
  placeholder,
  required,
  inputMode = 'text',
  className,
  inputClassName,
  onSave,
}: InlineTextProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);

  const save = async () => {
    if (draft === null || cancelled.current) return;
    const next = draft.trim();
    if (required && !next) {
      setError('This cannot be empty');
      return;
    }
    try {
      if (next !== value) await onSave(next);
      setError(null);
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  if (draft === null) {
    return (
      <button
        type="button"
        aria-label={`${label}: ${value || 'none'}. Edit`}
        onClick={() => {
          cancelled.current = false;
          setError(null);
          setDraft(value);
        }}
        className={cn(
          'max-w-full break-words text-left hover:underline',
          className,
          !value && 'font-normal text-muted-foreground',
        )}
      >
        {value || placeholder}
      </button>
    );
  }

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-1">
      <input
        autoFocus
        aria-label={label}
        inputMode={inputMode}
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
        className={cn(
          'min-w-0 rounded-md border border-input bg-background px-1.5 py-0.5 outline-none focus-visible:border-ring',
          inputMode === 'numeric' ? 'w-14' : 'w-56',
          className,
          inputClassName,
        )}
      />
      {error && <span className="text-xs text-destructive">{error}</span>}
    </span>
  );
}
