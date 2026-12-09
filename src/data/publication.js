function isSafePath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return false;
  }

  try {
    const decoded = decodeURIComponent(value);
    return !/[\u0000-\u001f\u007f\\]/.test(decoded) &&
      !decoded.split(/[/?#]/).includes("..") &&
      !decoded.split("/").includes(".");
  } catch {
    return false;
  }
}

export function isSafeNoticeUrl(value) {
  if (isSafePath(value)) return true;
  if (typeof value !== "string" || /[\u0000-\u001f\u007f]/.test(value)) return false;

  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username && !url.password;
  } catch {
    return false;
  }
}

export function sortNoticesByPublishedAt(items) {
  return items.toSorted((a, b) =>
    Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
    (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
    a.id.localeCompare(b.id),
  );
}

export function sortRecordsByPublishedAt(items) {
  return items.toSorted((a, b) =>
    Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
    a.sortOrder - b.sortOrder ||
    b.year.localeCompare(a.year, "ja"),
  );
}

export function isPublicationDue(publishedAt, now = Date.now()) {
  const timestamp = Date.parse(publishedAt);
  return Number.isFinite(timestamp) && timestamp <= now;
}

export function noticeHref(id) {
  return `/news.html?id=${encodeURIComponent(id)}`;
}

// The news index shows the first paragraph of the newest notice, keeping its line breaks.
export function noticeExcerpt(body, maxLength = 120) {
  const lines = body.trim().split(/\n\s*\n/, 1)[0].split("\n").map((line) => line.trim()).filter(Boolean);
  const characters = Array.from(lines.join("\n"));
  return characters.length > maxLength
    ? `${characters.slice(0, maxLength).join("").trimEnd()}…`
    : characters.join("");
}

export function noticeCoverImage(notice) {
  return notice.attachments.find((attachment) => !attachment.expired && attachment.path);
}
