import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageDefinitionList, siteOrigin } from "../src/data/pageDefinitions.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = resolve(projectRoot, "dist");

await mkdir(distRoot, { recursive: true });

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pageDefinitionList.map(
    (page) => `  <url>\n    <loc>${page.canonicalUrl}</loc>\n  </url>`,
  ),
  "</urlset>",
  "",
].join("\n");

// Search engines (Yahoo! JAPAN shows Google's results), and the fetchers behind link cards on X, LINE and Facebook, Discord and
// Slack. Every other crawler is refused.
const allowedBots = [
  "Googlebot",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  "Twitterbot",
  "facebookexternalhit",
  "Discordbot",
  "Slackbot",
  "Slackbot-LinkExpanding",
];

// Refused by "*" already; named as well for the crawlers that only heed their own name.
const blockedBots = [
  // AI / LLM training and scraping crawlers
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  "PerplexityBot",
  "Perplexity-User",
  "Cohere-ai",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "Omgili",
  "YouBot",
  // Bulk scrapers and automated script HTTP clients
  "AhrefsBot",
  "SemrushBot",
  "DotBot",
  "MJ12bot",
  "BLEXBot",
  "DataForSeoBot",
  "PetalBot",
  "Scrapy",
  "python-requests",
  "Go-http-client",
  "curl",
  "wget",
];

// The refused names come first, because simple crawlers follow the first group that holds a part of their own name:
// "Applebot" is a part of "Applebot-Extended".
const robots = [
  ...blockedBots.map((bot) => `User-agent: ${bot}`),
  "Disallow: /",
  "",
  ...allowedBots.map((bot) => `User-agent: ${bot}`),
  "Allow: /",
  "",
  "User-agent: *",
  "Disallow: /",
  "",
  `Sitemap: ${siteOrigin}/sitemap.xml`,
  "",
].join("\n");

await Promise.all([
  writeFile(resolve(distRoot, "sitemap.xml"), sitemap),
  writeFile(resolve(distRoot, "robots.txt"), robots),
]);

console.log("Generated sitemap.xml and robots.txt.");
