"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { experience } from "@/lib/content";
import { smooth } from "./noise";
import { ProjectWall } from "./project-wall";
import { about, projects } from "./projects";
import { ALL, around, END, STOP, WORDS } from "./scenes";
import { rehearse } from "./rehearse";
import { Tags } from "./tags";
import { steady } from "./steady";
import { WalkMe } from "./walk-me";
import { useWorld } from "./world-context";

const job = experience.find((r) => !r.end);
/** One tall page to scroll, and one screen that stays put. Scrolling walks Sudabeh on, from one project to the next. */
export function WorldHome() {
  const root = useRef<HTMLDivElement>(null), { run } = useWorld();
  useEffect(() => {
    const parts = [...(root.current?.querySelectorAll<HTMLElement>("[data-beat]") ?? [])];
    let high = steady();
    const read = () => {
      const t = Math.max(0, scrollY / high);
      run((a) => a.setScroll?.(t));
      for (const el of parts) {
        const [a, b, c, d] = el.dataset.beat!.split(",").map(Number), v = smooth(a, b, t) * (1 - smooth(c, d, t)), now = v.toFixed(3);
        if (el.dataset.v === now) continue;
        el.dataset.v = now;
        el.style.cssText = `--v:${now};--y:${((t < b ? 1 - v : v - 1) * 46).toFixed(1)}px;visibility:${v ? "visible" : "hidden"}`;
        el.toggleAttribute("inert", v < 0.3);
      }
    };
    read();
    addEventListener("scroll", read, { passive: true });
    const size = () => { high = steady(); read(); };
    addEventListener("resize", size);
    const rest = rehearse("home", () => {
      for (const el of parts) if (!Number(el.dataset.v)) el.style.cssText = "--v:0.004;visibility:visible";
      return () => { for (const el of parts) delete el.dataset.v; read(); };
    });
    return () => { rest(); removeEventListener("scroll", read); removeEventListener("resize", size); };
  }, [run]);
  const goTo = (t: number) => scrollTo({ top: t * steady(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });

  return (
    <div className="tale" ref={root} style={{ height: `${(END + 1) * 100}svh` }}>
      <WalkMe />
      <div className="stage">
        <section data-beat={WORDS.hero.join()}>
          <div className="open">
            <h1><span>It’s simple</span> <span>from the right angle.</span></h1>
            <p className="lead">I’m a <strong>product designer with 5+ years of experience</strong>. I turn complicated fintech, HR and B2B software into screens people understand.</p>
            <button className="look btn down" onClick={() => goTo(ALL)} type="button">See my work</button>
            {job && <p className="job"><i aria-hidden />Now designing enterprise AI at {job.company}</p>}
          </div>
        </section>
        <section data-beat={WORDS.all.join()} inert style={{ visibility: "hidden" }}>
          <ProjectWall />
        </section>
        {projects.map((p, i) => (
          <section data-beat={around(STOP[i]).join()} inert key={p.slug} style={{ visibility: "hidden" }}>
            <div className="shown">
              <p className="kind">{p.kind}</p>
              <h2>{p.name}</h2>
              <p>{p.line}</p>
              <Tags of={about[p.slug].tags} />
              <Link className="btn" href={`/work/${p.slug}`}>See the case study</Link>
            </div>
          </section>
        ))}
        <section data-beat={WORDS.end.join()} inert style={{ visibility: "hidden" }}>
          <div className="offer">
            <h2>Let’s build the next one together.</h2>
            <p>Hiring a product designer, or stuck with something complicated? Tell me about it, and we’ll look for the right angle.</p>
            <p className="go">
              <Link className="btn" href="/contact">Get in touch</Link>
              <Link className="btn quiet" href="/work">Work and CV</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
