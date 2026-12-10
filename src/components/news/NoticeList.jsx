import { noticeHref } from "../../data/notices";
import { noticeCoverImage, noticeExcerpt } from "../../data/publication";

export function formatPublishedDate(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  }).format(new Date(value));
}

function formatCardDate(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(new Date(value)).replaceAll("/", ".");
}

// src/client.js (createNoticeList) builds the same markup when CMS data arrives; keep both in sync.
function NoticeMeta({ notice, showPublishedDate }) {
  return (
    <p className="editorial-notice-meta">
      {showPublishedDate && (
        <time dateTime={notice.publishedAt} className="editorial-notice-meta__date">
          {formatPublishedDate(notice.publishedAt)}
        </time>
      )}
      <span className="editorial-notice-meta__badge">お知らせ</span>
    </p>
  );
}

function FeaturedNotice({ notice, showPublishedDate }) {
  const href = noticeHref(notice.id);
  const image = noticeCoverImage(notice);
  const excerpt = noticeExcerpt(notice.body);
  return (
    <li className={`editorial-notice-feature${image ? "" : " editorial-notice-feature--text"}`}>
      {image && (
        <div className="editorial-notice-feature__media">
          <picture>
            {Object.entries(image.responsive ?? {}).filter(([, path]) => path).map(([format, path]) => (
              <source key={format} type={`image/${format}`} srcSet={path} />
            ))}
            <img
              src={image.path}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
            />
          </picture>
        </div>
      )}
      <div className="editorial-notice-feature__body">
        <NoticeMeta notice={notice} showPublishedDate={showPublishedDate} />
        <h2 className="editorial-notice-feature__title">
          <a href={href} className="editorial-notice-link">{notice.title}</a>
        </h2>
        {excerpt && <p className="editorial-notice-feature__excerpt">{excerpt}</p>}
        <a href={href} className="editorial-notice-feature__action">
          詳細を見る
        </a>
      </div>
    </li>
  );
}

function NoticeRow({ notice, showPublishedDate }) {
  const href = noticeHref(notice.id);
  return (
    <li className="editorial-notice-row">
      <NoticeMeta notice={notice} showPublishedDate={showPublishedDate} />
      <h2 className="editorial-notice-row__title">
        <a href={href} className="editorial-notice-link">{notice.title}</a>
      </h2>
    </li>
  );
}

export default function NoticeList({ notices = [], limit, showPublishedDate = true, layout = "list" }) {
  const visibleNotices = typeof limit === "number" ? notices.slice(0, limit) : notices;
  const isCardLayout = layout === "cards";
  const isCarouselLayout = layout === "carousel";
  const syncAttributes = {
    "data-cms-notice-list": "",
    "data-limit": typeof limit === "number" ? String(limit) : "",
    "data-show-published-date": String(showPublishedDate),
    "data-layout": layout,
    ...(isCarouselLayout ? { id: "home-news-track", tabIndex: 0, "aria-label": "お知らせ" } : {}),
  };

  if (visibleNotices.length === 0) {
    if (isCarouselLayout) {
      return (
        <ul {...syncAttributes} className="home-news-track">
          <li className="home-news-empty-slide">
            <p className="home-news-empty">現在、お知らせはありません。</p>
          </li>
        </ul>
      );
    }

    const emptyClassName = isCardLayout
      ? "rounded-xl border border-dashed border-[#C4C6CE] bg-white/70 px-5 py-8 text-center text-[#4E5661]"
      : "editorial-empty";
    return <p {...syncAttributes} className={emptyClassName}>現在、お知らせはありません。</p>;
  }

  if (isCardLayout || isCarouselLayout) {
    return (
      <ul {...syncAttributes} className={isCarouselLayout ? "home-news-track" : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"}>
        {visibleNotices.map((notice) => (
          <li key={notice.id} className={isCarouselLayout ? "home-news-slide" : "min-w-0"}>
            <a
              href={noticeHref(notice.id)}
              className="m3-card group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="m3-chip">お知らせ</span>
                {showPublishedDate && (
                  <time dateTime={notice.publishedAt} className="shrink-0 text-xs text-[#4E5661]">
                    {formatCardDate(notice.publishedAt)}
                  </time>
                )}
              </div>
              <h3 className="mt-4 flex-1 font-mincho text-base font-bold leading-7 text-[#0b1a2a]">
                {notice.title}
              </h3>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  const [latestNotice, ...pastNotices] = visibleNotices;
  return (
    <div {...syncAttributes} className="editorial-notice-index">
      <ul className="editorial-notice-feature-list">
        <FeaturedNotice notice={latestNotice} showPublishedDate={showPublishedDate} />
      </ul>
      {pastNotices.length > 0 && (
        <>
          <ul className="editorial-notice-rows">
            {pastNotices.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} showPublishedDate={showPublishedDate} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
