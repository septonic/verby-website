import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-28 text-center sm:pt-24">
      {/* Headline sits over the sky: the lead is white with a soft blue glow
          (the app's own home-view treatment), the payoff stays slate-blue. */}
      <h1 className="mx-auto max-w-3xl font-serif text-5xl font-normal leading-[1.08] tracking-[-0.01em] [filter:drop-shadow(0_2px_14px_rgba(22,52,92,0.42))] sm:text-6xl md:text-7xl">
        <span className="text-white">The fastest keyboard is</span>{" "}
        <span className="text-accent">your voice.</span>
      </h1>

      {/* White over the sky. Plain white maxes at ~1.3:1 contrast on this
          bright sky, so a dedicated dark shadow — a tight crisp edge plus a
          soft halo — carries the legibility (the shadow, not the background). */}
      <p className="mx-auto mt-8 max-w-md text-lg font-medium text-white [text-shadow:0_1px_1px_rgba(10,22,50,0.85),0_1px_4px_rgba(10,22,50,0.6),0_2px_12px_rgba(10,22,50,0.4)] sm:text-xl">
        Speak naturally. Verby writes it clean.
      </p>

      {/* The demo: live typing on the light ground well below the sky's fade,
          with the pill beneath — where it really sits on a desktop
          (bottom-center, above the Dock). The pill now carries the bottom of
          the hero; there is no separate download button here (the nav CTA is
          the single one). */}
      <div className="mx-auto mt-32 max-w-2xl">
        <HeroDemo />
      </div>
    </section>
  );
}
