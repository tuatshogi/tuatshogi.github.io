import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openAddress } from "../src/contact-reveal.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// The sealed contact opens to one well-formed address. CI logs are public, so no failure in this file prints an address.
const address = await openAddress();
assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address), "src/data/contact.js does not open to an address");

// GitHub Pages serves the whole repository, so nothing that git tracks, or would add, may hold an address as text: pages,
// scripts, sources and documents alike.
const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: projectRoot, encoding: "utf8" })
  .split("\0")
  .filter((file) => statSync(resolve(projectRoot, file), { throwIfNoEntry: false })?.isFile());
assert(files.includes("index.html") && files.some((file) => file.startsWith("assets/contact-reveal-")));

const addressPattern = /[a-z0-9._%+-]+(?:@|＠|%40|&(?:#0*64|#x0*40|commat);?)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/i;
for (const file of files) {
  const content = await readFile(resolve(projectRoot, file));
  assert(!content.includes(address), `${file} holds the contact address as text`);
  // Pictures and fonts may look like an address by chance, and npm's lock file quotes package authors' own.
  if (content.includes(0) || file === "package-lock.json") continue;
  const text = content.toString();
  assert(!addressPattern.test(text), `${file} holds an email address as text`);
  if (file.endsWith(".html")) assert(!/mailto:/i.test(text), `${file} holds a mail link`);
}

console.log(`Contact address checks passed for ${files.length} files.`);
