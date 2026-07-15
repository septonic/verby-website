import { Nav } from "@/components/hero/Nav";
import { Hero } from "@/components/hero/Hero";

export default function Home() {
  return (
    <div className="relative">
      {/* The app's sky, washing down behind the nav + headline and fading into
          the light ground before the demo. Sits under the content (z-0). */}
      <div aria-hidden className="skywash" />
      <Nav />
      <main className="relative z-10">
        <Hero />
      </main>
    </div>
  );
}
