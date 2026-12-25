"use client";

import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useState } from "react";
import { about, cover, fits, TAGS, type Tag } from "./projects";
import { hang, WALL } from "./scenes";

/** The wall leans a little with the pointer, so you feel that it is really there. */
const lean = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3)); e.currentTarget.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3)); };

/** All the projects on one screen: what each one is called, and, when you point at it, what it is. Choose a kind and the others step back. */
export function ProjectWall() {
  const [kind, setKind] = useState<Tag | null>(null);
  return (
    <div className="wall" onPointerMove={lean}>
      <div className="wall-top">
        <h2>Twelve projects under one sky</h2>
        <div aria-label="Show" className="sift" role="group">
          {[null, ...TAGS].map((t) => (
            <button aria-pressed={kind === t} key={t ?? "All"} onClick={() => setKind(t)} type="button">
              {t ?? "All"} <small>{t ? WALL.filter((s) => fits(s, t)).length : WALL.length}</small>
            </button>
          ))}
        </div>
      </div>
      <ul data-kind={kind ?? undefined}>
        {WALL.map((slug, i) => {
          const card = (
            <>
              <Image alt="" fetchPriority="low" height={720} loading="eager" sizes="(max-width: 760px) 45vw, 24vw" src={cover(slug)} width={960} />
              <span className="wall-name"><strong>{about[slug].name}</strong><span><span>{about[slug].kind}</span></span></span>
            </>
          );
          return (
            <li data-off={(kind && !fits(slug, kind)) || undefined} key={slug} style={hang(i)}>
              <Link className="card" href={`/work/${slug}`}>{card}</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
