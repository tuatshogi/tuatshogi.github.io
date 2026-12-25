import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  ogImage,
  pageDefinitionList,
  siteOrigin,
} from "../src/data/pageDefinitions.js";
import { buildCspPolicy, cmsOrigin } from "./csp.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const stableFaviconPattern = /<link rel="icon" href="(?:\.\/|\/)favicon\.ico" type="image\/x-icon">/;
const expectedBodyText = {
  home: "活動概要",
  entry: "入部・見学方法",
  introduce: "日頃の活動",
  record: "2026年度（令和8年度）",
  news: "お知らせ一覧",
};

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

for (const page of pageDefinitionList) {
  const html = await readFile(resolve(projectRoot, page.outputFile), "utf8");

  assert(!html.includes("<!--ssr-outlet-->"), `${page.outputFile}: SSR outlet remains`);
  assert.match(html, /<div id="root"[^>]*>\s*</, `${page.outputFile}: root has no prerendered markup`);
  assert(html.includes(`<title>${escapeHtml(page.title)}</title>`), `${page.outputFile}: title mismatch`);
  assert(
    html.includes(`<meta name="description" content="${escapeHtml(page.description)}">`),
    `${page.outputFile}: description mismatch`,
  );
  assert(
    html.includes(`<link rel="canonical" href="${page.canonicalUrl}">`),
    `${page.outputFile}: canonical mismatch`,
  );
  assert(html.includes(`<meta property="og:url" content="${page.canonicalUrl}">`));
  assert(html.includes(`<meta property="og:image" content="${ogImage.url}">`));
  assert(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.match(html, stableFaviconPattern, `${page.outputFile}: stable favicon URL missing`);
  assert(!html.includes("favicon-") && !html.includes("favicon.ico?"), `${page.outputFile}: unstable favicon URL remains`);
  assert(html.includes("<h1"), `${page.outputFile}: h1 missing`);
  const expectedText = expectedBodyText[page.id] ?? page.title.split("｜", 1)[0];
  assert(html.includes(escapeHtml(expectedText)), `${page.outputFile}: expected body text missing`);
  assert(!html.includes("top.html"), `${page.outputFile}: legacy top.html link remains`);
  assert(!html.includes("/src/"), `${page.outputFile}: unbuilt source URL remains`);

  const expectedCsp = buildCspPolicy(html);
  assert(
    html.includes(`<meta http-equiv="Content-Security-Policy" content="${expectedCsp}">`),
    `${page.outputFile}: Content-Security-Policy meta tag missing or out of sync`,
  );
  assert(!expectedCsp.includes("script-src 'self' 'unsafe-inline'"), `${page.outputFile}: unsafe-inline script allowed`);
  assert(!expectedCsp.includes("'unsafe-eval'"), `${page.outputFile}: unsafe-eval allowed`);
  assert(expectedCsp.includes(`connect-src 'self' ${cmsOrigin}`), `${page.outputFile}: unexpected connect-src`);

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s);
  if (page.id === "home") {
    assert(jsonLdMatch, "index.html: Organization JSON-LD missing");
    const structuredData = JSON.parse(jsonLdMatch[1]);
    assert.equal(structuredData["@type"], "Organization");
    assert.equal(structuredData.url, `${siteOrigin}/`);
  } else {
    assert.equal(jsonLdMatch, null, `${page.outputFile}: unexpected JSON-LD`);
  }
}

const topHtml = await readFile(resolve(projectRoot, "top.html"), "utf8");
assert(topHtml.includes('<meta http-equiv="refresh" content="0; url=/">'));
assert(topHtml.includes(`<link rel="canonical" href="${siteOrigin}/">`));
assert.match(topHtml, stableFaviconPattern, "top.html: stable favicon URL missing");
assert(!topHtml.includes("favicon-") && !topHtml.includes("favicon.ico?"), "top.html: unstable favicon URL remains");
assert(topHtml.includes('<a href="/">'));
assert(!topHtml.includes("src/main.jsx"));
assert(
  topHtml.includes(`<meta http-equiv="Content-Security-Policy" content="${buildCspPolicy(topHtml)}">`),
  "top.html: Content-Security-Policy meta tag missing or out of sync",
);

const sitemap = await readFile(resolve(projectRoot, "sitemap.xml"), "utf8");
for (const page of pageDefinitionList) {
  assert(sitemap.includes(`<loc>${page.canonicalUrl}</loc>`));
}
assert.equal((sitemap.match(/<loc>/g) || []).length, pageDefinitionList.length);
assert(!sitemap.includes("top.html"));

const robots = await readFile(resolve(projectRoot, "robots.txt"), "utf8");
// Read as simple crawlers do: the first group that holds a part of the bot's own name counts, and "*" holds for every bot.
const robotsGroups = robots.split("\n\n").map((group) => ({
  names: [...group.matchAll(/^User-agent: (.+)$/gm)].map(([, name]) => name.toLowerCase()),
  rule: group.match(/^(Allow|Disallow): \/$/m)?.[1],
}));
const robotsRule = (bot) => robotsGroups.find(({ names }) => names.some((name) => name === "*" || bot.toLowerCase().includes(name)))?.rule;
for (const bot of ["Googlebot", "Googlebot-Image", "Bingbot", "Twitterbot", "facebookexternalhit"]) {
  assert.equal(robotsRule(bot), "Allow", `robots.txt: ${bot} must stay allowed`);
}
for (const bot of ["GPTBot", "ClaudeBot", "CCBot", "Bytespider", "Google-Extended", "Applebot-Extended", "Scrapy", "curl", "UnknownBot"]) {
  assert.equal(robotsRule(bot), "Disallow", `robots.txt: ${bot} must be refused`);
}
assert(robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`));

const headersFile = await readFile(resolve(projectRoot, "_headers"), "utf8");
assert(headersFile.includes("Content-Security-Policy: frame-ancestors 'self'"));
assert(headersFile.includes("X-Frame-Options: SAMEORIGIN"));

const ogPath = resolve(projectRoot, "og-image.jpg");
const [ogMetadata, ogStats] = await Promise.all([sharp(ogPath).metadata(), stat(ogPath)]);
assert.equal(ogMetadata.width, ogImage.width);
assert.equal(ogMetadata.height, ogImage.height);
assert(ogStats.size <= 300 * 1024, `og-image.jpg exceeds 300 kB: ${ogStats.size}`);

const organizationLogo = await sharp(resolve(projectRoot, "organization-logo.png")).metadata();
assert.equal(organizationLogo.width, 512);
assert.equal(organizationLogo.height, 512);

console.log(`SEO checks passed for ${pageDefinitionList.length} canonical pages.`);
