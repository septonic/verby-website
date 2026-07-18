import { Nav } from "@/components/hero/Nav";
import { Hero } from "@/components/hero/Hero";
import { SpeedProof } from "@/components/speed/SpeedProof";
import { KeyboardShowcase } from "@/components/keyboard/KeyboardShowcase";

export default function Home() {
  return (
    <>
      {/* The nav is now a page-level FIXED pill (see components/hero/Nav.tsx):
          it floats over every snap section and morphs as you scroll past the
          hero. Rendered once, above everything. */}
      <Nav />

      {/* Hero: the pill is expanded over the sky here; once scrolled past it
          (see Nav.tsx's scroll check) the pill compacts over the light
          sections below. */}
      <div className="snap-start relative flex min-h-[100svh] flex-col">
        {/* The app's sky, washing down behind the headline and fading into the
            light ground before the demo. Sits under content (z-0). */}
        <div aria-hidden className="skywash" />
        {/* Reserve the fixed nav's footprint (top inset + pill height) so the
            hero's headline sits exactly where it did when the nav was in flow —
            the pill now floats over this spacer in the same spot. */}
        <div aria-hidden className="h-16 shrink-0 sm:h-[4.25rem]" />
        <main className="relative z-10 flex flex-1 flex-col">
          <Hero />
        </main>
      </div>

      {/* Section 2 — the speed proof. Flows directly below the 100svh hero, so
          it's the first thing a visitor meets on scroll. */}
      <SpeedProof />

      {/* Section 3 — the trigger key: one shortcut wakes Verby anywhere. */}
      <KeyboardShowcase />
    </>
  );
}
