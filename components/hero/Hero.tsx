import { DownloadButton } from "./DownloadButton";
import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    /* Height-aware composition: the section fills the viewport column — the
       headline block sits up top over the sky, and the lower stage (HeroDemo)
       takes the rest, placing the typed demo ~68% down and the pill on the
       floor — so the whole thing scales to any screen and the pill is always
       visible (never a fixed margin). */
    <section className="relative flex flex-1 flex-col overflow-hidden px-6 pb-[clamp(1.5rem,4vh,3rem)] pt-[clamp(1.75rem,4.5vh,3.75rem)] text-center">
      {/* Top: the value line. Headline over the sky — white lead with a soft
          blue glow (the app's home-view treatment), payoff in slate-blue.
          Nudged down a touch from the very top so it sits a little lower on
          the sky. */}
      <div className="mt-[clamp(0.75rem,3.5vh,2.5rem)]">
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

        {/* White rounded-rectangle CTA under the subtitle — same per-letter
            hover wave as the nav's download button (shared .dl-word rule). */}
        <div className="mt-[clamp(1.25rem,2.5vh,2rem)] flex justify-center">
          <DownloadButton label="Download for macOS" variant="white" shape="rect" />
        </div>
      </div>

      {/* The lower stage fills the rest of the column and owns the vertical
          split: the typed demo sits ~68% of the way down (on the white), and
          the pill is pushed to the very bottom — where the pill really lives on
          a desktop (bottom-center, above the Dock). The nav holds the only
          CTA. */}
      <HeroDemo />
    </section>
  );
}
