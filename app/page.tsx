import { Nav } from "@/components/hero/Nav";
import { Hero } from "@/components/hero/Hero";

export default function Home() {
  return (
    /* Nav + hero share one viewport-tall flex column so the nav's height is
       subtracted from the hero's space — the pill can never be pushed below
       the fold. svh keeps it honest under mobile browser chrome. */
    <div className="relative flex min-h-[100svh] flex-col">
      {/* The app's sky, washing down behind the nav + headline and fading into
          the light ground before the demo. Sits under the content (z-0). */}
      <div aria-hidden className="skywash" />
      <Nav />
      <main className="relative z-10 flex flex-1 flex-col">
        <Hero />
      </main>
    </div>
  );
}
