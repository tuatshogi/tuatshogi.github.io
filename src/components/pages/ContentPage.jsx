import {
  activityRoomImage,
  activityTournamentImage,
  campusMapImage,
} from "../../data/imageAssets";
import { siteConfig } from "../../data/siteConfig";
import EditorialPage from "./EditorialPage";

function ResponsiveImage({
  image,
  alt,
  className,
  loading,
  fetchPriority,
  sizes = image.sizes,
}) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={image.avifSrcSet}
        sizes={sizes}
      />
      <img
        src={image.fallback}
        srcSet={image.webpSrcSet}
        sizes={sizes}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={className}
      />
    </picture>
  );
}


// The summary row restates facts from the sections below; keep both in sync.
const entryFacts = [
  { label: "活動日", value: "毎週金曜日", icon: "calendar", tone: "ink" },
  { label: "活動場所", value: "小金井キャンパス サークル棟B棟", icon: "place", tone: "gold" },
  { label: "部費", value: "なし", icon: "fee", tone: "green" },
  { label: "兼部", value: "自由", icon: "overlap", tone: "ink" },
];

const entryFactIcons = {
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  place: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </>
  ),
  fee: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 7.5 3.5 4.5 3.5-4.5M12 12v5M9 12.5h6M9 15h6" />
    </>
  ),
  overlap: (
    <>
      <circle cx="9" cy="12" r="5.5" />
      <circle cx="15" cy="12" r="5.5" />
    </>
  ),
};

function EntryFactIcon({ kind }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {entryFactIcons[kind]}
    </svg>
  );
}

function EntryPage() {
  return (
    <EditorialPage
      title="入部案内"
    >
      <div className="editorial-page-body">
        <div className="editorial-shell editorial-entry" data-stagger-group>
          <dl className="editorial-entry-facts" data-stagger-item>
            {entryFacts.map((fact) => (
              <div key={fact.label} className="editorial-entry-fact">
                <dt>
                  <span className={`editorial-entry-fact__icon editorial-entry-fact__icon--${fact.tone}`}>
                    <EntryFactIcon kind={fact.icon} />
                  </span>
                  {fact.label}
                </dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="editorial-entry-pair" data-stagger-item>
            <section className="editorial-entry-card">
              <h2 className="editorial-entry-card__title">新入生の方へ</h2>
              <p className="editorial-text">
                新入生の皆さん、入学おめでとうございます。当将棋部には、全国大会を目指す人から趣味として将棋を楽しむ人まで、さまざまな部員がいます。初心者から有段者まで大歓迎です。
              </p>
            </section>
            <section className="editorial-entry-card editorial-entry-card--ink">
              <h2 className="editorial-entry-card__title">活動内容</h2>
              <p className="editorial-text">
                毎週金曜日の活動日に部員同士で対局し、棋譜並べ・詰将棋・変則将棋の研究などを行っています。一年を通して大会や部内戦などのイベントもあります。
              </p>
            </section>
          </div>
          <section className="editorial-entry-card editorial-entry-place" data-stagger-item>
            <div className="editorial-entry-place__text">
              <h2 className="editorial-entry-card__title">活動場所</h2>
              <p className="editorial-text">普段は小金井キャンパス欅寮近くのサークル棟B棟の部室で活動しています。</p>
              <p className="editorial-entry-place__note">
                赤線で示したサークル棟B棟に部室があります。地図は
                <a
                  href="https://www.tuat.ac.jp/outline/overview/access/koganei/campus_map/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-inline-link"
                >
                  東京農工大学 小金井キャンパスマップ
                  <span className="sr-only">（新しいタブで開く）</span>
                </a>
                を参照しています。
              </p>
            </div>
            <figure className="editorial-figure">
              <ResponsiveImage
                image={campusMapImage}
                sizes="(min-width: 1440px) 600px, (min-width: 901px) 46vw, calc(100vw - 120px)"
                alt="小金井キャンパス内のサークル棟B棟までの案内図"
                loading="lazy"
              />
            </figure>
          </section>
          <section className="editorial-entry-flow" data-stagger-item>
            <h2 className="editorial-entry-flow__title">入部・見学方法</h2>
            <ol className="editorial-entry-flow__steps">
              <li className="editorial-entry-flow__step">
                <span className="editorial-entry-flow__number" aria-hidden="true">01</span>公式XでDM
              </li>
              <li className="editorial-entry-flow__step">
                <span className="editorial-entry-flow__number" aria-hidden="true">02</span>部室見学・対局
              </li>
            </ol>
            <p className="editorial-text editorial-entry-flow__text">
              見学では、普段の活動を自由に見たり、部員と対局したりできます。将棋をまだ指せない方でも大丈夫です。見学だけでも歓迎しています。見学や入部をご希望の方は、将棋部の公式Twitter（現X）にDMでその旨をご連絡ください。みなさんの参加をお待ちしています。
            </p>
            <a href={siteConfig.xUrl} target="_blank" rel="noopener noreferrer" className="visit-flow-contact">
              XのDMで連絡する<span className="sr-only">（新しいタブで開く）</span>
            </a>
          </section>
          <section className="editorial-entry-card" data-stagger-item>
            <h2 className="editorial-entry-card__title">その他</h2>
            <p className="editorial-text">
              兼部は自由です。実際にほかの部・サークルと掛け持ちをしている部員も多くいます。
            </p>
          </section>
        </div>
      </div>
    </EditorialPage>
  );
}

function RecordPage({ records }) {
  return (
    <EditorialPage title="大会記録">
      <div className="editorial-page-body" data-stagger-group>
        <div className="editorial-shell" data-stagger-item>
          <div data-cms-record-list className="editorial-record-years">
            {records.length === 0 && (
              <p className="editorial-empty">現在、公開中の大会記録はありません。</p>
            )}
            {records.map((record) => (
              <section key={record.year} className="editorial-record-year">
                <div className="editorial-record-year__heading">
                  <h2 className="editorial-record-year__title">{record.year}</h2>
                  <a href={record.sourceUrl} target="_blank" rel="noopener noreferrer" className="home-editorial-link">
                    公式結果を見る<span className="sr-only">（新しいタブで開く）</span>
                  </a>
                </div>
                <ul className="editorial-record-list">
                  {record.items.map((item) => (
                    <li
                      key={`${item.date}-${item.event}`}
                      className={`editorial-record-item${item.highlight ? " editorial-record-item--highlight" : ""}`}
                    >
                      <time dateTime={item.date.replaceAll(".", "-")} className="editorial-record-item__date">{item.date}</time>
                      <div className="editorial-record-item__summary">
                        <p className="editorial-record-item__event">{item.event}</p>
                        <p className="editorial-record-item__detail">{item.detail}</p>
                      </div>
                      <span className="editorial-record-item__result">{item.result}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </EditorialPage>
  );
}

const introduceSections = [
  { title: "日頃の活動", image: activityRoomImage, alt: "部室での活動風景", body: "毎週金曜日に活動しています。部室には棋書・盤駒・チェスクロックなど、将棋のための設備が整っています。", loading: "eager", fetchPriority: "high" },
  { title: "大会・部内戦・レーティング", titleLines: ["大会・部内戦・", "レーティング"], image: activityTournamentImage, alt: "大会参加時の集合写真", body: "一年を通して、さまざまな大会や部内戦があります。大会への参加だけでなく、大学間交流や数か月かけて行う部内順位戦も楽しめます。", loading: "lazy", fetchPriority: "low" },
];

function IntroducePage() {
  return (
    <EditorialPage
      title="活動紹介"
    >
      {introduceSections.map((section, index) => {
        const reverse = index % 2 === 1;
        return (
          <section key={section.title} className={`editorial-band${reverse ? " editorial-band--sage" : ""}`}>
            <div className={`editorial-shell editorial-feature${reverse ? " editorial-feature--reverse" : ""}`} data-stagger-group>
              <div className="editorial-feature__head" data-stagger-item>
                <h2 className="editorial-heading editorial-heading--large">
                  {section.titleLines
                    ? section.titleLines.map((line) => <span key={line} className="editorial-heading__line">{line}</span>)
                    : section.title}
                </h2>
              </div>
              <figure className="editorial-figure editorial-feature__figure" data-stagger-item>
                <ResponsiveImage
                  image={section.image}
                  alt={section.alt}
                  loading={section.loading}
                  fetchPriority={section.fetchPriority}
                />
              </figure>
              <p className="editorial-text editorial-feature__text" data-stagger-item>{section.body}</p>
            </div>
          </section>
        );
      })}
    </EditorialPage>
  );
}

export default function ContentPage({ page, records = [] }) {
  if (page === "entry") return <EntryPage />;
  if (page === "record") return <RecordPage records={records} />;
  return <IntroducePage />;
}
