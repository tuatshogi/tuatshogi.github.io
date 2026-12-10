import SectionHeading from "./SectionHeading";
import { siteConfig } from "../../data/siteConfig";

// variant: "day" and "fee" show a short value large; the others are wide text tiles.
const activityDetails = [
  { title: "活動日", value: "毎週金曜日", variant: "day" },
  {
    title: "活動内容",
    description: "部員同士で対局し、棋譜並べ・詰将棋・変則将棋の研究などを行っています。",
    variant: "wide",
  },
  {
    title: "活動場所",
    description: "普段は小金井キャンパス欅寮近くのサークル棟B棟の部室で活動しています。",
    variant: "wide",
  },
  { title: "部費", value: "なし", description: "部費はありません。", variant: "fee" },
];

export default function HomeDetailsSection() {
  return (
    <>
      <section className="home-screen-section activity-section" aria-labelledby="activity-overview-title" data-stagger-group>
        <div className="home-section-inner">
          <SectionHeading id="activity-overview-title" aside={
            <a className="home-editorial-link" href="/introduce.html">活動紹介をみる</a>
          }>活動概要</SectionHeading>
          <ul className="activity-bento">
            {activityDetails.map((item) => (
              <li key={item.title} className={`activity-tile activity-tile--${item.variant}`} data-stagger-item>
                <h3 className="activity-tile__title">{item.title}</h3>
                {item.value && <p className="activity-tile__value">{item.value}</p>}
                {item.description && <p className="activity-tile__text">{item.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-screen-section visit-flow-section" aria-labelledby="visit-flow-title" data-stagger-group>
        <div className="home-section-inner">
          <SectionHeading id="visit-flow-title"><span>見学・体験の</span><span>流れ</span></SectionHeading>
          <ol className="visit-flow-steps">
            <li data-stagger-item>
              <article className="visit-flow-card">
                <div className="visit-flow-card__index">
                  <span className="font-mincho">01</span>
                </div>
                <div className="visit-flow-card__content">
                  <h3 className="font-mincho font-bold text-[#0b1a2a]">公式XでDM</h3>                </div>
              </article>
            </li>
            <li className="visit-flow-connector" aria-hidden="true" data-stagger-item>
              <span />
              <svg viewBox="0 0 24 24" fill="none"><path d="M3 12h17m-6-6 6 6-6 6" /></svg>
            </li>
            <li data-stagger-item>
              <article className="visit-flow-card">
                <div className="visit-flow-card__index">
                  <span className="font-mincho">02</span>
                </div>
                <div className="visit-flow-card__content">
                  <h3 className="font-mincho font-bold text-[#0b1a2a]">部室見学・対局</h3>                </div>
              </article>
            </li>
          </ol>
          <div className="visit-flow-actions" data-stagger-item>
            <a className="visit-flow-contact" href={siteConfig.cta.visitDmHref} target="_blank" rel="noopener noreferrer">公式Xで見学・体験を相談<span className="sr-only">（新しいタブで開く）</span></a>
            <a className="home-editorial-link" href="/entry.html">入部案内をみる</a>
          </div>
        </div>
      </section>
    </>
  );
}
