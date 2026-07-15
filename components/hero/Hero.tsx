import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    /* Height-aware composition: the section fills the viewport column and
       distributes its three zones — headline block up top, a flexible sky
       gap, then the demo + pill grounded low — so the whole thing scales to
       any screen and the pill is always visible (never a fixed margin). */
    <section className="relative flex flex-1 flex-col overflow-hidden px-6 pb-[clamp(1.5rem,4vh,3rem)] pt-[clamp(1.75rem,4.5vh,3.75rem)] text-center">
      {/* Top: the value line. Headline over the sky — white lead with a soft
          blue glow (the app's home-view treatment), payoff in slate-blue. */}
      <div>
        <h1 className="mx-auto max-w-3xl font-serif text-5xl font-normal leading-[1.08] tracking-[-0.01em] [filter:drop-shadow(0_2px_14px_rgba(22,52,92,0.42))] sm:text-6xl md:text-7xl">
          <span className="text-white">The fastest keyboard is</span>{" "}
          <span className="text-accent">your voice.</span>
        </h1>

        {/* Plain white over the sky — no shadow, by request. It sits on the
            pale cloud band, so white here reads soft; that softness is the
            intended look. */}
        <p className="mx-auto mt-[clamp(1.25rem,2.5vh,2rem)] max-w-md text-xl font-medium text-white sm:text-2xl">
          Speak naturally. Verby writes it clean.
        </p>
      </div>

      {/* The scalable sky gap — grows on tall screens, collapses on short
          ones, so the demo always lands on the white below the sky's fade. */}
      <div className="flex-[1.7]" aria-hidden />

      {/* Bottom: the live demo + pill, sitting in the lower third of the
          light ground — where the pill really lives on a desktop
          (bottom-center, above the Dock). The nav holds the only CTA. */}
      <div>
        <HeroDemo />
      </div>

      {/* A little ground beneath the pill so it isn't jammed to the edge on
          tall screens; collapses on short ones so the pill stays visible. */}
      <div className="flex-1" aria-hidden />
    </section>
  );
}
