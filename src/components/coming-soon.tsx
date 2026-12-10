import { Hammer } from "lucide-react";
import Link from "next/link";

import { he } from "@/i18n/he";

/** Placeholder for an area that is planned but not built yet. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">{title}</h1>
      <div className="h-[3px] w-12 rounded-full bg-gold" />
      <div className="flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-gold">
          <Hammer aria-hidden className="size-6" />
        </span>
        <p className="text-muted">{he.comingSoon.text}</p>
      </div>
      <Link href="/" className="font-medium text-brand underline underline-offset-4 hover:text-brand-hover">
        {he.comingSoon.backHome}
      </Link>
    </section>
  );
}
