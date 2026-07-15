import type { Metadata } from "next";
import { Averia_Serif_Libre, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/* The app's own display face — the hub home headline (ui/hub.css
   .hero-headline) is Averia Serif Libre 400, so site and app read as one
   product. Not a variable font, so the weight must be pinned. */
const averia = Averia_Serif_Libre({
  variable: "--font-averia",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Verby — The fastest keyboard is your voice.",
  description:
    "A voice agent for your Mac. Speak naturally — Verby transcribes, strips the ums and stumbles, and pastes polished text right where your cursor is.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // snap-y + snap-mandatory land the scroll cleanly section-to-section;
      // motion-reduce:snap-none disables it under reduced motion. Remove these
      // three classes to turn off snapping entirely.
      className={`${geistSans.variable} ${geistMono.variable} ${averia.variable} h-full antialiased snap-y snap-mandatory motion-reduce:snap-none`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
