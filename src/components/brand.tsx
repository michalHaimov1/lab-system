import Image from "next/image";
import Link from "next/link";

import { he } from "@/i18n/he";

/** Logo and lab name; links to the home page. */
export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-xl">
      <Image src="/logo.png" alt={he.app.logoAlt} width={48} height={48} priority className="size-12" />
      <span className="text-lg font-extrabold text-brand">{he.app.name}</span>
    </Link>
  );
}
