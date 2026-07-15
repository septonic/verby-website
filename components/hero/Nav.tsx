import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "./DownloadButton";

/* Links that carry a dropdown affordance (chevron) vs plain links. The
   chevrons are visual only for now — no menu opens (hero is the only page
   built). "Download" is no longer a link here; the CTA on the right is the
   single, prominent download action. */
const LINKS = [
  { label: "Features", caret: true },
  { label: "Help", caret: false },
  { label: "Pricing", caret: true },
] as const;

function Caret() {
  return (
    <svg
      viewBox="0 0 12 8"
      fill="none"
      aria-hidden="true"
      className="h-2 w-2.5 text-white/55"
    >
      <path
        d="M1 1.5 6 6.5 11 1.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Nav() {
  return (
    <header className="relative z-20 px-4 sm:px-6">
      {/* A floating, translucent glass pill — the app's frosted-glass idiom.
          Inset from the top so it floats over the sky; the sky shows through
          the low-opacity fill. Width-capped so the three zones sit
          comfortably close instead of flung to the page edges. */}
      <nav className="mx-auto mt-4 flex max-w-3xl items-center justify-between gap-6 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 shadow-[0_8px_30px_rgba(20,40,80,0.14)] backdrop-blur-md sm:mt-5 sm:pl-6 sm:pr-3">
        <Link href="/" className="flex items-center" aria-label="Verby home">
          {/* The app's own white lockup — reads cleanly on the sky. */}
          <Image
            src="/logo-lockup-white.png"
            alt="Verby"
            width={102}
            height={28}
            priority
          />
        </Link>

        <div className="hidden items-center gap-6 sm:flex">
          {LINKS.map(({ label, caret }) => (
            <a
              key={label}
              href="#"
              className="inline-flex items-center gap-1 text-sm font-medium text-white/85 transition-colors duration-150 hover:text-white"
            >
              {label}
              {caret && <Caret />}
            </a>
          ))}
        </div>

        <DownloadButton size="sm" />
      </nav>
    </header>
  );
}
