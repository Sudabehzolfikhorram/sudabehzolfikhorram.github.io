"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cover } from "./projects";

export type Sheet = { src: string; w: number; h: number; as: "main" | "phone" | "phone two" };

/**
 * A project as a card you can turn. In front: its logo and what it is. Behind: its real screens. It turns when you point at it,
 * or by itself while it is in the middle of the page. One without public screens stays closed and says so when you point at it.
 */
export function ShowCard({ slug, kind, sheets, first }: { slug: string; kind: string; sheets: Sheet[]; first: boolean }) {
  const box = useRef<HTMLSpanElement>(null), [open, setOpen] = useState(false);
  useEffect(() => {
    if (!sheets.length || !box.current) return;
    const see = new IntersectionObserver(([e]) => setOpen(e.isIntersecting), { rootMargin: "-44% 0px -44% 0px" });
    see.observe(box.current);
    return () => see.disconnect();
  }, [sheets.length]);
  return (
    <span aria-hidden className="space" data-open={open || undefined} ref={box}>
      <span className="turn">
        <span className="front">
          <Image alt="" height={720} loading={first ? "eager" : "lazy"} sizes="(max-width: 860px) 90vw, 40vw" src={cover(slug)} width={960} />
          <span>{kind}</span>
        </span>
        <span className="back" data-count={sheets.length}>
          <Image alt="" className="ground" height={720} loading={first ? "eager" : "lazy"} sizes="(max-width: 860px) 90vw, 40vw" src={cover(`${slug}-ground`)} width={960} />
          {sheets.length ? sheets.map((s) => (
            <span className={`sheet ${s.as}`} key={s.src}><Image alt="" height={s.h} loading="lazy" sizes={s.as === "main" ? "(max-width: 860px) 75vw, 34vw" : "12vw"} src={s.src} width={s.w} /></span>
          )) : <span className="sealed"><strong>The screens are still private.</strong>The case study tells you how it’s being made.</span>}
        </span>
      </span>
    </span>
  );
}
