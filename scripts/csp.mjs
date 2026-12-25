import { createHash } from "node:crypto";

export const cmsOrigin = "https://mycraft-cms.tuatshogi.workers.dev";

const scriptTagPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const cspMetaPattern = /\s*<meta\b[^>]*\bhttp-equiv=["']Content-Security-Policy["'][^>]*>/gi;

function isExecutableInlineScript(attributes) {
  if (/\bsrc\s*=/i.test(attributes)) return false;
  const typeMatch = attributes.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if (!typeMatch) return true;
  const type = (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? "").trim().toLowerCase();
  if (!type || type === "module") return true;
  return /^(?:text|application)\/(?:x-)?(?:java|ecma)script$/.test(type);
}

export function computeInlineScriptHashes(html) {
  const hashes = new Set();
  for (const [, attributes, content] of html.matchAll(scriptTagPattern)) {
    if (!isExecutableInlineScript(attributes)) continue;
    const normalized = content.replace(/\r\n?/g, "\n");
    if (!normalized) continue;
    const digest = createHash("sha256").update(normalized, "utf8").digest("base64");
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes];
}

export function buildCspPolicy(html) {
  const scriptSources = ["'self'", ...computeInlineScriptHashes(html)].join(" ");
  return [
    "default-src 'none'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${cmsOrigin}`,
    "font-src 'self'",
    `connect-src 'self' ${cmsOrigin}`,
    "base-uri 'self'",
    "form-action 'none'",
    "object-src 'none'",
  ].join("; ");
}

export function injectCspMeta(html) {
  const cleaned = html.replace(cspMetaPattern, "");
  const policy = buildCspPolicy(cleaned);
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;

  if (/<meta\b[^>]*\bname=["']viewport["'][^>]*>/i.test(cleaned)) {
    return cleaned.replace(
      /(<meta\b[^>]*\bname=["']viewport["'][^>]*>)/i,
      `$1\n  ${metaTag}`,
    );
  }
  if (/<meta\b[^>]*\bcharset=/i.test(cleaned)) {
    return cleaned.replace(/(<meta\b[^>]*\bcharset=[^>]*>)/i, `$1\n  ${metaTag}`);
  }
  return cleaned.replace(/<head>/i, `<head>\n  ${metaTag}`);
}

export function cspPlugin() {
  return {
    name: "tuatshogi-csp",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return injectCspMeta(html);
      },
    },
  };
}
