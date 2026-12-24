import { Link } from 'react-router-dom';

/** App name with a small mark: a route between two stops. Same drawing as public/favicon.svg. */
export function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
      <span className="glass-primary flex size-8 shrink-0 items-center justify-center rounded-xl text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
          <path
            d="M6.5 18H14a3.25 3.25 0 0 0 0-6.5h-4A3.25 3.25 0 0 1 10 5h7.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="6" cy="18" r="2.75" fill="currentColor" />
          <circle cx="18" cy="5" r="2.75" fill="currentColor" />
        </svg>
      </span>
      <span className="text-lg whitespace-nowrap">Journey Planner</span>
    </Link>
  );
}
