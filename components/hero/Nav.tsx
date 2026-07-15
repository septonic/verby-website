import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "./DownloadButton";

const LINKS = ["Features", "Pricing", "Download"] as const;

export function Nav() {
  return (
    <header className="relative z-10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center" aria-label="Verby home">
          {/* logo-lockup-charcoal.png is 678×187 (≈3.63:1) — the app's own
              dark-on-light lockup (ui/logo-lockup-charcoal.png). */}
          <Image
            src="/logo-lockup-charcoal.png"
            alt="Verby"
            width={102}
            height={28}
            priority
          />
        </Link>
        <div className="hidden items-center gap-8 text-sm text-muted sm:flex">
          {LINKS.map((label) => (
            <a
              key={label}
              href="#"
              className="transition-colors duration-150 hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </div>
        <DownloadButton size="sm" />
      </nav>
    </header>
  );
}
