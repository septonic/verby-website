import { KeyboardStage } from "./KeyboardStage";

/* Section 3 — the trigger key. One shortcut wakes Verby anywhere on the Mac.
   Same height-aware snap-page recipe as the Hero and SpeedProof: a title block
   up top, then the keyboard stage grows to fill (and center in) the rest, so
   there's no dead gap and it fits any screen. Server component — the headline
   is static; only <KeyboardStage/> is a client island. */
export function KeyboardShowcase() {
  return (
    <section
      id="keyboard"
      className="snap-start relative flex min-h-[100svh] flex-col overflow-hidden px-6 pb-[clamp(1.5rem,4vh,3rem)] pt-[clamp(2rem,7vh,5rem)] text-center"
    >
      <div className="relative z-10">
        {/* Reserve the same vertical space the section above spends on its big
            "5×" glyph, so this title lands at the EXACT same level as
            SpeedProof's — and leaves headroom for the persistent nav to come.
            Height = the 5×'s line box = its font-size (clamp) × its 0.9 leading. */}
        <div
          aria-hidden="true"
          style={{ height: "calc(clamp(4.5rem, 16vh, 9.5rem) * 0.9)" }}
        />
        <h2 className="mx-auto mt-[clamp(0.5rem,1.5vh,1.25rem)] max-w-3xl font-serif text-4xl font-normal leading-[1.1] tracking-[-0.01em] text-foreground sm:text-5xl md:text-6xl">
          One key. Every word.
        </h2>
        <p className="mx-auto mt-[clamp(0.75rem,2vh,1.5rem)] max-w-xl text-lg font-medium text-muted sm:text-xl">
          A single keystroke wakes Verby&apos;s AI and drops polished text right
          where you type.
        </p>
      </div>

      {/* Stage fills the remaining height and centers the keyboard. */}
      <div className="relative z-10 mt-[clamp(1.75rem,5vh,3.5rem)] grid flex-1 place-items-center">
        <KeyboardStage />
      </div>
    </section>
  );
}
