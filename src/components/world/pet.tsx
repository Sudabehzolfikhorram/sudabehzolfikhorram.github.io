"use client";

import { type Ref, useEffect, useRef } from "react";
import { VISIT, type Visit } from "./api";
import { clamp01, damp, smooth } from "./noise";
import type { Lang } from "./lang";
import { petTail } from "./pet-tail";
import { SHEET } from "./steady";

type Mood = "free" | "open" | "thinking" | "speaking";
const SIZE = 176, HIT = 84;
/** Times it is dragged from side to side: at PLAY it thanks you, at HURT it bursts. A pause of REST seconds starts the count again. */
const PLAY = 3, HURT = 6, REST = 5, STROKE = 60;
const LINES: Record<Lang, { ask: string; held: string; thanks: string; dizzy: string; back: string; hurt: string }> = {
  en: { ask: "Ask me", held: "Want to play?", thanks: "Thanks for playing with me! This star is for you.", dizzy: "Careful, I’m getting dizzy.", back: "Good as new!", hurt: "<strong>Please be friends with Nabat.</strong>Go easy on it. It’s a little hurt right now." },
  fa: { ask: "از من بپرس", held: "بازی کنیم؟", thanks: "مرسی که باهام بازی کردی! این ستاره برای تو.", dizzy: "یواش‌تر، سرم گیج رفت.", back: "حالم خوب شد!", hurt: "<strong>لطفاً با نبات دوست باش.</strong>کمی آرام‌تر. الان یک‌کم زخمی شده." },
};

/**
 * Nabat is a star, and it lives on the page: it drifts between empty spots, never settles on words, watches the pointer,
 * holds still when you come close, and stops right where it is when you press it. You can also pick it
 * up and drag it from side to side. After three times it says thank you and gives you a star. After six it is too much: it gets
 * dizzy and bursts; the pieces find their way back, and it returns with a plaster.
 */
export function Pet({ lang, mood, onPress, ref }: { lang: Lang; mood: Mood; onPress: () => void; ref?: Ref<HTMLButtonElement> }) {
  const box = useRef<HTMLDivElement>(null), tail = useRef<HTMLCanvasElement>(null), canvas = useRef<HTMLCanvasElement>(null), note = useRef<HTMLParagraphElement>(null), now = useRef(mood), tongue = useRef(lang);
  useEffect(() => { now.current = mood; }, [mood]);
  useEffect(() => { tongue.current = lang; const tag = box.current?.querySelector(".pet-tag"); if (tag && !box.current?.hasAttribute("data-say")) tag.textContent = LINES[lang].ask; }, [lang]);

  useEffect(() => {
    const el = box.current, cv = canvas.current, tv = tail.current, plea = note.current;
    const press = el?.querySelector("button"), tagText = el?.querySelector<HTMLElement>(".pet-tag");
    if (!el || !cv || !tv || !press || !tagText || !plea) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wake = calm ? null : petTail(tv);
    let raf = 0, live = true, draw: ((s: Look) => void) | null = null, drop = () => {};
    const me = { x: innerWidth * 0.86, y: innerHeight + 90, vx: 0, vy: 0 }, from = { x: 0, y: 0 }, to = { x: document.querySelector(".tale") ? innerWidth * (innerWidth > 760 ? 0.47 : 0.8) : document.querySelector(".file, .case") ? innerWidth - (innerWidth > 760 ? 74 : 34) : innerWidth * 0.88, y: innerHeight * (document.querySelector(".tale") ? (innerWidth > 760 ? 0.8 : 0.9) : innerWidth > 760 ? 0.62 : document.querySelector(".file, .case, .about") ? 0.91 : 0.86) }, bend = { x: 0, y: 0 }, mouse = { x: -999, y: -999 };
    const hold = { on: false, moved: false, x: 0, y: 0, ox: 0, oy: 0, hx: 0, hy: 0 };
    let rested = -1, dizzy = 0, gone = false, size = 1, patched = false, look = 0, said = 0, fade = 0;
    let fly = 1, span = 1, wait = 7, settle = 0, clock = 0, last = 0, spin = 0, near = 0, scroll = scrollY, drift = 0, blink = 3, hop = 0, seen = scrollY, rush = 0, lag = 0, lx = 0, ly = 0;
    /** Smaller windows get a smaller star. */
    const big = () => Math.max(0.64, Math.min(1, innerWidth / 1440, innerHeight / 860));
    const short = () => document.documentElement.scrollHeight < innerHeight * 2;
    const phone = () => innerWidth <= 760, sheet = matchMedia(SHEET), panel = document.querySelector<HTMLElement>(".dock");
    /** On a phone there is no empty margin. It keeps to the right edge, as low as it can be without standing on a line of words. */
    const line = document.createRange();
    const onWords = (x: number, y: number) => [...document.querySelectorAll<HTMLElement>(".world main :is(h1,h2,h3,p,li,dt,dd,a,button,strong,figcaption,time,label,summary,.tags span)")].some((e) => {
      const b = e.getBoundingClientRect(), hit = (r: DOMRect) => r.width > 0 && r.left < x + 26 && r.right > x - 26 && r.top < y + 25 && r.bottom > y - 25;
      if (!hit(b) || e.matches("[data-zoom]") || !e.textContent?.trim()) return false;
      if (e.matches(".btn")) return true;
      line.selectNodeContents(e);
      return [...line.getClientRects()].some(hit);
    });
    const corner = () => {
      const x = innerWidth - 34;
      for (let y = 0.92; y > 0.14; y -= 0.05) if (!onWords(x, innerHeight * y)) return { x, y: innerHeight * y };
      return { x, y: innerHeight * 0.92 };
    };
    /** With all the projects out there is one free place: next to their title, or at the side of a wide window. */
    const spare = () => innerHeight < 480 ? { x: innerWidth * 0.39, y: 78 } : { x: innerWidth - 60, y: 98 };
    const busy = ".world main :is(a,button,input,h1,h2,p,.offer,.letter),.world-head :is(a)";
    /** `tag` leaves room for the words under it as well. */
    let words: HTMLElement[] = [], fresh = -9;
    const empty = (x: number, y: number, tag = false) => {
      // Looking for every word on the page is slow, so it is done once a second at most.
      if (clock - fresh > 1) { fresh = clock; words = [...document.querySelectorAll<HTMLElement>(busy)].filter((e) => !el.contains(e)); }
      return !words.some((e) => {
      const r = e.getBoundingClientRect(), k = big();
      return r.width > 0 && r.left < x + (tag ? 112 : 58 * k) && r.right > x - (tag ? 112 : 58 * k) && r.top < y + (tag ? 96 : 50 * k) && r.bottom > y - 54 * k && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      });
    };
    /** Somewhere free: beside Sudabeh, never over them or over words. */
    const file = () => Boolean(document.querySelector(".file, .about, .case")), margin = () => phone() ? corner() : ({ x: innerWidth - 74, y: innerHeight * (0.45 + Math.random() * 0.42) });
    const among = () => !short() && document.querySelector(".wall") && scrollY > innerHeight * 0.55 && scrollY < innerHeight * 1.75;
    const next = (tag = false) => {
      if (file()) return margin();
      if (phone()) return among() ? { x: innerWidth - 36, y: 90 } : scrollY < innerHeight * 0.3 && !short() ? { x: innerWidth * (0.7 + Math.random() * 0.16), y: innerHeight * (0.88 + Math.random() * 0.04) } : short() ? { x: innerWidth - 38, y: innerHeight * 0.86 } : corner();
      // While all the projects are out, the free place is under them.
      if (among()) return innerWidth > 860 && innerHeight > 480 ? { x: innerWidth - 44, y: innerHeight * (0.3 + Math.random() * 0.55) } : spare();
      const s = scrollY / innerHeight, open = s < 0.2 || s > 5.2 || short(), start = s < 0.2 && !short();
      for (let i = 0; i < 40; i++) {
        const side = !short() && Math.random() < 0.5 ? 0.05 + Math.random() * 0.1 : 0.85 + Math.random() * 0.1;
        const above = Math.random() < 0.6;
        const x = (start ? 0.34 + Math.random() * 0.62 : open ? side : above ? 0.46 + Math.random() * 0.48 : 0.06 + Math.random() * 0.16) * innerWidth, y = open ? innerHeight * (0.24 + Math.random() * 0.62) : above ? 96 : innerHeight * (0.88 + Math.random() * 0.03);
        // On the first page it keeps clear of the hole and the person.
        if (start && Math.hypot(x - innerWidth * 0.7, y - innerHeight * 0.52) < innerHeight * 0.36) continue;
        const p = { x: Math.max(112, Math.min(innerWidth - 118, x)), y };
        if (Math.hypot(p.x - me.x, p.y - me.y) > 160 && empty(p.x, p.y, tag)) return p;
      }
      // Nothing new is free: stay if this is a good place, or else take the lower left corner, which is always kept clear.
      if (empty(me.x, me.y) && me.y < innerHeight - 40) return { x: me.x, y: me.y };
      return start ? { x: innerWidth * 0.47, y: innerHeight * 0.86 } : open ? { x: innerWidth - 118, y: innerHeight * 0.5 } : innerWidth < innerHeight ? { x: innerWidth - 90, y: innerHeight * 0.92 } : { x: innerWidth * 0.12, y: innerHeight * 0.9 };
    };
    const go = (p: { x: number; y: number }, fast = false) => {
      from.x = me.x; from.y = me.y; to.x = p.x; to.y = p.y;
      const d = Math.hypot(p.x - me.x, p.y - me.y);
      bend.x = (from.x + p.x) / 2; bend.y = Math.max(40, Math.min(from.y, p.y) - d * 0.22);
      span = fast ? 0.75 : 1.3 + d / 700;
      fly = 0;
    };
    /** Someone asked it to come over: it goes there, says hello, and leaves again. */
    let visit: (Visit & { left: number }) | null = null;
    const onVisit = (e: Event) => { if (now.current !== "free" || gone || hold.on) return; const v = (e as CustomEvent<Visit>).detail; visit = { ...v, left: v.seconds + 1.1 }; };
    let seat = { x: me.x, y: me.y }, was: Mood = "free", hurry = false, back = { x: 0, y: 0 };
    const rest = () => file() ? margin() : phone() ? next() : among() ? (innerWidth > 860 && innerHeight > 480 ? { x: innerWidth - 44, y: innerHeight * 0.7 } : spare()) : { x: innerWidth - 74, y: innerHeight * 0.62 };
    const crack = () => {
      gone = true; fade = 0; hold.on = false;
      delete el.dataset.held;
      el.dataset.gone = "";
      wake?.burst(me.x, me.y);
      tv.dataset.burst = "";
      plea.dataset.on = "";
      plea.lang = tongue.current; plea.innerHTML = LINES[tongue.current].hurt;
      back = calm ? rest() : next(true);
    };
    /** The words keep their size when the star is small, and never leave the page. */
    const place = () => { const k = big(), half = tagText.offsetWidth / 2 + 10; tagText.style.setProperty("--k", (1 / k).toFixed(3)); tagText.style.setProperty("--aside", `${((Math.max(half, Math.min(innerWidth - half, me.x)) - me.x) / k).toFixed(1)}px`); };
    const tell = (words: string, seconds: number) => { tagText.textContent = words; el.dataset.say = ""; said = seconds; };
    /** One way and back again is two. `count` is how many times it was dragged across, `rest` how long since the last one. */
    const swing = { x: 0, y: 0 };
    let count = 0, idle = 0;
    const stroke = () => {
      count++; idle = 0;
      if (count === PLAY) {
        hop = 1;
        wake?.toss(me.x, me.y);
        if (!calm) spin += Math.PI * 2;
        tell(LINES[tongue.current].thanks, 4);
      } else if (count >= HURT) { count = 0; crack(); } else if (count > PLAY) { dizzy = Math.max(dizzy, count === HURT - 1 ? 0.85 : 0.5); if (said < 2.6) tell(LINES[tongue.current].dizzy, 2.5); }
    };
    const shake = (dx: number, dy: number) => {
      const turned = dx * swing.x + dy * swing.y < 0;
      if (turned && Math.hypot(swing.x, swing.y) > STROKE) { swing.x = dx; swing.y = dy; stroke(); } else { swing.x += dx; swing.y += dy; }
    };
    const grab = (e: PointerEvent) => { if (e.button || gone) return; hold.on = true; hold.moved = false; hold.x = e.clientX; hold.y = e.clientY; hold.ox = me.x - e.clientX; hold.oy = me.y - e.clientY; swing.x = swing.y = 0; press.setPointerCapture(e.pointerId); };
    const carry = (e: PointerEvent) => {
      if (!hold.on) return;
      if (!hold.moved && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 6) { hold.moved = true; el.dataset.held = ""; if (!count) tell(LINES[tongue.current].held, 3); }
      hold.hx = Math.max(40, Math.min(innerWidth - 40, e.clientX + hold.ox)); hold.hy = Math.max(40, Math.min(innerHeight - 40, e.clientY + hold.oy));
      shake(e.clientX - at.x, e.clientY - at.y);
      at.x = e.clientX; at.y = e.clientY;
    };
    const letGo = () => { if (!hold.on) return; if (hold.moved && Math.hypot(swing.x, swing.y) > STROKE) stroke(); hold.on = false; delete el.dataset.held; to.x = Math.max(70, Math.min(innerWidth - 70, me.x + me.vx * 0.12)); to.y = Math.max(70, Math.min(innerHeight - 70, me.y + me.vy * 0.12)); };
    // Letting go after carrying it is not a press.
    const click = (e: MouseEvent) => { if (hold.moved && e.detail) { e.preventDefault(); e.stopPropagation(); } hold.moved = false; };
    const at = { x: 0, y: 0 };
    press.addEventListener("pointerdown", grab);
    press.addEventListener("pointermove", carry);
    press.addEventListener("pointerup", letGo);
    press.addEventListener("pointercancel", letGo);
    press.addEventListener("lostpointercapture", letGo);
    press.addEventListener("click", click, true);
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.04, last ? (ms - last) / 1000 : 0.016), mode = now.current;
      last = ms;
      clock += dt;
            if (mode !== was) {
        if (was === "free") { seat = { x: Math.max(56, Math.min(innerWidth - 56, me.x)), y: Math.max(60, Math.min(innerHeight - 60, me.y)) }; visit = null; said = 0; delete el.dataset.say; fly = 1; hop = 1; }
        if (mode === "free") { wait = 0.2; }
        if (mode === "speaking") hop = 1;
        was = mode;
      }
      const reach = Math.hypot(mouse.x - me.x, mouse.y - me.y);
      // The words come first: if any end up under it, it leaves at once.
      look -= dt;
      if (look < 0 && mode === "free" && fly >= 1 && !hold.on && !gone && said <= 0 && !phone()) { look = 0.18; if (!file() && !empty(me.x, me.y)) { wait = 0; hurry = true; } }
      // On a phone it waits until the page is still, and only moves when it is in the way.
      if (look < 0 && mode === "free" && fly >= 1 && !hold.on && !gone && !visit && phone()) { look = 0.4; if (scrollY === rested && (onWords(me.x, me.y) || (among() && Math.abs(me.y - 90) > 30))) go(next(), true); rested = scrollY; }
      idle += dt; if (idle > REST) count = 0;
      dizzy = Math.max(0, dizzy - dt * (hold.on ? 0.22 : 0.4));
      near = damp(near, reach < 120 ? 1 : 0, 7, dt);
      if (gone) {
        fade += dt;
        const spot = back;
        me.x = to.x = spot.x; me.y = to.y = spot.y; fly = 1;
        const going = wake ? wake.scatter(dt, mouse.x, mouse.y, spot.x, spot.y) : fade < 5;
        if (fade > (calm ? 4.4 : 5.6)) delete plea.dataset.on;
        if (!going) { gone = false; patched = true; size = calm ? 1 : 0; dizzy = 0; spin += calm ? 0 : Math.PI * 4; hop = 1; wait = 6; tell(LINES[tongue.current].back, 4.5); delete el.dataset.gone; delete tv.dataset.burst; lx = ly = 0; }
      } else if (hold.on && hold.moved) {
        to.x = hold.hx; to.y = hold.hy; fly = 1; wait = 2.5;
      } else if (mode === "free" && visit) {
        const p = visit.at();
        visit.left -= dt;
        if (!p || visit.left <= 0) { visit = null; wait = 0.4; said = 0; delete el.dataset.say; tagText.textContent = LINES[tongue.current].ask; }
        else {
          to.x = Math.min(innerWidth - (phone() ? 44 : 90), p.x); to.y = Math.max(80, p.y); fly = 1; wait = 1;
          if (said <= 0 && Math.hypot(to.x - me.x, to.y - me.y) < 60) { said = visit.left; tagText.textContent = visit.say; el.dataset.say = ""; hop = 1; spin += calm ? 0 : Math.PI * 2; }
        }
      } else if (mode === "free") {
        if (reach > 130 && fly >= 1) wait -= dt;
        // It gets out of the way when the page moves under it.
        if (!phone() && Math.abs(scrollY - scroll) > innerHeight * 0.5 && fly >= 1) { scroll = scrollY; wait = Math.min(wait, 0.35); }
        // On a phone it waits until your thumb rests, and then steps off the line you are about to read.
        if (phone() && file()) { if (scrollY !== scroll) { scroll = scrollY; settle = 0.3; } else if (settle > 0 && (settle -= dt) <= 0 && onWords(me.x, me.y)) wait = 0; }
        if (wait <= 0) { wait = 5 + Math.random() * 5; if (phone() && !onWords(me.x, me.y) && file() && Math.abs(me.x - innerWidth + 34) < 6) { spin += calm ? 0 : Math.PI * 2; hop = 1; } else go(calm ? rest() : next(), hurry); hurry = false; if (Math.random() < 0.2) spin += Math.PI * 2; }
      } else if (sheet.matches && panel) {
        // On a phone it sits on the edge of the sheet, wherever that edge is.
        const r = panel.getBoundingClientRect();
        fly = 1; to.x = panel.dir === "rtl" ? r.right - 48 : r.left + 48; to.y = r.top < 44 ? -90 : r.top - 16;
      } else if (fly >= 1) { to.x = seat.x; to.y = seat.y; }
      const px = me.x, py = me.y;
      if (calm || gone) { me.x = to.x; me.y = to.y; fly = 1; }
      else if (fly < 1) {
        fly = Math.min(1, fly + (dt / span) * (1 - near * 0.75 * Number(mode === "free")));
        // It leans back before it takes off.
        const u = fly * fly * fly * (fly * (fly * 6 - 15) + 10) - 0.03 * Math.sin(Math.PI * clamp01(fly / 0.26)), v = 1 - u;
        me.x = v * v * from.x + 2 * v * u * bend.x + u * u * to.x;
        me.y = v * v * from.y + 2 * v * u * bend.y + u * u * to.y;
      } else { const k = hold.on && hold.moved ? 20 : visit ? 3.4 : 8; me.x = damp(me.x, to.x, k, dt); me.y = damp(me.y, to.y, k, dt); }
      me.vx = damp(me.vx, (me.x - px) / Math.max(dt, 0.004), 9, dt);
      me.vy = damp(me.vy, (me.y - py) / Math.max(dt, 0.004), 9, dt);
      // Scrolling is flying too: the page slides past, the star hangs back a little and leaves a tail.
      const slide = scrollY - seen;
      seen = scrollY;
      rush = damp(rush, Math.max(-2600, Math.min(2600, slide / Math.max(dt, 0.004))), 6, dt);
      lag = calm ? 0 : damp(lag, -rush * 0.034, 7, dt);
      size = gone ? 0 : damp(size, 1, 4.5, dt);
      if (said > 0) { said -= dt; if (said <= 0) { delete el.dataset.say; tagText.textContent = LINES[tongue.current].ask; } }
      drift = calm || hold.on ? 0 : Math.sin(clock * 1.7) * 5;
      hop = damp(hop, 0, 2.2, dt);
      spin = damp(spin, 0, 3.6, dt);
      blink -= dt;
      if (blink < -0.16) blink = 2 + Math.random() * 3.5;
      el.style.transform = `translate3d(${(me.x - SIZE / 2).toFixed(1)}px,${(me.y - SIZE / 2 + drift + lag).toFixed(1)}px,0) scale(${big().toFixed(3)})`;
      if (said > 0 || near > 0.05) place();
      const cx = me.x, cy = me.y + drift + lag, pass = Math.max(-90, Math.min(90, slide)) * 0.62;
      if (!gone && (lx || ly)) wake?.step(cx, cy, cx - lx, cy - ly + pass, pass, dt, big());
      lx = cx; ly = cy;
      const f = Math.max(60, reach), still = mouse.x < -900;
      draw?.({
        t: clock, dt, spin: spin + (mode === "thinking" && !calm ? Math.sin(clock * 5) * 0.4 : 0), vx: me.vx, vy: me.vy + rush * 0.4, calm, near, blink: blink < 0 ? 1 - smooth(0, 0.08, Math.abs(blink + 0.08)) : 0,
        lookX: still ? 0 : ((mouse.x - me.x) / f) * clamp01(900 / f), lookY: still ? 0 : ((me.y - mouse.y) / f) * clamp01(900 / f),
        talk: mode === "speaking" || said > 0 ? hop : 0, dizzy, size, patched, think: mode === "thinking" ? 1 : 0,
      });
    };
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onVisible = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(tick); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener(VISIT, onVisit);
    document.addEventListener("visibilitychange", onVisible);
    raf = requestAnimationFrame(tick);
    // The night comes first. The star is made in the first quiet moment after it, so they never fight over the graphics card.
    const quiet = new Promise<void>((go) => {
      const sky = document.querySelector<HTMLElement>(".world-canvas"), since = performance.now();
      const look = () => { if (sky && sky.dataset.ready !== "true" && performance.now() - since < 3500) setTimeout(look, 80); else if ("requestIdleCallback" in window) requestIdleCallback(() => go(), { timeout: 600 }); else setTimeout(go, 60); };
      look();
    });
    Promise.all([quiet.then(() => import("./pet-body")).then(async (m) => ({ petBody: m.petBody, paint: await m.coat() })), import("./gold").then((m) => m.room("star"))]).then(async ([{ petBody, paint }, light]) => {
      if (!live) return;
      const body = petBody(cv, SIZE, light, paint);
      drop = body.dispose;
      await body.ready;
      if (!live) return;
      draw = body.draw;
      el.dataset.ready = "true";
    }).catch((err) => console.warn("The star stays flat, the assistant still works.", err));
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener(VISIT, onVisit);
      press.removeEventListener("pointerdown", grab);
      press.removeEventListener("pointermove", carry);
      press.removeEventListener("pointerup", letGo);
      press.removeEventListener("pointercancel", letGo);
      press.removeEventListener("lostpointercapture", letGo);
      press.removeEventListener("click", click, true);
      document.removeEventListener("visibilitychange", onVisible);
      wake?.dispose();
      drop();
    };
  }, []);

  return (
    <>
    <canvas aria-hidden className="pet-tail" ref={tail} />
    <p className="pet-note" ref={note} role="status" />
    <div className="pet" data-mood={mood} data-solid ref={box} style={{ width: SIZE, height: SIZE, transform: "translate3d(-300px,-300px,0)" }}>
      <canvas aria-hidden height={SIZE} ref={canvas} width={SIZE} />
      <button aria-expanded={mood !== "free"} aria-label="Nabat, Sudabeh’s assistant. Ask a question" onClick={onPress} ref={ref} style={{ width: HIT, height: HIT }} type="button">
        <svg aria-hidden viewBox="0 0 24 24"><path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z" /></svg>
      </button>
      <span aria-hidden className="pet-tag" dir="auto">Ask me</span>
    </div>
    </>
  );
}
export type Look = { t: number; dt: number; spin: number; vx: number; vy: number; near: number; blink: number; lookX: number; lookY: number; talk: number; think: number; calm: boolean; dizzy: number; size: number; patched: boolean };
