"use client";

import Image from "next/image";
import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { type Frame, type Pic, Shot } from "./parts";

/** Tells an element, once, that it has been seen. */
function useSeen<T extends HTMLElement>(margin = "-30% 0px -30% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.seen = ""; see.disconnect(); } }, { rootMargin: margin });
    see.observe(el);
    return () => see.disconnect();
  }, [margin]);
  return ref;
}

/** Two screens in the same place. Drag the line, or use the arrow keys. */
export function Versus({ before, after, names = ["Before", "After"], first }: { before: Pic; after: Pic; names?: [string, string]; first?: boolean }) {
  const ref = useSeen<HTMLDivElement>("-15% 0px -15% 0px");
  return (
    <div className="versus" ref={ref} style={{ aspectRatio: `${after.w} / ${after.h}` }}>
      <Image alt={after.alt} height={after.h} loading={first ? "eager" : "lazy"} sizes="(max-width: 760px) 94vw, 64vw" src={after.src} width={after.w} />
      <Image alt={before.alt} className="was" height={before.h} loading={first ? "eager" : "lazy"} sizes="(max-width: 760px) 94vw, 64vw" src={before.src} width={before.w} />
      <b>{names[0]}</b><b>{names[1]}</b>
      <i aria-hidden />
      <input aria-label={`${names[0]} or ${names[1].toLowerCase()}`} defaultValue={50} max={100} min={0} onInput={(e) => { const el = ref.current!; el.dataset.held = ""; el.style.setProperty("--at", `${e.currentTarget.value}%`); }} type="range" />
    </div>
  );
}

/** The shape of a frame that holds several screens: that of the flattest one, so none of them leaves a gap. */
const flattest = (items: Choice[]) => items.reduce((a, b) => (b.pic.w / b.pic.h > a.pic.w / a.pic.h ? b : a)).pic;
export type Choice = { name: string; say?: string; pic: Pic };
/**
 * One frame, a few screens for it. `look` is how you choose: a switch with two sides, a track you slide along, or a list with a
 * few words each. A `press` list can also be walked by pressing the phone itself, like the real app.
 */
export function Choose({ label, items, as = "window", look = "list", press, tall }: { label: string; items: Choice[]; as?: Frame; look?: "switch" | "track" | "list"; press?: boolean; tall?: boolean }) {
  const [at, setAt] = useState(0), id = useId(), now = items[at], next = () => setAt((at + 1) % items.length);
  const screens = (
    <>
      {items.map((c, i) => <Image alt={i === at ? c.pic.alt : ""} aria-hidden={i !== at} data-on={i === at || undefined} height={c.pic.h} key={c.pic.src} loading="lazy" sizes="(max-width: 760px) 94vw, 60vw" src={c.pic.src} width={c.pic.w} />)}
    </>
  );
  return (
    <div className="choose" data-as={as} data-look={look} style={{ "--n": items.length } as CSSProperties}>
      <button aria-label={press ? "Go to the next screen" : `Enlarge: ${now.pic.alt}`} className="shot stack" data-as={as} data-tall={tall || undefined} data-zoom={press ? undefined : now.pic.src} onClick={press ? next : undefined} style={{ "--shape": tall ? `1 / ${Math.min(0.72, flattest(items).h / flattest(items).w).toFixed(3)}` : `${flattest(items).w} / ${flattest(items).h}` } as CSSProperties} type="button">
        <span>{screens}</span>
      </button>
      {look === "track" ? (
        <div className="track">
          <input aria-label={label} aria-valuetext={now.name} max={items.length - 1} min={0} onChange={(e) => setAt(+e.target.value)} type="range" value={at} />
          <ol aria-hidden>{items.map((c, i) => <li data-on={i <= at || undefined} key={c.name}>{c.name}</li>)}</ol>
          <p aria-live="polite">{now.say}</p>
        </div>
      ) : (
        <div aria-label={label} className={look === "switch" ? "flick" : "picks"} role="radiogroup">
          {items.map((c, i) => (
            <label data-on={i === at || undefined} key={c.name}>
              <input checked={i === at} name={id} onChange={() => setAt(i)} type="radio" />
              <strong>{c.name}</strong>{look === "list" && c.say && <span>{c.say}</span>}
            </label>
          ))}
        </div>
      )}
      {look === "switch" && now.say && <p aria-live="polite" className="flick-say">{now.say}</p>}
    </div>
  );
}

/** A road with a few stops. The words walk past, and the screen next to them always shows the stop you are at. */
export function Road({ stops }: { stops: Choice[] }) {
  const list = useRef<HTMLOListElement>(null), [at, setAt] = useState(0);
  useEffect(() => {
    const see = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.i))), { rootMargin: "-50% 0px -50% 0px" });
    list.current?.querySelectorAll(":scope > li").forEach((li) => see.observe(li));
    return () => see.disconnect();
  }, []);
  return (
    <div className="road" style={{ "--at": at, "--n": stops.length } as CSSProperties}>
      <ol ref={list}>
        {stops.map((s, i) => (
          <li data-i={i} data-on={i === at || undefined} key={s.name}>
            <div><h3>{s.name}</h3><p>{s.say}</p></div>
            <Shot of={s.pic} />
          </li>
        ))}
      </ol>
      <div className="road-view">
        <button aria-label={`Enlarge: ${stops[at].pic.alt}`} className="shot stack" data-as="window" data-zoom={stops[at].pic.src} style={{ "--shape": `${flattest(stops).w} / ${flattest(stops).h}` } as CSSProperties} type="button">
          <span>{stops.map((s, i) => <Image alt="" data-on={i === at || undefined} height={s.pic.h} key={s.pic.src} loading="lazy" sizes="60vw" src={s.pic.src} width={s.pic.w} />)}</span>
        </button>
      </div>
    </div>
  );
}

/** A screen with small stars on it. Point at one, or press it, and it says why that part is there. */
export function Pins({ of, notes }: { of: Pic; notes: { x: number; y: number; name: string; say: string }[] }) {
  const [at, setAt] = useState(0), now = notes[at];
  return (
    <div className="pins">
      <div className="shot" data-as="window"><span>
        <Image alt={of.alt} height={of.h} loading="lazy" sizes="(max-width: 760px) 94vw, 60vw" src={of.src} width={of.w} />
        {notes.map((n, i) => <button aria-label={n.name} aria-pressed={i === at} key={n.name} onClick={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)} style={{ left: `${n.x}%`, top: `${n.y}%` }} type="button" />)}
      </span></div>
      <p aria-live="polite" key={at}><strong>{now.name}</strong><span>{now.say}</span></p>
    </div>
  );
}

/** Atlas in one drawing: how a purchase goes today, and the shorter way it finds. */
export function Shorter({ today, better, note }: { today: string[]; better: string[]; note: string }) {
  const [short, setShort] = useState(false), at = [[8, 64], [35, 22], [63, 78], [92, 34]];
  // The first and the last star stay. Between them, one new star does the work of two.
  const mid = [50, 49], gone = today.slice(1, -1);
  return (
    <div className="shorter" data-short={short || undefined}>
      <div className="flick" role="radiogroup" aria-label="The process">
        {[["Today", false], ["What Atlas suggests", true]].map(([t, v]) => <label data-on={short === v || undefined} key={String(t)}><input checked={short === v} name="process" onChange={() => setShort(Boolean(v))} type="radio" /><strong>{t}</strong></label>)}
      </div>
      <div className="sky-map">
        <svg aria-hidden fill="none" preserveAspectRatio="none" viewBox="0 0 100 100">
          <polyline className="long" points={at.map((p) => p.join(",")).join(" ")} />
          <polyline className="quick" points={[at[0], mid, at[3]].map((p) => p.join(",")).join(" ")} />
        </svg>
        <span className="star" style={{ left: `${at[0][0]}%`, top: `${at[0][1]}%` }}>{today[0]}</span>
        {gone.map((t, i) => <span aria-hidden={short} className={i ? "star old" : "star old high"} key={t} style={{ left: `${at[i + 1][0]}%`, top: `${at[i + 1][1]}%` }}>{t}</span>)}
        <span aria-hidden={!short} className="star new" style={{ left: `${mid[0]}%`, top: `${mid[1]}%` }}>{better[1]}</span>
        <span className="star high" style={{ left: `${at[3][0]}%`, top: `${at[3][1]}%` }}>{today[today.length - 1]}</span>
      </div>
      <p>{note}</p>
    </div>
  );
}

/** Something that is still out of focus. A small round lens follows the pointer and makes what is under it clear. */
export function Lens({ children, label }: { children: ReactNode; label: string }) {
  const move = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`); };
  return (
    <div aria-label={label} className="lens" onPointerDown={move} onPointerMove={move} role="img">
      <div className="blurred">{children}</div>
      <div aria-hidden className="sharp">{children}</div>
      <i aria-hidden />
    </div>
  );
}

/** Who may see what. Turning on “View” is what makes a part of the system exist for a person: without it, nothing else can be switched on. */
export function Switches({ parts, rights, start }: { parts: string[]; rights: string[]; start: Record<string, string[]> }) {
  const [on, setOn] = useState(start), has = (p: string, r: string) => (on[p] ?? []).includes(r);
  const flip = (p: string, r: string) => setOn((o) => { const now = o[p] ?? []; return { ...o, [p]: r === rights[0] ? (now.length ? [] : [r]) : now.includes(r) ? now.filter((n) => n !== r) : [...now, r] }; });
  return (
    <div className="switches">
      <div role="table" aria-label="Access for one role">
        <p role="row"><span role="columnheader">Part of the system</span>{rights.map((r) => <span key={r} role="columnheader">{r}</span>)}</p>
        {parts.map((p) => (
          <p key={p} role="row">
            <span role="rowheader">{p}</span>
            {rights.map((r, i) => <span key={r} role="cell"><button aria-checked={has(p, r)} aria-label={`${r}: ${p}`} disabled={i > 0 && !has(p, rights[0])} onClick={() => flip(p, r)} role="switch" type="button" /></span>)}
          </p>
        ))}
      </div>
      <aside aria-live="polite">
        <strong>Their menu</strong>
        <ul>{parts.map((p) => <li data-on={has(p, rights[0]) || undefined} aria-hidden={!has(p, rights[0])} key={p}><span>{p}</span></li>)}</ul>
        {!parts.some((p) => has(p, rights[0])) && <small>Nothing yet. Turn on “{rights[0]}” somewhere.</small>}
      </aside>
    </div>
  );
}
