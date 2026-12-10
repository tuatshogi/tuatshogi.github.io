import FeatureCard from "./FeatureCard";
import { features, siteConfig } from "../../data/siteConfig";
import SectionHeading from "./SectionHeading";

// The Mincho subsets in src/assets/fonts include only these numerals; add glyphs before adding a fourth point.
const kanjiNumerals = ["一", "二", "三"];

export default function AboutSection() {
  return (
    <section className="home-screen-section join-section" aria-labelledby="about-title" data-stagger-group>
      <div className="home-section-inner join-layout">
        <SectionHeading id="about-title" className="join-heading"><span>新入部員</span><span>募集中</span></SectionHeading>

        <div className="join-main">
          <div data-stagger-item>
            <p className="join-lead">初心者から経験者まで。</p>
            <p className="join-sub">毎週金曜日、小金井キャンパスの部室で将棋を指しています。</p>
          </div>

          <ol className="join-points">
            {features.map((feature, index) => (
              <li key={feature.id} data-stagger-item>
                <FeatureCard title={feature.title} numeral={kanjiNumerals[index]} />
              </li>
            ))}
          </ol>

          <div className="join-actions" data-stagger-item>
            <a className="m3-btn m3-btn--filled m3-btn--hero" href="/entry.html">入部案内をみる</a>
            <a className="home-editorial-link m3-btn--hero" href={siteConfig.cta.visitDmHref} target="_blank" rel="noopener noreferrer">公式Xで見学を相談<span className="sr-only">（新しいタブで開く）</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
