import { site } from "@/lib/content";

/** The one address that is the real site. A copy on a laptop, a preview or a test never sends anything. */
const HOME = "sudabehzolfikhorram.github.io", SENT = "visit-told", MINE = "visit-mine";

/**
 * Lets Sudabeh know that somebody is looking at the site, once per visit. It says only which page they came in on, from which
 * site, and whether it is a phone or a computer. Nothing in it tells who they are. Open the site once with #its-me at the end of
 * the address, and that browser is never counted.
 */
export function tellVisit() {
  try {
    if (location.hash === "#its-me") localStorage.setItem(MINE, "1");
    if (location.hostname !== HOME || navigator.webdriver || !site.contactEndpoint || localStorage.getItem(MINE) || sessionStorage.getItem(SENT)) return () => {};
  } catch { return () => {}; }
  // Somebody who leaves within a few seconds, and a tab nobody looks at, are not a visit.
  let left = 6;
  const timer = window.setInterval(() => {
    if (document.visibilityState !== "visible" || --left > 0) return;
    window.clearInterval(timer);
    try { if (sessionStorage.getItem(SENT)) return; sessionStorage.setItem(SENT, "1"); } catch { return; }
    let from = "";
    try { const host = new URL(document.referrer).hostname; if (host !== HOME) from = host; } catch {}
    const body = JSON.stringify({ action: "visit", page: location.pathname, from, device: matchMedia("(pointer: coarse)").matches ? (innerWidth < 760 ? "phone" : "tablet") : "computer" });
    void fetch(site.contactEndpoint, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" } }).catch(() => {});
  }, 1000);
  return () => window.clearInterval(timer);
}
