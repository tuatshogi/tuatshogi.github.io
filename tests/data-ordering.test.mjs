import assert from "node:assert/strict";
import { sortNoticesByPublishedAt } from "../src/data/notices.js";
import { noticeCoverImage, noticeExcerpt } from "../src/data/publication.js";
import { records, sortRecordsByPublishedAt } from "../src/data/records.js";

const notices = sortNoticesByPublishedAt([
  { id: "older", publishedAt: "2026-08-01T09:00:00+09:00" },
  { id: "newer", publishedAt: "2026-08-01T18:00:00+09:00" },
]);
assert.deepEqual(notices.map((notice) => notice.id), ["newer", "older"]);

const sameTimeNotices = sortNoticesByPublishedAt([
  { id: "low", publishedAt: "2026-08-02T09:00:00+09:00", sortOrder: 20 },
  { id: "high", publishedAt: "2026-08-02T09:00:00+09:00", sortOrder: 10 },
]);
assert.deepEqual(sameTimeNotices.map((notice) => notice.id), ["high", "low"]);

const seasons = sortRecordsByPublishedAt([
  { year: "older", publishedAt: "2026-01-01T00:00:00Z", sortOrder: -100 },
  { year: "newer", publishedAt: "2026-02-01T00:00:00Z", sortOrder: 100 },
]);
assert.deepEqual(seasons.map((season) => season.year), ["newer", "older"]);

const sameDateSeasons = sortRecordsByPublishedAt([
  { year: "2025年度", publishedAt: "2026-08-01T00:00:00Z", sortOrder: 0 },
  { year: "2026年度", publishedAt: "2026-08-01T00:00:00Z", sortOrder: 0 },
]);
assert.deepEqual(sameDateSeasons.map((season) => season.year), ["2026年度", "2025年度"]);
assert.deepEqual(records.map((season) => season.year), [
  "2026年度（令和8年度）",
  "2025年度（令和7年度）",
  "2024年度（令和6年度）",
  "2023年度（令和5年度）",
  "2022年度（令和4年度）",
]);

console.log("Publication ordering checks passed.");

// The news index shows the first paragraph of the newest notice and its first usable image.
assert.equal(noticeExcerpt("一行目。\n二行目。\n\n二段落目。"), "一行目。\n二行目。");
assert.equal(noticeExcerpt("\n\n  先頭の空行と空白を除く。  \n  \n後の段落。"), "先頭の空行と空白を除く。");
assert.equal(noticeExcerpt(" \n \n "), "");
assert.equal(noticeExcerpt("x".repeat(120)), "x".repeat(120));
assert.equal(noticeExcerpt(`${"x".repeat(118)} yz`), `${"x".repeat(118)} y…`);
assert.equal(noticeExcerpt(`${"x".repeat(119)} yz`), `${"x".repeat(119)}…`);
assert.equal(noticeExcerpt("😀".repeat(121)), `${"😀".repeat(120)}…`);

const expiredImage = { id: "expired", expired: true, path: "/kept-path.webp" };
const removedImage = { id: "removed", expired: false, path: "" };
const usableImage = { id: "usable", expired: false, path: "/usable.webp" };
assert.equal(noticeCoverImage({ attachments: [expiredImage, removedImage, usableImage] }), usableImage);
assert.equal(noticeCoverImage({ attachments: [expiredImage] }), undefined);
assert.equal(noticeCoverImage({ attachments: [] }), undefined);

console.log("Notice summary checks passed.");
