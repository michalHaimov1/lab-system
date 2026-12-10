import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";
import { he } from "@/i18n/he";

export const metadata: Metadata = { title: `${he.sections.advertising.title} | ${he.app.name}` };

export default function Page() {
  return <ComingSoon title={he.sections.advertising.title} />;
}
