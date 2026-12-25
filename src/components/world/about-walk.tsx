"use client";

import { useEffect, useRef, useState } from "react";
import { steady } from "./steady";
import { WalkMe } from "./walk-me";
import { useWorld } from "./world-context";

export type Chapter = { year: string; title: string; body: string };

/** Five years, one season each. Scrolling turns the planet under Sudabeh's feet. */
export function AboutWalk({ chapters }: { chapters: Chapter[] }) {
  const { run } = useWorld(), list = useRef<HTMLOListElement>(null), [now, setNow] = useState(-1);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let mid: number[] = [], off = 0, high = 1;
    const measure = () => { high = steady(); mid = ([...el.children] as HTMLElement[]).map((i) => { const r = i.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); const end = document.querySelector(".off")?.getBoundingClientRect(); off = end ? end.top + scrollY + end.height / 2 : Infinity; read(); };
    const read = () => {
      const line = scrollY + high * 0.5, n = mid.length, gap = mid[1] - mid[0];
      // How many chapters the middle of the window has passed, with the part in between.
      // Between the last chapter and the goodbye comes the music, and the planet waits.
      const v = line < mid[0] ? 1 - (mid[0] - line) / (mid[0] - high * 0.5) : line < mid[n - 1] ? 1 + (line - mid[0]) / gap : n + Math.max(0, (line - off + gap) / gap);
      run((a) => a.setScroll?.(Math.max(0, Math.min(n + 1, v))));
      setNow(line > mid[n - 1] + gap * 0.42 ? -1 : Math.round(v) - 1);
    };
    measure();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", measure);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", measure); };
  }, [run]);
  return (
    <>
      <WalkMe />
      <ol className="walk" ref={list}>
        {chapters.map((c, i) => (
          <li data-on={i === now} key={c.year}>
            <div>
              <p className="when">{c.year}</p>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
