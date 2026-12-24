"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { createBirth, Place } from "./birth";
import type { Tag } from "./projects";
import { Tags } from "./tags";

export type Job = { company: string; title: string; when: string; /** The same dates, as short as they can be. */ brief: string; how: string; about: string; now?: boolean; link?: { label: string; href: string }; projects: { slug?: string; name: string; kind: string; tags: Tag[]; image: string }[] };
export type Stage = { name: string; years: string; jobs: Job[] };

/**
 * The career, told as the birth of a star. Scrolling follows a road of dust past five stages, to the star that shines:
 * today. After it the road goes on, brighter and brighter, to a place that is still empty. Every job, title and date can be read at a glance; choosing one opens it in place.
 */
export function StarBirth({ stages }: { stages: Stage[] }) {
  // The job of today is open from the start, and stays open whatever else you open on the way to it.
  const [open, setOpen] = useState<Job[]>(() => stages.flatMap((s) => s.jobs.filter((j) => j.now))), root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    let live = true, off = () => {}, world: ReturnType<typeof createBirth> | null = null;
    const start = () => import("./birth").then(async ({ createBirth: make }) => {
      if (!live) return;
      world = make(cv, matchMedia("(prefers-reduced-motion: reduce)").matches);
      const sky = world;
      await sky.warm();
      if (!live) return sky.dispose();
      // Measured once, not while scrolling.
      let from = 0, most = 0;
      const roll = () => sky.at(Math.max(0, Math.min(most, scrollY - from)));
      const lay = () => {
        const b = el.getBoundingClientRect();
        // While you leave for another page this one is hidden and has no size. There is nothing to measure then.
        if (!b.width || !cv.clientWidth) return;
        from = b.top + scrollY; most = b.height - cv.clientHeight;
        const left = cv.getBoundingClientRect().left, next = el.querySelector<HTMLElement>(".birth-next")!.getBoundingClientRect(), places: Place[] = [...el.querySelectorAll<HTMLElement>("li > i")].map((i) => { const r = i.getBoundingClientRect(); return { x: r.left + r.width / 2 - left, y: r.top + r.height / 2 - b.top, r: r.width / 2 }; });
        sky.size(places, { x: places[0].x * 0.3 + cv.clientWidth * 0.35, y: -60 }, { x: next.left - left, y: next.top - b.top, w: next.width, h: next.height }, cv.clientWidth, cv.clientHeight);
        roll();
      };
      const size = new ResizeObserver(lay), see = new IntersectionObserver(([e]) => sky.see(e.isIntersecting));
      lay(); size.observe(el); size.observe(document.body); see.observe(el);
      addEventListener("scroll", roll, { passive: true });
      cv.dataset.ready = "";
      off = () => { size.disconnect(); see.disconnect(); removeEventListener("scroll", roll); sky.dispose(); };
    }).catch((err) => console.warn("The road is shown without its stars.", err));
    // It is made shortly before you get there, not while the page is loading.
    const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { soon.disconnect(); start(); } }, { rootMargin: "2400px 0px" });
    soon.observe(el);
    return () => { live = false; soon.disconnect(); off(); };
  }, []);

  return (
    <div className="birth" ref={root}>
      <div aria-hidden className="birth-sky"><canvas ref={canvas} /></div>
      <ol>
        {stages.map((s, i) => (
          <li data-last={i === stages.length - 1 || undefined} key={s.name}>
            <i aria-hidden />
            <div className="birth-words">
              <h3>{s.name} <span>{s.years}</span></h3>
              <ul>
                {s.jobs.map((j, n) => {
                  const on = open.includes(j), id = `job-${i}-${n}`;
                  return (
                    <li data-now={j.now || undefined} data-on={on || undefined} key={j.company}>
                      <button aria-controls={id} aria-expanded={on} onClick={() => setOpen(on ? open.filter((o) => o !== j) : [...open, j])} type="button"><strong>{j.company}</strong><span>{j.title}</span><time>{j.when}</time><small aria-hidden>{j.brief}</small><ChevronDown aria-hidden /></button>
                      <div className="birth-more" id={id} inert={!on}>
                        <div>
                          <p className="birth-how"><span>{j.when}, </span>{j.how}</p>
                          <p>{j.about}</p>
                          {j.projects.length > 0 && (
                            <ul className="birth-shots">
                              {j.projects.map((p) => {
                                const body = <><Image alt="" height={720} sizes="132px" src={p.image} width={960} /><span><strong>{p.name}</strong><span>{p.kind}</span></span><Tags of={p.tags} /></>;
                                return <li key={p.name}>{p.slug ? <Link href={`/work/${p.slug}`}>{body}</Link> : <div>{body}</div>}</li>;
                              })}
                            </ul>
                          )}
                          {j.link && <p className="paths"><a className="btn quiet small" href={j.link.href} rel="noreferrer" target="_blank">{j.link.label}</a></p>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <div className="birth-next">
        <div className="birth-words">
          <h3>What’s next?</h3>
          <p>The road goes on, and the next part could be the one we make together. I’m open to remote work, wherever you are.</p>
          <Link className="btn" href="/contact">Let’s make it together</Link>
        </div>
      </div>
    </div>
  );
}
