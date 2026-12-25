import { sealedContact } from "./data/contact.js";

const bytes = (base64) => Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));

export async function openAddress() {
  const key = await crypto.subtle.importKey("raw", bytes(sealedContact.key), "AES-GCM", false, ["decrypt"]);
  const opened = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes(sealedContact.iv) },
    key,
    bytes(sealedContact.data),
  );
  return new TextDecoder().decode(opened);
}

// The mail link for a visitor's own press. A click made by a script, or in a browser that says it is automated, gets none.
export async function openContactLink(event) {
  if (!event.isTrusted || navigator.webdriver) throw new Error("The contact address opens only for a visitor's own press.");
  const address = await openAddress();
  const link = document.createElement("a");
  link.href = `mailto:${address}`;
  link.textContent = address;
  link.className = "inline-flex min-h-[44px] items-center rounded underline decoration-white/30 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
  return link;
}
