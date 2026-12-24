import { Outlet } from 'react-router-dom';
import { SignOutButton, UserButton } from '@clerk/react';
import { useMeQuery } from '../__generated__/graphql';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Brand } from '../components/Brand';
import { NavLinks } from '../components/NavLinks';

export default function MainLayout() {
  const { data, loading, error } = useMeQuery();

  if (loading) {
    return (
      <div className="h-dvh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Signed in with Clerk, but the backend could not resolve the account.
  if (error || !data?.me) {
    return (
      <div className="h-dvh flex flex-col items-center justify-center gap-4 p-4 text-center">
        <p className="text-sm text-muted-foreground">
          We couldn't load your account. Please try signing in again.
        </p>
        <SignOutButton>
          <Button variant="outline">Sign out</Button>
        </SignOutButton>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="glass-strong sticky top-0 z-30 rounded-none pt-[env(safe-area-inset-top)] border-x-0 border-t-0">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4">
          <Brand />
          <div className="flex items-center gap-3">
            <NavLinks />
            <UserButton />
          </div>
        </div>
      </header>
      <main className="relative flex w-full grow flex-col pb-[env(safe-area-inset-bottom)]">
        <Outlet />
      </main>
    </div>
  );
}
