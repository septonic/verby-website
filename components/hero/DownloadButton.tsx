/* Primary CTA — the app's own slate-blue brand token (--accent). A flat, calm
   button (no drop shadow); a hairline top highlight plus a faint ring give it
   just enough edge over the sky. On hover the letters of the label bounce up
   and settle in sequence — a wave across the word — via the .dl-word/.dl-letter
   rule in globals.css (the animation only exists on hover, so it plays once
   then rests). Placeholder link until there's a hosted build.

   Variants: the default accent capsule lives in the nav; a "white" +
   shape="rect" combination gives the rounded-rectangle hero button (white
   ground, ink text) that sits under the subtitle. Both share the same hover
   wave. */

function AppleLogo({ className }: { className?: string }) {
  // Apple glyph — Font Awesome 6 Free (CC BY 4.0), path unmodified.
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

export function DownloadButton({
  size = "lg",
  label = "Download",
  variant = "accent",
  shape = "capsule",
}: {
  size?: "sm" | "lg";
  label?: string;
  variant?: "accent" | "white";
  shape?: "capsule" | "rect";
}) {
  const sizing =
    size === "sm"
      ? "gap-1.5 px-4 py-2 text-[13px]"
      : "gap-2.5 px-7 py-3.5 text-[15px]";

  const radius = shape === "rect" ? "rounded-xl" : "rounded-full";

  const skin =
    variant === "white"
      ? // White ground, ink glyph + letters; a faint slate ring and top
        // highlight keep it legible over the pale cloud band.
        "bg-white text-foreground ring-1 ring-slate-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/90 focus-visible:outline-accent"
      : "bg-accent text-white ring-1 ring-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-accent-hover focus-visible:outline-accent";

  return (
    <a
      href="#"
      aria-label={label}
      className={`dl-word group inline-flex items-center font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${radius} ${skin} ${sizing}`}
    >
      <AppleLogo className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      {/* Each letter is its own inline-block so it can lift on the hover wave.
          aria-hidden — the anchor's aria-label carries the real word. The
          per-letter animation-delay staggers the bounce into a wave. */}
      <span aria-hidden="true">
        {label.split("").map((ch, i) => (
          <span
            key={i}
            className="dl-letter"
            style={{ animationDelay: `${i * 42}ms` }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
    </a>
  );
}
