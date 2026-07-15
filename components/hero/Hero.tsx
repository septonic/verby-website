import { DownloadButton } from "./DownloadButton";
import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-28 text-center sm:pt-24">
      <h1 className="mx-auto max-w-3xl font-serif text-5xl font-normal leading-[1.08] tracking-[-0.01em] text-foreground sm:text-6xl md:text-7xl">
        The fastest keyboard is <span className="text-accent">your voice.</span>
      </h1>

      <p className="mx-auto mt-5 max-w-md text-base text-muted sm:text-lg">
        Speak naturally. Verby writes it clean.
      </p>

      {/* The demo: live typing, the pill beneath — where it actually sits on
          a real desktop (bottom-center, above the Dock). */}
      <div className="mx-auto mt-11 max-w-2xl">
        <HeroDemo />
      </div>

      <div className="mt-12">
        <DownloadButton size="lg" />
      </div>
    </section>
  );
}
