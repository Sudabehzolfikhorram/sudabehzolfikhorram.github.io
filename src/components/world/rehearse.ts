const seen = new Set<string>();

/**
 * The first time a browser paints a new kind of glass or glow it can stop for half a second. So everything further down is
 * painted once, too faint to see, just after the page has opened, and never in the middle of a scroll. Once per visit is enough.
 */
export function rehearse(name: string, start: () => (() => void) | void) {
  if (seen.has(name)) return () => {};
  let off = false, wait = 0, end: (() => void) | void;
  const stop = () => { end?.(); end = undefined; };
  const go = async () => {
    await document.fonts?.ready;
    if (off) return;
    wait = window.setTimeout(() => { seen.add(name); end = start(); wait = window.setTimeout(stop, 600); }, 250);
  };
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  return () => { off = true; clearTimeout(wait); removeEventListener("load", go); stop(); };
}
