"use client";

import { usePathname } from "next/navigation";
import { type PointerEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WorldApi } from "./api";
import { Nabat } from "./nabat";
import { tellVisit } from "@/lib/visit";
import { SkyNav } from "./sky-nav";
import { WorldContext } from "./world-context";
import planet from "../../../public/world/still-planet.webp";
import quiet from "../../../public/world/still-quiet.webp";
import road from "../../../public/world/still-road.webp";
import tall from "../../../public/world/still-road-tall.webp";
import sky from "../../../public/world/still-sky.webp";
import "./world.css";

/** The picture each page stands in until its live night is ready. The browser is told about it first, before anything else. */
const UPRIGHT = "(max-aspect-ratio: 105/100)";
const STILL = { home: [[road.src, `not all and ${UPRIGHT}`], [tall.src, UPRIGHT]], about: [[planet.src]], contact: [[sky.src]], work: [[quiet.src]] };

/**
 * Every page has the same header, Nabat, and a live night behind it. Home, about and contact have a scene of their own. The work
 * page and all the project stories share one quiet sky, so it simply stays there while you go from one to the next.
 */
export function WorldShell({ children }: { children: ReactNode }) {
  useEffect(() => tellVisit(), []);
  const path = usePathname() ?? "/", first = path.split("/")[1] || "home", page = (["home", "about", "contact"].includes(first) ? first : "work") as Page;
  return <Stage key={page} page={page} path={path}>{children}</Stage>;
}

type Page = "home" | "work" | "about" | "contact";
/** The gold inside a glass button gathers under the pointer. */
const shine = (e: PointerEvent) => {
  const b = (e.target as Element).closest<HTMLElement>(".btn");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--px", `${e.clientX - r.left}px`);
  b.style.setProperty("--py", `${e.clientY - r.top}px`);
};

function Stage({ page, path, children }: { page: Page; path: string; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<WorldApi | null>(null);
  const pending = useRef<((a: WorldApi) => void)[]>([]);
  const [ready, setReady] = useState(false);

  const run = useCallback((fn: (a: WorldApi) => void) => {
    if (api.current) fn(api.current);
    else pending.current.push(fn);
  }, []);

  useEffect(() => {
    let live = true;
    const el = canvas.current;
    if (!el) return;
    // The 3D code is its own bundle, so the words are on screen before it arrives.
    const opt = { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, onReady: () => setReady(true) };
    const scene: Promise<WorldApi> = page === "work" ? import("./quiet-sky").then((m) => m.createQuietSky(el, opt)) : page === "about" ? import("./journey").then((m) => m.createJourney(el, opt)) : page === "contact" ? import("./night-letter").then((m) => m.createNightLetter(el, opt)) : import("./road").then((m) => m.createRoad(el, opt));
    scene
      .then((world) => {
        if (!live) return world.dispose();
        api.current = world;
        for (const fn of pending.current.splice(0)) fn(world);
      })
      .catch((err) => { console.warn("3D scene unavailable, showing the page without it.", err); });
    return () => {
      live = false;
      api.current?.dispose();
      api.current = null;
    };
  }, [page]);

  // What moves on its own rests while it is off the screen, so scrolling stays light.
  useEffect(() => {
    const see = new IntersectionObserver((all) => all.forEach((e) => (e.target as HTMLElement).toggleAttribute("data-away", !e.isIntersecting)), { rootMargin: "80px" });
    document.querySelectorAll("main :is(.map, .btn, .gilt, mark, .job, .birth li)").forEach((el) => see.observe(el));
    return () => see.disconnect();
  }, [path]);

  const world = useMemo(() => ({ run }), [run]);
  return (
    <WorldContext value={world}>
      <div className="world" data-night="" data-page={page} onPointerMove={shine}>
        {STILL[page].map(([href, media]) => <link as="image" fetchPriority="high" href={href} key={href} media={media} rel="preload" />)}
        <div aria-hidden className="still" data-page={page} />
        <canvas aria-hidden className="world-canvas" data-ready={ready} ref={canvas} />
        <SkyNav />
        <main>{children}</main>
        <Nabat />
      </div>
    </WorldContext>
  );
}
