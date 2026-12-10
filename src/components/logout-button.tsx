import { LogOut } from "lucide-react";

import { he } from "@/i18n/he";
import { signOut } from "@/server/auth";

export function LogoutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
    >
      <button
        type="submit"
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted transition-colors hover:bg-white hover:text-brand"
      >
        <LogOut aria-hidden className="size-5 rtl:-scale-x-100" />
        <span className="max-sm:sr-only">{he.auth.logout}</span>
      </button>
    </form>
  );
}
