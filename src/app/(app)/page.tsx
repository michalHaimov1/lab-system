import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { NAV_ITEMS, type NavItem, type NavKey } from "@/components/navigation/nav-items";
import { he } from "@/i18n/he";
import { formatLongDate, greetingFor } from "@/i18n/format";
import { container } from "@/server/container";
import { getCurrentUser } from "@/server/auth";

type SectionKey = Exclude<NavKey, "home">;
const isSection = (item: NavItem): item is NavItem & { key: SectionKey } => item.key !== "home";
const SECTIONS = NAV_ITEMS.filter(isSection);

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<GreetingSkeleton />}>
        <Greeting />
      </Suspense>

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="sr-only">
          {he.home.sectionsHeading}
        </h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SECTIONS.map(({ key, href, icon: Icon }) => (
            <li key={key}>
              <Link
                href={href}
                className="group flex h-full flex-col gap-1 rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-gold sm:p-5"
              >
                <span className="mb-2 flex size-11 items-center justify-center rounded-xl bg-brand text-gold">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="flex items-center justify-between gap-1 font-bold text-brand">
                  {he.sections[key].title}
                  <ChevronLeft
                    aria-hidden
                    className="size-4 text-gold opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </span>
                <span className="text-sm text-muted">{he.sections[key].description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Personal greeting by the time of day in Israel. Reads the session, so it streams in. */
async function Greeting() {
  const user = await getCurrentUser();
  const now = container.clock.now();

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">
        {greetingFor(now)}
        {user ? `, ${user.displayName}` : ""}
      </h1>
      <p className="mt-1 text-sm text-muted">{formatLongDate(now)}</p>
      <div className="mt-3 h-[3px] w-12 rounded-full bg-gold" />
    </div>
  );
}

function GreetingSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      <div className="h-4 w-36 animate-pulse rounded bg-line" />
    </div>
  );
}
