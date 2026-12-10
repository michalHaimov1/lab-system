import { Suspense } from "react";

import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { BottomNav, SideNav } from "@/components/navigation/main-nav";
import { he } from "@/i18n/he";
import { getCurrentUser } from "@/server/auth";

/** Frame of every signed-in page: header, side bar (desktop) or bottom bar (phone). */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-3 md:py-5">
        <Brand />
        <Suspense fallback={<div className="size-9" />}>
          <UserMenu />
        </Suspense>
      </header>

      <div className="flex flex-1 gap-8">
        <SideNav />
        <main className="min-w-0 flex-1 pt-2 pb-28 md:pb-10">{children}</main>
      </div>

      <BottomNav />
    </div>
  );
}

/** Reads the session, so it streams in behind the Suspense boundary. */
async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="flex items-center gap-1">
      <span
        title={he.auth.accountOf(user.displayName)}
        className="flex size-9 items-center justify-center rounded-full bg-brand font-bold text-gold"
      >
        <span aria-hidden>{user.displayName.charAt(0)}</span>
        <span className="sr-only">{he.auth.accountOf(user.displayName)}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
