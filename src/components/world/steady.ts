let probe: HTMLElement | null = null;
/**
 * The height that every `svh` on the page is measured in. On a phone the address bar goes away while you scroll, and
 * `innerHeight` grows with it. The page does not, so whatever follows the scrolling has to use this height.
 */
export function steady() {
  if (!probe) {
    probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    document.body.append(probe);
  }
  return probe.offsetHeight || innerHeight;
}

/** On a phone, upright or on its side, Nabat always opens as a sheet at the bottom. The same words are in world.css. */
export const SHEET = "(max-width: 760px), (max-height: 480px) and (pointer: coarse)";
