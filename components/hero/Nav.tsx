import Image from "next/image";
import { DownloadButton } from "./DownloadButton";

const LINKS = ["Features", "Pricing", "Download"] as const;

export function Nav() {
  return (
    <header className="relative z-10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <a href="/" className="flex items-center" aria-label="Verby home">
          {/* logo-lockup-white.png is 678×187 (≈3.63:1) */}
          <Image
            src="/logo-lockup-white.png"
            alt="Verby"
            width={102}
            height={28}
            priority
          />
        </a>
        <div className="hidden items-center gap-8 text-sm text-zinc-400 sm:flex">
          {LINKS.map((label) => (
            <a
              key={label}
              href="#"
              className="transition-colors duration-150 hover:text-zinc-100"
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
