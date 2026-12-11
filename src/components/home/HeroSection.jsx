import { siteConfig } from "../../data/siteConfig";
// The hero piece carries 農工 in the same 行書 as the lettering beside it; the header and footer keep the standard emblem.
import clubEmblem from "../../assets/hero-emblem-brush.svg";
import shogibuBrush from "../../assets/hero-shogibu-brush.svg";

// Ripples elsewhere on the board, set off as the piece lands: position (% of the hero), ring size (px), delay (ms), and for the
// large ones a longer spread (ms).
const heroDrops = [
  { x: 22, y: 30, size: 380, delay: 740, duration: 1700 },
  { x: 78, y: 82, size: 460, delay: 880, duration: 1900 },
  { x: 14, y: 92, size: 300, delay: 1000, duration: 1600 },
  { x: 9, y: 22, size: 90, delay: 700 },
  { x: 31, y: 84, size: 120, delay: 820 },
  { x: 52, y: 14, size: 70, delay: 760 },
  { x: 64, y: 90, size: 100, delay: 900 },
  { x: 6, y: 68, size: 64, delay: 980 },
  { x: 92, y: 12, size: 80, delay: 860 },
  { x: 44, y: 58, size: 56, delay: 1040 },
];

export default function HeroSection() {
  return (
    <section
      className="home-screen-section relative isolate flex min-h-[calc(100svh-72px)] flex-col overflow-hidden border-b border-[#babfc4]/60 bg-[#d4d7da] md:min-h-[calc(100svh-80px)]"
      aria-labelledby="hero-title"
    >
      <div className="home-hero-drops" aria-hidden="true">
        {heroDrops.map((drop) => (
          <span
            key={`${drop.x}-${drop.y}`}
            className="home-hero-drop"
            style={{
              left: `${drop.x}%`,
              top: `${drop.y}%`,
              width: `${drop.size}px`,
              animationDelay: `${drop.delay}ms`,
              ...(drop.duration ? { animationDuration: `${drop.duration}ms` } : {}),
            }}
          />
        ))}
      </div>
      <div className="home-hero-panel" aria-hidden="true">
        <div className="home-hero-stage">
          <span className="home-hero-ripple" />
          <span className="home-hero-ripple" />
          <span className="home-hero-shock" />
          <span className="home-hero-shadow home-hero-shadow--soft" />
          <span className="home-hero-shadow" />
          {/* <picture> keeps React from preloading the image; it is display: contents so the layout is unchanged. */}
          <picture className="contents">
            <img
              src={clubEmblem}
              alt=""
              width="512"
              height="512"
              className="home-hero-emblem select-none"
            />
          </picture>
        </div>
      </div>
      <div className="home-hero-layout relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-start px-4 py-10 md:items-center md:px-6 md:py-16 lg:px-8">
        <div className="home-hero-copy w-full">
          {/* The clip that reveals the lettering from the left, moved by transform so the drawing is never repainted. */}
          <picture className="home-hero-ink-clip">
            <img
              src={shogibuBrush}
              alt=""
              aria-hidden="true"
              width="2900"
              height="1444"
              className="home-hero-brush select-none"
            />
          </picture>
          <h1
            id="hero-title"
            className="sr-only"
          >
            {siteConfig.clubName}
          </h1>
        </div>
      </div>
    </section>
  );
}
