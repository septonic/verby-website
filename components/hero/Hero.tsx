import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-10 pb-16 text-center sm:pt-14">
      {/* Headline sits over the sky: the lead is white with a soft blue glow
          (the app's own home-view treatment), the payoff stays slate-blue. */}
      <h1 className="mx-auto max-w-3xl font-serif text-5xl font-normal leading-[1.08] tracking-[-0.01em] [filter:drop-shadow(0_2px_14px_rgba(22,52,92,0.42))] sm:text-6xl md:text-7xl">
        <span className="text-white">The fastest keyboard is</span>{" "}
        <span className="text-accent">your voice.</span>
      </h1>

      {/* Plain white over the sky — no shadow, by request. It sits on the
          pale cloud band (bg luminance ~193), so white here is low-contrast
          (~1.3:1) and reads soft; that softness is the intended look. */}
      <p className="mx-auto mt-8 max-w-md text-xl font-medium text-white sm:text-2xl">
        Speak naturally. Verby writes it clean.
      </p>

      {/* The demo: live typing on the light ground well below the sky's fade,
          with the pill beneath — where it really sits on a desktop
          (bottom-center, above the Dock). The pill now carries the bottom of
          the hero; there is no separate download button here (the nav CTA is
          the single one). */}
      <div className="mx-auto mt-64 max-w-2xl">
        <HeroDemo />
      </div>
    </section>
  );
}
