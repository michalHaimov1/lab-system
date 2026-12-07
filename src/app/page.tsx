import { he } from "@/i18n/he";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-3 px-6 py-12">
      <h1 className="text-3xl font-bold">{he.app.name}</h1>
      <p className="text-lg">{he.home.title}</p>
      <p className="text-foreground/70">{he.home.comingSoon}</p>
    </main>
  );
}
