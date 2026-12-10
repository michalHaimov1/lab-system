import { Suspense } from "react";

import { he } from "@/i18n/he";
import { getCurrentUser } from "@/server/auth";

import { LogoutButton } from "./logout-button";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <Suspense fallback={<p className="text-stone-500">{he.common.loading}</p>}>
        <UserBar />
      </Suspense>
      <div className="flex flex-1 flex-col justify-center gap-3">
        <h1 className="text-3xl font-bold">{he.app.name}</h1>
        <p className="text-stone-600">{he.home.comingSoon}</p>
      </div>
    </main>
  );
}

/** Reads the session, so it streams in behind the Suspense boundary. */
async function UserBar() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-lg">
        {he.home.greeting}, {user.displayName}
      </p>
      <LogoutButton />
    </div>
  );
}
