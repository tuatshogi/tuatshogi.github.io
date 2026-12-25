// Writes src/data/contact.js: the club's contact address, sealed so that neither the site nor this public repository holds it
// as text. src/contact-reveal.js opens it. Usage: npm run contact:set -- <address>
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const address = process.argv[2]?.trim() ?? "";

if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(address)) {
  console.error("使い方: npm run contact:set -- 連絡先メールアドレス");
  process.exit(1);
}

const key = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const cryptoKey = await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt"]);
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cryptoKey, new TextEncoder().encode(address));
const base64 = (bytes) => Buffer.from(bytes).toString("base64");

await writeFile(resolve(projectRoot, "src/data/contact.js"), `// The club's contact address, sealed. Written by scripts/seal-contact.mjs: run \`npm run contact:set -- <address>\` to change it.
// The key sits next to it, so this is no secret; it only keeps the address from being read as text by crawlers and AI models.
export const sealedContact = {
  key: "${base64(key)}",
  iv: "${base64(iv)}",
  data: "${base64(data)}",
};
`);

console.log("src/data/contact.js を更新しました。続けて npm run build を実行してください。");
