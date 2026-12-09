import { siteConfig } from "../../data/siteConfig";
import clubEmblem from "../../assets/club-emblem.svg";
import shogibuBrush from "../../assets/hero-shogibu-brush.svg";

export default function HeroSection() {
  return (
    <section
      className="home-screen-section relative isolate flex min-h-[calc(100svh-72px)] flex-col overflow-hidden border-b border-[#E4E7E2]/60 bg-[#F9F9F8] md:min-h-[calc(100svh-80px)]"
      aria-labelledby="hero-title"
    >
      <div className="home-hero-panel" aria-hidden="true">
        <div className="home-hero-stage">
          <span className="home-hero-ripple" />
          <img
            src={clubEmblem}
            alt=""
            width="512"
            height="512"
            className="home-hero-emblem select-none"
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="home-hero-layout relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-start px-4 py-10 md:items-center md:px-6 md:py-16 lg:px-8">
        <div className="home-hero-copy w-full">
          <img
            src={shogibuBrush}
            alt=""
            aria-hidden="true"
            width="2879"
            height="818"
            className="home-hero-brush select-none"
            fetchPriority="high"
          />
          <h1
            id="hero-title"
            className="hero-club-name home-hero-name mt-6 whitespace-nowrap text-[clamp(1.125rem,1.8vw,1.625rem)] leading-[1.4] tracking-[0.12em] text-[#112840]"
          >
            {siteConfig.clubName}
          </h1>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={siteConfig.cta.visitDmHref}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-btn m3-btn--filled m3-btn--hero font-bold"
            >
              Twitter（現X）
              <span className="sr-only">（新しいタブで開く）</span>
            </a>
            <a
              href={siteConfig.cta.scheduleHref}
              className="m3-btn m3-btn--tonal m3-btn--hero font-bold"
            >
              活動紹介を見る
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
