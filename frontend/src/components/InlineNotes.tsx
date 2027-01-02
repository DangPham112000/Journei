import { useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { errorText } from '@/lib/wardrobe';
import { LinkedText } from './LinkedText';

interface InlineNotesProps {
  value: string;
  /** What the notes are about, e.g. "Night Market". */
  label: string;
  /** Text of the button that adds notes when there are none. */
  addLabel?: string;
  onSave: (value: string) => Promise<unknown>;
}

/**
 * Notes of several lines edited in place: leaving the field saves, Escape cancels. The notes may
 * hold links, so a button next to them starts the edit instead of a click on the text.
 */
export function InlineNotes({ value, label, addLabel = 'Notes', onSave }: InlineNotesProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);

  const edit = () => {
    cancelled.current = false;
    setError(null);
    setDraft(value);
  };

  const save = async () => {
    if (draft === null || cancelled.current) return;
    const next = draft.trim();
    try {
      if (next !== value) await onSave(next);
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  if (draft !== null) {
    return (
      <div className="flex flex-col gap-1">
        <Textarea
          autoFocus
          aria-label={`Notes about ${label}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void save()}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              cancelled.current = true;
              setDraft(null);
            }
          }}
        />
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
    );
  }

  if (!value) {
    return (
      <button
        type="button"
        aria-label={`Add notes about ${label}`}
        onClick={edit}
        className="self-start text-xs text-muted-foreground hover:underline"
      >
        + {addLabel}
      </button>
    );
  }

  return (
    <div className="flex items-start gap-1">
      <div className="min-w-0 flex-1 text-sm break-words whitespace-pre-line text-foreground/85">
        <LinkedText text={value} />
      </div>
      <button
        type="button"
        aria-label={`Edit notes about ${label}`}
        onClick={edit}
        className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Pencil className="size-3.5" />
      </button>
    </div>
  );
}
