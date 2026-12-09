import SectionHeading from "./SectionHeading";
import { siteConfig } from "../../data/siteConfig";

// variant: "day" and "fee" show a short value large; the others are wide text tiles.
const activityDetails = [
  { icon: "calendar", title: "活動日", value: "毎週金曜日", variant: "day" },
  {
    icon: "shogi",
    title: "活動内容",
    description: "部員同士で対局し、棋譜並べ・詰将棋・変則将棋の研究などを行っています。",
    variant: "wide",
  },
  {
    icon: "place",
    title: "活動場所",
    description: "普段は小金井キャンパス欅寮近くのサークル棟B棟の部室で活動しています。",
    variant: "wide",
  },
  { icon: "fee", title: "部費", value: "なし", description: "部費はありません。", variant: "fee" },
];

function ActivityIcon({ name }) {
  const paths = {
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01" /></>,
    shogi: <><rect x="3.5" y="3.5" width="17" height="17" rx="1" /><path d="M9.17 3.5v17M14.83 3.5v17M3.5 9.17h17M3.5 14.83h17" /><path d="m12 7 2.3 1.6-.7 4.3h-3.2l-.7-4.3L12 7Z" /></>,
    place: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    fee: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M7 14h4" /><circle cx="17" cy="14" r="1" /></>,
  };

  return (
    <svg className="activity-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function VisitFlowIcon({ kind }) {
  return kind === "x" ? (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="m15 12 35 40M49 12 14 52" />
    </svg>
  ) : (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="50" height="50" />
      <path d="M23.7 7v50M40.3 7v50M7 23.7h50M7 40.3h50" />
      <path d="m32 16 6 4-.9 11h-10.2L26 20l6-4Z" fill="#D99B52" stroke="#D99B52" />
    </svg>
  );
}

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
                <div className="activity-tile__head">
                  <span className="activity-tile__badge" aria-hidden="true"><ActivityIcon name={item.icon} /></span>
                  <h3 className="activity-tile__title">{item.title}</h3>
                </div>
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
                  <h3 className="font-mincho font-bold text-[#112840]">公式XでDM</h3>
                  <span className="visit-flow-card__icon visit-flow-card__icon--x"><VisitFlowIcon kind="x" /></span>
                </div>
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
                  <h3 className="font-mincho font-bold text-[#112840]">部室見学・対局</h3>
                  <span className="visit-flow-card__icon"><VisitFlowIcon kind="board" /></span>
                </div>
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
