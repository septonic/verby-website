import { DownloadButton } from "./DownloadButton";
import { Pill } from "./Pill";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-20 pb-28 text-center sm:pt-28">
      {/* Cinematic backdrop: one soft spotlight above the demo, nothing busy. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-[-12rem] h-[36rem] w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(236,230,216,0.07),transparent)]" />
      </div>

      <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-zinc-500">
        Background voice agent for macOS
      </p>

      <h1 className="mx-auto mt-5 max-w-3xl text-5xl font-semibold tracking-[-0.03em] text-foreground sm:text-6xl md:text-7xl">
        Just speak. <span className="text-accent">It types clean.</span>
      </h1>

      <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
        Speak naturally — Verby transcribes, strips the ums and stumbles, and
        pastes polished text right where your cursor is.
      </p>

      {/* The demo: live typing + the notch pill, one performance. */}
      <div className="mx-auto mt-16 max-w-2xl">
        <div className="flex min-h-[13rem] items-center justify-center">
          <Pill />
        </div>
      </div>

      <div className="mt-14">
        <DownloadButton size="lg" />
      </div>
    </section>
  );
}
