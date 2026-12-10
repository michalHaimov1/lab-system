"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { he } from "@/i18n/he";

import { isActivePath } from "./is-active-path";
import { NAV_ITEMS } from "./nav-items";

/** Bottom bar on phones. Fixed to the bottom, above the phone's home indicator. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label={he.nav.label}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex max-w-md justify-around px-1 pt-1.5 pb-2">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = isActivePath(href, pathname);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-xs transition-colors ${
                  active ? "bg-gold-soft font-bold text-brand" : "text-muted hover:text-brand"
                }`}
              >
                <Icon aria-hidden className="size-6" strokeWidth={active ? 2.25 : 1.75} />
                {he.nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Side bar on tablets and computers (on the right, the start side in RTL). */
export function SideNav() {
  const pathname = usePathname();

  return (
    <nav aria-label={he.nav.label} className="hidden w-56 shrink-0 md:block">
      <ul className="sticky top-6 flex flex-col gap-1">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = isActivePath(href, pathname);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                  active ? "bg-gold-soft font-bold text-brand" : "text-muted hover:bg-white hover:text-brand"
                }`}
              >
                <Icon aria-hidden className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {he.nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
