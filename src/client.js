import "./index.css";
import "./home-sections.css";
import "./page-sections.css";
import "./material.css";
import "./mobile.css";
import "./board-background.css";
import minchoRegular from "./assets/fonts/shippori-mincho-regular-subset.woff2?url";
import mincho700 from "./assets/fonts/shippori-mincho-700-subset.woff2?url";
import {
  cmsRefreshIntervalMs,
  fetchCmsSnapshot,
  shouldUseCms,
} from "./data/cms";
import {
  isSafeNoticeUrl,
  noticeCoverImage,
  noticeExcerpt,
  noticeHref,
} from "./data/publication";

const menuToggle = document.querySelector("[data-menu-toggle]");
const mobileNavigation = document.getElementById("mobile-navigation");

if (menuToggle && mobileNavigation) {
  const desktopQuery = window.matchMedia("(min-width: 1280px)");
  const menuLinks = mobileNavigation.querySelectorAll("[data-menu-link]");

  const isMenuOpen = () => menuToggle.getAttribute("aria-expanded") === "true";

  // The island opens and closes as a circle centred on the menu button; its radius reaches the farthest corner plus the shadow.
  const placeMenuOrigin = () => {
    const button = menuToggle.getBoundingClientRect();
    const island = mobileNavigation.getBoundingClientRect();
    const x = button.left + button.width / 2 - island.left;
    const y = button.top + button.height / 2 - island.top;
    const radius = Math.max(
      Math.hypot(x, y),
      Math.hypot(island.width - x, y),
      Math.hypot(x, island.height - y),
      Math.hypot(island.width - x, island.height - y),
    ) + 48;
    mobileNavigation.style.setProperty("--menu-origin-x", `${x}px`);
    mobileNavigation.style.setProperty("--menu-origin-y", `${y}px`);
    mobileNavigation.style.setProperty("--menu-radius", `${radius}px`);
  };

  // Measured on the way open rather than at load, so the page's first layout is not forced from script; a resize measures again
  // next time. The closed circle takes the new centre before the open class goes on, so the opening grows from the button.
  let originPlaced = false;
  const setMenuOpen = (open, { restoreFocus = false } = {}) => {
    if (open && !originPlaced) {
      // Snap the closed circle to the new centre; its closing transition would otherwise carry it there from the old one.
      mobileNavigation.style.transition = "none";
      placeMenuOrigin();
      originPlaced = true;
      void mobileNavigation.offsetWidth;
      mobileNavigation.style.transition = "";
    }
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNavigation.setAttribute("aria-hidden", String(!open));
    mobileNavigation.inert = !open;
    mobileNavigation.classList.toggle("is-open", open);

    if (!open && restoreFocus) {
      menuToggle.focus();
    }
  };

  window.addEventListener("resize", () => {
    if (isMenuOpen()) placeMenuOrigin();
    else originPlaced = false;
  }, { passive: true });
  menuToggle.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

  for (const link of menuLinks) {
    link.addEventListener("click", () => setMenuOpen(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) {
      setMenuOpen(false, { restoreFocus: true });
    }
  });

  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
}

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Material 3 ripple: one delegated listener, so cards rendered later from the CMS get it too.
const rippleSelector = ".m3-btn, .m3-icon-btn, .m3-card, .visit-flow-contact, .editorial-button, .home-editorial-link, .editorial-back-link, .editorial-notice-feature__action";
document.addEventListener("pointerdown", (event) => {
  if (reducedMotionQuery.matches || event.button !== 0) return;
  const target = event.target instanceof Element ? event.target.closest(rippleSelector) : null;
  if (!target || target.matches(":disabled")) return;
  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const ripple = document.createElement("span");
  ripple.className = "m3-ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
  target.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
});
const staggerGroups = document.querySelectorAll("[data-stagger-group]");
const staggerItems = Array.from(document.querySelectorAll("[data-stagger-item]"));

if (staggerItems.length && "IntersectionObserver" in window && !reducedMotionQuery.matches) {
  staggerGroups.forEach((group) => {
    group.querySelectorAll("[data-stagger-item]").forEach((item, index) => {
      item.style.setProperty("--stagger-delay", `${Math.min(index * 90, 450)}ms`);
      item.dataset.staggerState = "pending";
      item.inert = true;
    });
  });

  const staggerObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.staggerState = "visible";
      entry.target.inert = false;
      staggerObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
  staggerItems.forEach((item) => staggerObserver.observe(item));

  reducedMotionQuery.addEventListener("change", (event) => {
    if (!event.matches) return;
    staggerObserver.disconnect();
    staggerItems.forEach((item) => {
      item.dataset.staggerState = "visible";
      item.inert = false;
    });
  });
}

// Site-wide board background (board-background.css): shift each surface's tile by its page offset
// so the grid continues across section boundaries instead of restarting at every section top.
const boardSurfaces = Array.from(document.querySelectorAll(
  ".home-news-section.home-screen-section, .home-editorial > section.home-screen-section, .editorial-page, .editorial-band--sage, [data-home-page=\"true\"] main > section:first-child",
));

if (boardSurfaces.length > 0) {
  let boardFrame = 0;
  const alignBoard = () => {
    boardFrame = 0;
    boardSurfaces.forEach((surface) => {
      const top = surface.getBoundingClientRect().top + window.scrollY;
      surface.style.setProperty("--board-y", `${-Math.round(top)}px`);
    });
  };
  const scheduleBoardAlign = () => {
    if (!boardFrame) boardFrame = window.requestAnimationFrame(alignBoard);
  };

  // In the next frame rather than now, so the first layout is not forced from this script.
  scheduleBoardAlign();
  window.addEventListener("load", scheduleBoardAlign);
  if (typeof ResizeObserver === "function") {
    const boardResizeObserver = new ResizeObserver(scheduleBoardAlign);
    boardResizeObserver.observe(document.body);
  } else {
    window.addEventListener("resize", scheduleBoardAlign);
  }
}

const homeNewsSection = document.querySelector(".home-news-section");

if (homeNewsSection) {
  const mixRgb = (start, end, progress) => start
    .map((channel, index) => Math.round(channel + (end[index] - channel) * progress))
    .join(", ");
  let colorFrame = 0;
  // On phones the section is short enough to sit fully in view mid-blend, where text and
  // background pass through the same grey, so phones use the finished navy palette.
  const phoneQuery = window.matchMedia("(max-width: 767px)");

  const updateScrollColor = () => {
    const rect = homeNewsSection.getBoundingClientRect();
    const viewportHeight = Math.max(1, window.innerHeight);
    const finishAt = viewportHeight * 0.22;
    const progress = reducedMotionQuery.matches
      ? 0
      : phoneQuery.matches
        ? 1
        : Math.min(1, Math.max(0, (viewportHeight - rect.top) / (viewportHeight - finishAt)));

    homeNewsSection.style.setProperty("--home-news-background", `rgb(${mixRgb([212, 215, 218], [11, 26, 42], progress)})`);
    homeNewsSection.style.setProperty("--home-news-heading", `rgb(${mixRgb([11, 26, 42], [249, 249, 248], progress)})`);
    homeNewsSection.style.setProperty("--home-news-action", `rgb(${mixRgb([133, 83, 14], [226, 184, 108], progress)})`);
    homeNewsSection.style.setProperty("--home-news-indicator", `rgb(${mixRgb([11, 26, 42], [226, 184, 108], progress)})`);
    homeNewsSection.style.setProperty("--home-news-border", `rgb(${mixRgb([186, 191, 196], [77, 87, 100], progress)})`);
  };

  const scheduleScrollColorUpdate = () => {
    if (colorFrame) return;
    colorFrame = window.requestAnimationFrame(() => {
      colorFrame = 0;
      updateScrollColor();
    });
  };

  scheduleScrollColorUpdate();
  window.addEventListener("scroll", scheduleScrollColorUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollColorUpdate);
  reducedMotionQuery.addEventListener("change", scheduleScrollColorUpdate);
  phoneQuery.addEventListener("change", scheduleScrollColorUpdate);

  const newsSliceOverlay = homeNewsSection.querySelector("[data-news-slice-overlay]");

  if (newsSliceOverlay && !reducedMotionQuery.matches) {
    homeNewsSection.dataset.sliceTransition = "pending";

    newsSliceOverlay.addEventListener("transitionend", (event) => {
      if (event.target !== newsSliceOverlay.lastElementChild || event.propertyName !== "transform") return;
      homeNewsSection.dataset.sliceTransition = "opened";
    });

    const revealNewsSlices = () => {
      homeNewsSection.dataset.sliceTransition = reducedMotionQuery.matches ? "opened" : "opening";
    };

    if (!("IntersectionObserver" in window)) {
      homeNewsSection.dataset.sliceTransition = "opened";
    } else {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        revealNewsSlices();
        observer.disconnect();
      }, { rootMargin: "0px 0px -15% 0px", threshold: 0 });

      observer.observe(homeNewsSection);
    }

    reducedMotionQuery.addEventListener("change", (event) => {
      if (event.matches) homeNewsSection.dataset.sliceTransition = "opened";
    });
  }
}

// A CMS image with a smaller WebP copy offers both by width, so a phone downloads the small one. Set before src.
const offerPreview = (img, image, sizes) => {
  const { preview } = image;
  if (!preview || /[\s,]/.test(preview.path + image.path)) return;
  img.sizes = sizes;
  img.srcset = `${preview.path} ${preview.width}w, ${image.path} ${image.width}w`;
};

const rootElement = document.getElementById("root");

if (rootElement) {
  const initialTitle = document.title;
  const requestedNoticeId = (() => {
    const queryId = new URLSearchParams(location.search).get("id");
    if (queryId && /^[A-Za-z0-9_-]{1,64}$/.test(queryId)) return queryId;
    const pathMatch = location.pathname.match(/^\/news\/([A-Za-z0-9_-]{1,64})\.html$/);
    return pathMatch?.[1];
  })();

  const element = (tagName, className, text) => {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const appendSafeBody = (container, body) => {
    const urlPattern = /https?:\/\/[^\s<>"']+/g;
    const trailingPunctuation = /[.,!?;:、。！？；：)\]}]+$/;
    for (const paragraphText of body.split(/\n\s*\n/)) {
      const paragraph = element("p");
      const lines = paragraphText.split("\n");
      lines.forEach((line, lineIndex) => {
        let cursor = 0;
        for (const match of line.matchAll(urlPattern)) {
          const start = match.index;
          const rawUrl = match[0];
          const punctuation = rawUrl.match(trailingPunctuation)?.[0] ?? "";
          const url = punctuation ? rawUrl.slice(0, -punctuation.length) : rawUrl;
          paragraph.append(document.createTextNode(line.slice(cursor, start)));
          if (isSafeNoticeUrl(url)) {
            const link = element("a", "editorial-inline-link", url);
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            const assistiveText = element("span", "sr-only", "（新しいタブで開く）");
            link.append(assistiveText);
            paragraph.append(link, document.createTextNode(punctuation));
          } else {
            paragraph.append(document.createTextNode(rawUrl));
          }
          cursor = start + rawUrl.length;
        }
        paragraph.append(document.createTextNode(line.slice(cursor)));
        if (lineIndex < lines.length - 1) paragraph.append(document.createElement("br"));
      });
      container.append(paragraph);
    }
  };

  const createNoticeList = (notices, { limit, showPublishedDate = true, layout = "list" } = {}) => {
    const visibleNotices = Number.isInteger(limit) ? notices.slice(0, limit) : notices;
    const isCarouselLayout = layout === "carousel";
    const isCardLayout = layout === "cards" || isCarouselLayout;
    const syncAttributes = (node) => {
      node.dataset.cmsNoticeList = "";
      node.dataset.limit = Number.isInteger(limit) ? String(limit) : "";
      node.dataset.showPublishedDate = String(showPublishedDate);
      node.dataset.layout = layout;
      if (isCarouselLayout) {
        node.id = "home-news-track";
        node.tabIndex = 0;
        node.setAttribute("aria-label", "お知らせ");
      }
      return node;
    };
    if (visibleNotices.length === 0) {
      if (isCarouselLayout) {
        const list = syncAttributes(element("ul", "home-news-track"));
        const item = element("li", "home-news-empty-slide");
        item.append(element("p", "home-news-empty", "現在、お知らせはありません。"));
        list.append(item);
        return list;
      }
      const emptyClassName = isCardLayout
        ? "rounded-xl border border-dashed border-[#C4C6CE] bg-white/70 px-5 py-8 text-center text-[#4E5661]"
        : "editorial-empty";
      return syncAttributes(element("p", emptyClassName, "現在、お知らせはありません。"));
    }
    if (isCardLayout) {
      const list = syncAttributes(element("ul", isCarouselLayout ? "home-news-track" : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"));
      const formatCardDate = (value) => new Intl.DateTimeFormat("ja-JP", {
        year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Tokyo",
      }).format(new Date(value)).replaceAll("/", ".");
      for (const notice of visibleNotices) {
        const item = element("li", isCarouselLayout ? "home-news-slide" : "min-w-0");
        const card = element("a", "m3-card group");
        card.href = noticeHref(notice.id);
        const meta = element("div", "flex items-center justify-between gap-2");
        meta.append(element("span", "m3-chip", "お知らせ"));
        if (showPublishedDate) {
          const time = element("time", "shrink-0 text-xs text-[#4E5661]", formatCardDate(notice.publishedAt));
          time.dateTime = notice.publishedAt;
          meta.append(time);
        }
        const title = element("h3", "mt-4 flex-1 font-mincho text-base font-bold leading-7 text-[#0b1a2a]", notice.title);
        card.append(meta, title);
        item.append(card);
        list.append(item);
      }
      return list;
    }
    // Mirrors the "list" layout of src/components/news/NoticeList.jsx.
    const index = syncAttributes(element("div", "editorial-notice-index"));
    const label = (text) => {
      const node = element("p", "editorial-notice-index__label", text);
      node.setAttribute("aria-hidden", "true");
      return node;
    };
    const meta = (notice) => {
      const node = element("p", "editorial-notice-meta");
      if (showPublishedDate) {
        const time = element("time", "editorial-notice-meta__date", new Intl.DateTimeFormat("ja-JP", {
          year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Tokyo",
        }).format(new Date(notice.publishedAt)));
        time.dateTime = notice.publishedAt;
        node.append(time);
      }
      node.append(element("span", "editorial-notice-meta__badge", "お知らせ"));
      return node;
    };
    const link = (notice, className, text) => {
      const node = element("a", className, text);
      node.href = noticeHref(notice.id);
      return node;
    };
    const heading = (notice, className) => {
      const node = element("h2", className);
      node.append(link(notice, "editorial-notice-link", notice.title));
      return node;
    };
    const [latest, ...past] = visibleNotices;
    const image = noticeCoverImage(latest);
    const excerpt = noticeExcerpt(latest.body);
    const feature = element("li", `editorial-notice-feature${image ? "" : " editorial-notice-feature--text"}`);
    if (image) {
      const media = element("div", "editorial-notice-feature__media");
      const picture = element("picture");
      for (const [format, path] of Object.entries(image.responsive ?? {})) {
        if (!path) continue;
        const source = element("source");
        source.type = `image/${format}`;
        source.srcset = path;
        picture.append(source);
      }
      const img = element("img");
      // Set loading before src. On the news list the newest notice's picture sits at the top of the screen and is its largest
      // paint, so it loads at once and first; elsewhere it is lazy, as the prerendered markup is.
      const onTop = rootElement.dataset.page === "news" && !requestedNoticeId;
      img.loading = onTop ? "eager" : "lazy";
      if (onTop) img.fetchPriority = "high";
      img.decoding = "async";
      offerPreview(img, image, "(min-width: 1100px) 433px, (min-width: 768px) 40vw, calc(100vw - 42px)");
      img.src = image.path;
      img.alt = image.alt;
      img.width = image.width;
      img.height = image.height;
      picture.append(img);
      media.append(picture);
      feature.append(media);
    }
    const body = element("div", "editorial-notice-feature__body");
    body.append(meta(latest), heading(latest, "editorial-notice-feature__title"));
    if (excerpt) body.append(element("p", "editorial-notice-feature__excerpt", excerpt));
    const action = link(latest, "editorial-notice-feature__action", "詳細を見る");
    body.append(action);
    feature.append(body);
    const featureList = element("ul", "editorial-notice-feature-list");
    featureList.append(feature);
    index.append(label("LATEST"), featureList);
    if (past.length > 0) {
      const rows = element("ul", "editorial-notice-rows");
      for (const notice of past) {
        const row = element("li", "editorial-notice-row");
        row.append(meta(notice), heading(notice, "editorial-notice-row__title"));
        rows.append(row);
      }
      index.append(label("PAST NEWS"), rows);
    }
    return index;
  };

  const updateNewsCarousels = () => {
    for (const carousel of document.querySelectorAll("[data-news-carousel]")) {
      const track = carousel.querySelector("[data-cms-notice-list]");
      const indicators = carousel.querySelector("[data-news-page-indicators]");
      const previous = carousel.querySelector('[data-news-direction="-1"]');
      const next = carousel.querySelector('[data-news-direction="1"]');
      if (!track || !indicators || !previous || !next) continue;

      if (carousel.dataset.newsCarouselBound !== "true") {
        carousel.dataset.newsCarouselBound = "true";
        carousel.addEventListener("click", (event) => {
          if (!(event.target instanceof Element)) return;
          const control = event.target.closest("[data-news-direction], [data-news-page]");
          if (!control || !carousel.contains(control)) return;
          const currentTrack = carousel.querySelector("[data-cms-notice-list]");
          if (!currentTrack) return;
          const scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth";

          if (control.dataset.newsPage !== undefined) {
            const pageCount = Math.max(1, Math.ceil(currentTrack.scrollWidth / Math.max(1, currentTrack.clientWidth)));
            const lastPage = pageCount - 1;
            const targetPage = Number(control.dataset.newsPage);
            const maxScroll = Math.max(0, currentTrack.scrollWidth - currentTrack.clientWidth);
            currentTrack.scrollTo({
              left: lastPage > 0 ? maxScroll * (targetPage / lastPage) : 0,
              behavior: scrollBehavior,
            });
            return;
          }

          currentTrack.scrollBy({
            left: Number(control.dataset.newsDirection) * currentTrack.clientWidth,
            behavior: scrollBehavior,
          });
        });
      }

      if (track.dataset.newsCarouselBound !== "true") {
        track.dataset.newsCarouselBound = "true";
        track.addEventListener("scroll", () => requestAnimationFrame(updateNewsCarousels), { passive: true });
      }

      const pageCount = Math.max(1, Math.ceil(track.scrollWidth / Math.max(1, track.clientWidth)));
      if (indicators.children.length !== pageCount || indicators.firstElementChild?.tagName !== "BUTTON") {
        indicators.replaceChildren();
        for (let index = 0; index < pageCount; index += 1) {
          const indicator = element("button", "home-news-indicator");
          indicator.type = "button";
          indicator.dataset.newsPage = String(index);
          indicator.setAttribute("aria-label", `お知らせ ${index + 1}ページ目へ`);
          indicators.append(indicator);
        }
      }

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const activePage = pageCount > 1 && maxScroll > 0
        ? Math.round((track.scrollLeft / maxScroll) * (pageCount - 1))
        : 0;
      [...indicators.children].forEach((indicator, index) => {
        if (index === activePage) indicator.setAttribute("aria-current", "true");
        else indicator.removeAttribute("aria-current");
        indicator.classList.toggle("home-news-indicator--current", index === activePage);
      });

      previous.disabled = maxScroll <= 1 || track.scrollLeft <= 1;
      next.disabled = maxScroll <= 1 || track.scrollLeft >= maxScroll - 1;
    }
  };

  const renderNoticeLists = (notices) => {
    const lists = [...document.querySelectorAll("[data-cms-notice-list]")];
    for (const list of lists) {
      const parsedLimit = Number(list.dataset.limit);
      list.replaceWith(createNoticeList(notices, {
        limit: list.dataset.limit === "" || !Number.isInteger(parsedLimit) ? undefined : parsedLimit,
        showPublishedDate: list.dataset.showPublishedDate !== "false",
        layout: list.dataset.layout ?? "list",
      }));
    }
    updateNewsCarousels();
  };

  const renderNewsPage = (notices, detailNotice) => {
    const content = document.querySelector("[data-cms-news-content]");
    const title = document.querySelector("[data-cms-news-title]");
    if (!content || !title || !requestedNoticeId) return;
    const notice = detailNotice ?? notices.find((item) => item.id === requestedNoticeId);
    content.replaceChildren();
    if (!notice) {
      title.textContent = "お知らせ一覧";
      title.classList.remove("editorial-page-title--article");
      content.append(createNoticeList(notices, { showPublishedDate: true }));
      document.title = initialTitle;
      return;
    }
    title.textContent = notice.title;
    title.classList.add("editorial-page-title--article");
    const article = element("article", "editorial-article");
    const time = element("time", "editorial-article__date", new Intl.DateTimeFormat("ja-JP", {
      year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Tokyo",
    }).format(new Date(notice.publishedAt)));
    time.dateTime = notice.publishedAt;
    const body = element("div", "editorial-article__body");
    appendSafeBody(body, notice.body);
    article.append(time, body);
    if (notice.linkUrl) {
      const paragraph = element("p", "editorial-article__related");
      const link = element("a", "editorial-button", "関連リンク");
      link.href = notice.linkUrl;
      paragraph.append(link);
      article.append(paragraph);
    }
    if (notice.attachments.length > 0) {
      const section = element("section", "editorial-attachments");
      section.setAttribute("aria-labelledby", "notice-attachments-title");
      const heading = element("h2", "editorial-attachments__title", "添付画像");
      heading.id = "notice-attachments-title";
      const images = element("div", "editorial-attachments__list");
      for (const attachment of notice.attachments) {
        if (attachment.expired) {
          const status = element("div", "editorial-empty editorial-empty--compact", "期限切れのため画像を表示できません。");
          status.setAttribute("role", "status");
          images.append(status);
          continue;
        }
        const figure = element("figure", "editorial-figure");
        const image = element("img");
        offerPreview(image, attachment, "(min-width: 1100px) 892px, calc(100vw - 120px)");
        image.src = attachment.path;
        image.alt = attachment.alt;
        image.width = attachment.width;
        image.height = attachment.height;
        image.loading = "lazy";
        image.decoding = "async";
        const responsive = Object.entries(attachment.responsive);
        if (responsive.length > 0) {
          const picture = element("picture");
          for (const [format, path] of responsive) {
            const source = element("source");
            source.type = `image/${format}`;
            source.srcset = path;
            picture.append(source);
          }
          picture.append(image);
          figure.append(picture);
        } else {
          figure.append(image);
        }
        images.append(figure);
      }
      section.append(heading, images);
      article.append(section);
    }
    const backParagraph = element("p", "editorial-article__back");
    const back = element("a", "editorial-back-link");
    back.href = "/news.html";
    back.append(document.createTextNode("お知らせ一覧へ戻る"));
    backParagraph.append(back);
    content.append(article, backParagraph);
    document.title = `${notice.title}｜お知らせ｜東京農工大学将棋部`;
  };

  const renderRecords = (records) => {
    const container = document.querySelector("[data-cms-record-list]");
    if (!container) return;
    container.replaceChildren();
    if (records.length === 0) {
      container.append(element("p", "editorial-empty", "現在、公開中の大会記録はありません。"));
      return;
    }
    for (const record of records) {
      const section = element("section", "editorial-record-year");
      const headingRow = element("div", "editorial-record-year__heading");
      const heading = element("h2", "editorial-record-year__title", record.year);
      const source = element("a", "home-editorial-link", "公式結果を見る");
      source.href = record.sourceUrl;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.append(element("span", "sr-only", "（新しいタブで開く）"));
      headingRow.append(heading, source);
      const list = element("ul", "editorial-record-list");
      for (const recordItem of record.items) {
        const item = element("li", `editorial-record-item${recordItem.highlight ? " editorial-record-item--highlight" : ""}`);
        const summary = element("div", "editorial-record-item__summary");
        summary.append(
          element("p", "editorial-record-item__event", recordItem.event),
          element("p", "editorial-record-item__detail", recordItem.detail),
        );
        const date = element("time", "editorial-record-item__date", recordItem.date);
        date.dateTime = recordItem.date.replaceAll(".", "-");
        item.append(
          date,
          summary,
          element("span", "editorial-record-item__result", recordItem.result),
        );
        list.append(item);
      }
      section.append(headingRow, list);
      container.append(section);
    }
  };

  const cmsPage = rootElement.dataset.page;
  const usesCmsData = ["home", "record", "news", "notice"].includes(cmsPage);

  // Measured in the next frame, so this script does not force the first layout.
  let newsFrame = 0;
  const scheduleNewsCarousels = () => {
    if (!newsFrame) newsFrame = requestAnimationFrame(() => { newsFrame = 0; updateNewsCarousels(); });
  };
  scheduleNewsCarousels();
  window.addEventListener("resize", scheduleNewsCarousels, { passive: true });

  if (shouldUseCms() && usesCmsData) {
    let syncInFlight;
    let hasLoggedFailure = false;
    let lastAttemptAt = 0;

    const sync = async () => {
      if (syncInFlight) return syncInFlight;
      const now = Date.now();
      if (now - lastAttemptAt < cmsRefreshIntervalMs) return;
      lastAttemptAt = now;
      rootElement.dataset.cmsSync = "loading";
      syncInFlight = fetchCmsSnapshot()
        .then((snapshot) => {
          renderNoticeLists(snapshot.notices);
          renderNewsPage(snapshot.notices);
          renderRecords(snapshot.records);
          rootElement.dataset.cmsSync = "ready";
          hasLoggedFailure = false;
        })
        .catch((error) => {
          rootElement.dataset.cmsSync = "fallback";
          if (!hasLoggedFailure) {
            console.warn("CMSの公開データを取得できないため、静的データを表示します。", error);
            hasLoggedFailure = true;
          }
        })
        .finally(() => { syncInFlight = undefined; });
      return syncInFlight;
    };

    const scheduleSync = () => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => { void sync(); }, { timeout: 1000 });
      } else {
        window.setTimeout(() => { void sync(); }, 0);
      }
    };

    // The news, notice and record pages are built from the CMS data, so it is fetched straight away there; the home page only
    // refreshes its news section, so it waits until the main thread is idle.
    if (cmsPage === "home") scheduleSync();
    else void sync();
    window.setInterval(() => {
      if (document.visibilityState === "visible") scheduleSync();
    }, cmsRefreshIntervalMs);
    window.addEventListener("focus", scheduleSync);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") scheduleSync();
    });
  }
}

// The enhancements below load once the page has loaded and the main thread is idle, so they never hold up its first paint.
const afterLoad = (task, delay = 0) => {
  const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(task, { timeout: 1200 }) : setTimeout(task, 200));
  const run = () => setTimeout(idle, delay);
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
};

// Shippori Mincho joins after the first paint: the text shows in the fallback serif until it arrives (its Japanese is full-width,
// so nothing moves), and <html> gets .fonts-loaded once both weights are in. It waits until the hero's opening has played (and so
// stays clear of the largest paint), and both weights go in together, so the page is laid out again once rather than mid-animation.
afterLoad(() => {
  const done = () => document.documentElement.classList.add("fonts-loaded");
  if (!("fonts" in document) || typeof FontFace !== "function") return done();
  const faces = [[minchoRegular, "400"], [mincho700, "700"]].map(([url, weight]) => {
    try {
      return new FontFace("Shippori Mincho", `url("${url}") format("woff2")`, { weight, style: "normal", display: "swap" }).load();
    } catch (error) {
      return Promise.reject(error);
    }
  });
  Promise.allSettled(faces).then((results) => {
    results.forEach((result) => { if (result.status === "fulfilled") document.fonts.add(result.value); });
    done();
  });
}, 3000);

// Draw the hero piece as a solid 3D piece where WebGPU is available; the module loads only then. It follows the CSS animation
// clocks, so it picks the intro up wherever it has got to.
const heroStage = document.querySelector(".home-hero-stage");
if (heroStage && "gpu" in navigator) afterLoad(() => {
  import("./hero-piece-webgpu.js")
    .then(({ mountHeroPiece }) => mountHeroPiece(heroStage.closest("section")))
    .catch(() => {});
});

// Sections below the hero move at different speeds by colour as the page scrolls; loaded only where motion is welcome.
const depthRoots = Array.from(document.querySelectorAll("[data-home-page=\"true\"] main > section:first-child, .home-editorial, .home-news-section"));
if (depthRoots.length && !reducedMotionQuery.matches) afterLoad(() => {
  import("./home-depth.js")
    .then(({ mountDepth }) => mountDepth(depthRoots))
    .catch(() => {});
});

// The footer button gives way to the contact address, or to the note after it when the address cannot be shown.
const contactButton = document.querySelector("[data-contact-reveal]");
contactButton?.addEventListener("click", async (event) => {
  let shown = contactButton.nextElementSibling;
  try {
    const { openContactLink } = await import("./contact-reveal.js");
    shown = await openContactLink(event);
  } catch {
    shown.hidden = false;
  }
  const focused = document.activeElement === contactButton;
  contactButton.replaceWith(shown);
  if (focused) shown.focus();
}, { once: true });
