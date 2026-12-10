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
        className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100"
      >
        {he.auth.logout}
      </button>
    </form>
  );
}
