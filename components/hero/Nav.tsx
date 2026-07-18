"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { DownloadButton } from "./DownloadButton";
import styles from "./nav.module.css";

/* The persistent nav pill. Rendered ONCE at page level as a fixed element, it
   floats over every snap section and morphs on scroll:

   - over the hero sky  → EXPANDED: wide, translucent white glass, white logo +
                          white links (reads on the sky).
   - past the hero      → COMPACT: narrower + zones clustered, frosted-white
                          glass, charcoal logo + ink links (reads on the light
                          sections; white-on-white would be invisible).

   The morph is one class flip (.compact) eased in the app's motion language;
   all the transition CSS lives in nav.module.css. State is driven by scroll
   position — compact once we're more than half a viewport past the top.

   Features and Help open a hover menu (below); Pricing is a plain link. Each
   trigger carries a chevron that flips up while its menu is open, and the same
   per-letter hover wave as the download button. */

/* ── Menu icons — duotone glyphs, no tile: a soft fill of the item's tint
   (currentColor at low opacity) sits under a full-strength stroke, so each icon
   carries colour + depth on its own. Drawn on a 24-box; colour via the parent's
   currentColor = the item's vibrant tint. */
function CommandIcon() {
  // Shortcuts — the ⌘ command glyph, with a soft duotone centre.
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="9" width="6" height="6" rx="1.6" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function FaqIcon() {
  // FAQs — a speech bubble with a question mark; duotone bubble fill.
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.6c-4.6 0-8.4 3-8.4 6.9 0 2 1 3.8 2.7 5.1l-.9 3.9 4.2-2.2c.8.2 1.6.3 2.4.3 4.6 0 8.4-3 8.4-6.9S16.6 3.6 12 3.6Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.9 9.4a2.2 2.2 0 0 1 4.2.8c0 1.5-2.1 1.7-2.1 3.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 16h.01" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
function MailIcon() {
  // Get in touch — an envelope; duotone body under a full-strength flap.
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5.5"
        width="18"
        height="13"
        rx="2.6"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m4 8.2 6.9 4.8a2 2 0 0 0 2.2 0L20 8.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type MenuItem = {
  title: string;
  desc: string;
  href: string;
  /** One of the hero's vibrant cross-out colours (STRIKE_COLORS). */
  tint: string;
  icon: ReactNode;
};

/* Cross-out palette from the hero (coral / amber / violet) — the icons wear
   the same vibrant colours the reel uses to strike words. */
const FEATURES_MENU: MenuItem[] = [
  { title: "Shortcuts", desc: "Keyboard commands & triggers", href: "#keyboard", tint: "#7c5cf0", icon: <CommandIcon /> },
];
const HELP_MENU: MenuItem[] = [
  { title: "FAQs", desc: "Frequently asked questions", href: "#", tint: "#c9940a", icon: <FaqIcon /> },
  { title: "Get in touch", desc: "Contact us for assistance", href: "mailto:imbramwdev@gmail.com", tint: "#e5573f", icon: <MailIcon /> },
];

const LINKS: { label: string; menu: MenuItem[] | null }[] = [
  { label: "Features", menu: FEATURES_MENU },
  { label: "Help", menu: HELP_MENU },
  { label: "Pricing", menu: null },
];

function Caret() {
  return (
    <svg
      viewBox="0 0 12 8"
      fill="none"
      aria-hidden="true"
      className={`h-2 w-2.5 ${styles.caret}`}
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

/* The trigger word — each letter its own inline-block with a staggered delay,
   so the bounce travels across the word once on hover (.dl-word/.dl-letter in
   globals.css). aria-label on the anchor carries the real word. */
function WordWave({ label }: { label: string }) {
  return (
    <span aria-hidden="true">
      {label.split("").map((ch, i) => (
        <span key={i} className="dl-letter" style={{ animationDelay: `${i * 42}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/* A hover menu: the trigger + a white card that drops down on hover and
   collapses the instant the cursor leaves the whole group. The wrapper
   (.dropdown) spans trigger AND panel, so moving down into the card keeps it
   open; a transparent bridge covers the small gap. Pure CSS, hover-only (no
   :focus-within — a click would otherwise pin it open), no timers. */
function NavMenu({ label, items }: { label: string; items: MenuItem[] }) {
  // In-page hash links (e.g. Shortcuts → #keyboard) scroll smoothly to their
  // section instead of the browser's instant jump. mailto: and any non-hash
  // href fall straight through to default behaviour (opens the mail client).
  const onItemClick = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#") || href === "#") return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div className={styles.dropdown}>
      {/* A button, not a link — the trigger only reveals its menu on hover; it
          must never navigate. (As an <a href="#"> it jumped to the top of the
          page on click.) */}
      <button
        type="button"
        aria-label={label}
        aria-haspopup="true"
        className={`dl-word inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-medium [font-family:inherit] ${styles.link}`}
      >
        <WordWave label={label} />
        <Caret />
      </button>
      <div className={styles.panel} role="menu" aria-label={label}>
        <div className={styles.card}>
          {items.map((it, i) => (
            <a
              key={it.title}
              href={it.href}
              role="menuitem"
              onClick={onItemClick(it.href)}
              className={styles.item}
              style={{ "--i": i, "--tint": it.tint } as React.CSSProperties}
            >
              <span className={styles.icon}>{it.icon}</span>
              <span className={styles.itemText}>
                <span className={styles.itemTitle}>{it.title}</span>
                <span className={styles.itemDesc}>{it.desc}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Nav() {
  // Expanded while the hero is on screen; compact once it's scrolled away.
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    // Compact once we've scrolled off the hero. A scroll-position check (vs. an
    // IntersectionObserver on the hero) is deterministic across the snap
    // boundary — observing the full-height hero left a sub-pixel sliver
    // "intersecting" on the section just below it, so it only ever compacted two
    // sections down. The doc scrolls on <html>, so window.scrollY is the source
    // of truth. rAF-throttled; runs once on mount for the initial state.
    let raf = 0;
    const update = () => {
      raf = 0;
      setCompact(window.scrollY > window.innerHeight * 0.5);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 sm:px-6">
      {/* A floating pill — the app's frosted-glass idiom. Layout utilities stay
          here; everything that MORPHS (width, gaps, glass, colours) is driven by
          the module's .pill / .compact rules so it all eases together. */}
      <nav
        className={`mx-auto mt-4 flex items-center justify-between sm:mt-5 ${styles.pill} ${compact ? styles.compact : ""}`}
      >
        <Link
          href="/"
          className="flex items-center"
          aria-label="Verby home"
          onClick={(e) => {
            // The logo is the ONLY nav element that takes you back to the hero:
            // smooth-scroll to the top rather than a route hop that leaves the
            // scroll position where it was.
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          {/* Both lockups stacked in a fixed box; opacity cross-fades on the
              morph so there's no swap flash and zero layout shift. */}
          <span className={styles.logoBox}>
            <Image
              src="/logo-lockup-white.png"
              alt="Verby"
              width={102}
              height={28}
              className={`${styles.logoImg} ${styles.logoWhite}`}
            />
            <Image
              src="/logo-lockup-charcoal.png"
              alt=""
              aria-hidden="true"
              width={102}
              height={28}
              className={`${styles.logoImg} ${styles.logoDark}`}
            />
          </span>
        </Link>

        <div className={`hidden items-center sm:flex ${styles.links}`}>
          {LINKS.map(({ label, menu }) =>
            menu ? (
              <NavMenu key={label} label={label} items={menu} />
            ) : (
              // Pricing has no menu yet — a non-navigating button so it doesn't
              // jump to the top of the page on click.
              <button
                key={label}
                type="button"
                aria-label={label}
                className={`dl-word inline-flex items-center gap-1 border-0 bg-transparent p-0 text-sm font-medium [font-family:inherit] ${styles.link}`}
              >
                <WordWave label={label} />
              </button>
            ),
          )}
        </div>

        <DownloadButton size="sm" />
      </nav>
    </header>
  );
}
