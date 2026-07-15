import { DownloadButton } from "./DownloadButton";
import { HeroDemo } from "./HeroDemo";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-28 text-center sm:pt-24">
      <h1 className="mx-auto max-w-3xl font-serif text-5xl font-normal leading-[1.08] tracking-[-0.01em] text-foreground sm:text-6xl md:text-7xl">
        The fastest keyboard is <span className="text-accent">your voice.</span>
      </h1>

      {/* The demo: live typing in a composer, the pill beneath — where it
          actually sits on a real desktop (bottom-center, above the Dock). */}
      <div className="mx-auto mt-12 max-w-2xl">
        <HeroDemo />
      </div>

      <div className="mt-12">
        <DownloadButton size="lg" />
      </div>
    </section>
  );
}
