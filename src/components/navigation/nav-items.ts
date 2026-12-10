import { ChartColumn, House, Megaphone, Package, Wrench, type LucideIcon } from "lucide-react";

import type { he } from "@/i18n/he";

export type NavKey = keyof Omit<typeof he.nav, "label">;

export interface NavItem {
  key: NavKey;
  href: string;
  icon: LucideIcon;
}

/** The main navigation, in display order. Shared by the bottom bar (phone) and the side bar (desktop). */
export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", href: "/", icon: House },
  { key: "repairs", href: "/repairs", icon: Wrench },
  { key: "inventory", href: "/inventory", icon: Package },
  { key: "advertising", href: "/advertising", icon: Megaphone },
  { key: "dashboard", href: "/dashboard", icon: ChartColumn },
];
