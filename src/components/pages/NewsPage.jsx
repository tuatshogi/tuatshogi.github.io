import NoticeBody from "../news/NoticeBody";
import NoticeList, { formatPublishedDate } from "../news/NoticeList";
import EditorialPage from "./EditorialPage";

function NoticeAttachment({ attachment }) {
  if (attachment.expired) {
    return (
      <div role="status" className="editorial-empty editorial-empty--compact">
        期限切れのため画像を表示できません。
      </div>
    );
  }
  const responsiveSources = Object.entries(attachment.responsive ?? {}).filter(([, path]) => path);
  const image = (
    <img
      src={attachment.path}
      alt={attachment.alt}
      width={attachment.width}
      height={attachment.height}
      loading="lazy"
      decoding="async"
    />
  );
  return (
    <figure className="editorial-figure">
      {responsiveSources.length > 0 ? (
        <picture>
          {responsiveSources.map(([format, path]) => (
            <source key={format} type={`image/${format}`} srcSet={path} />
          ))}
          {image}
        </picture>
      ) : image}
    </figure>
  );
}

function NewsContent({ children }) {
  return (
    <div className="editorial-page-body" data-stagger-group>
      <div data-cms-news-content className="editorial-shell editorial-shell--narrow editorial-news-content" data-stagger-item>
        {children}
      </div>
    </div>
  );
}

export default function NewsPage({ notices = [], notice }) {
  if (!notice) {
    return (
      <EditorialPage
        title="お知らせ一覧"
        titleProps={{ "data-cms-news-title": "" }}
      >
        <NewsContent>
          <NoticeList notices={notices} />
        </NewsContent>
      </EditorialPage>
    );
  }

  return (
    <EditorialPage
      title={notice.title}
      articleTitle
      titleProps={{ "data-cms-news-title": "" }}
    >
      <NewsContent>
        <article className="editorial-article">
          <time dateTime={notice.publishedAt} className="editorial-article__date">
            {formatPublishedDate(notice.publishedAt)}
          </time>
          <NoticeBody body={notice.body} />
          {notice.linkUrl && (
            <p className="editorial-article__related">
              <a href={notice.linkUrl} className="editorial-button">
                関連リンク
              </a>
            </p>
          )}
          {notice.attachments.length > 0 && (
            <section className="editorial-attachments" aria-labelledby="notice-attachments-title">
              <h2 id="notice-attachments-title" className="editorial-attachments__title">添付画像</h2>
              <div className="editorial-attachments__list">
                {notice.attachments.map((attachment) => (
                  <NoticeAttachment key={attachment.id} attachment={attachment} />
                ))}
              </div>
            </section>
          )}
        </article>
        <p className="editorial-article__back">
          <a href="/news.html" className="editorial-back-link">
            お知らせ一覧へ戻る
          </a>
        </p>
      </NewsContent>
    </EditorialPage>
  );
}
