import { NavLink } from 'react-router-dom';
import { CalendarRange, Shirt } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  { to: '/plans', label: 'My plans', Icon: CalendarRange },
  { to: '/wardrobe', label: 'Wardrobe', Icon: Shirt },
];

/** The app's pages as a segmented control; only icons on a phone. */
export const NavLinks = () => (
  <nav className="flex items-center gap-0.5 rounded-full bg-muted p-1">
    {LINKS.map(({ to, label, Icon }) => (
      <NavLink
        key={to}
        to={to}
        aria-label={label}
        className={({ isActive }) =>
          cn(
            'flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors',
            isActive ? 'glass-thumb text-foreground' : 'text-muted-foreground hover:text-foreground',
          )
        }
      >
        <Icon className="size-4" />
        <span className="hidden sm:inline">{label}</span>
      </NavLink>
    ))}
  </nav>
);
