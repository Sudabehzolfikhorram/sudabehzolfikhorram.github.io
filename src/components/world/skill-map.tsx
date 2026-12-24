"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { rehearse } from "./rehearse";

export type Skill = { name: string; proof: string; at: string[] };
export type Place = { slug: string; name: string; href: string; /** Its logo. */ image: string };
/** Where each project's logo floats, across and down (0 to 1). Not in rows, so it reads as a sky and not as a table. */
const SPOTS = [[0.13, 0.12], [0.41, 0.05], [0.66, 0.17], [0.92, 0.09], [0.26, 0.36], [0.53, 0.41], [0.82, 0.4], [0.08, 0.62], [0.38, 0.69], [0.65, 0.68], [0.93, 0.7], [0.21, 0.92], [0.53, 0.95]];

/**
 * One question, asked from both ends: "where did you really do this?" Choose a skill and the projects it was used in light
 * up. Point at a project and the skills it needed light up.
 */
export function SkillMap({ groups, places }: { groups: { title: string; asks: string; skills: Skill[] }[]; places: Place[] }) {
  const all = groups.flatMap((g) => g.skills), tones = new Map(groups.flatMap((g, i) => g.skills.map((s) => [s, i])));
  const [skill, setSkill] = useState(all.find((s) => s.name === "Design systems") ?? all[0]);
  const [place, setPlace] = useState<Place | null>(null);
  const map = useRef<HTMLDivElement>(null), used = place ? all.filter((s) => s.at.includes(place.slug)) : [skill];
  const lit = (slug: string) => (place ? place.slug === slug : skill.at.includes(slug));

  useEffect(() => rehearse("skills", () => {
    const el = map.current;
    if (!el) return;
    const copy = document.createElement("div");
    copy.className = "map-faint";
    copy.inert = true;
    copy.ariaHidden = "true";
    copy.append(el.cloneNode(true));
    el.after(copy);
    return () => copy.remove();
  }), []);

  return (
    <>
    <SkillList groups={groups} places={places} />
    <div className="map" data-tone={place ? undefined : tones.get(skill)} ref={map}>
      <div className="map-list">
        {groups.map((g, tone) => (
          <div aria-label={g.title} data-tone={tone} key={g.title} role="group">
            <h3>{g.title}</h3>
            <p>{g.asks}</p>
            {g.skills.map((s) => (
              <button aria-pressed={!place && s === skill} data-on={used.includes(s)} data-tone={tone} key={s.name} onClick={() => { setPlace(null); setSkill(s); }} onFocus={() => setPlace(null)} onPointerEnter={(e) => { if (e.pointerType === "mouse") { setPlace(null); setSkill(s); } }} type="button">{s.name}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="map-side" onPointerLeave={() => setPlace(null)}>
        <p aria-live="polite" className="map-say">
          <strong>{place ? place.name : skill.name}</strong>
          <span>{place ? `${used.length === 1 ? "One skill" : `${used.length} skills`} at work here: ${used.map((s) => (/^[A-Z][a-z]/.test(s.name) ? s.name.charAt(0).toLowerCase() + s.name.slice(1) : s.name)).join(", ")}.` : skill.proof}</span>
        </p>
        <ul className="spots">
          {places.map((p, i) => (
            <li data-on={lit(p.slug)} key={p.slug} style={{ "--x": SPOTS[i][0], "--y": SPOTS[i][1], "--n": i, "--logo": `url(${p.image})` } as CSSProperties}>
              <Link href={p.href} onBlur={() => setPlace(null)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPlace(p)} onPointerEnter={(e) => e.pointerType === "mouse" && setPlace(p)}>
                <span><Image alt="" height={320} src={p.image} width={320} /></span>
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
    </>
  );
}

/** The same answers for a narrow screen: one skill under the other, and each opens where it stands. */
function SkillList({ groups, places }: { groups: { title: string; asks: string; skills: Skill[] }[]; places: Place[] }) {
  const [open, setOpen] = useState<string | null>(groups[0].skills[0].name);
  return (
    <div className="skills">
      {groups.map((g, tone) => (
        <div data-tone={tone} key={g.title}>
          <h3>{g.title}</h3>
          <p>{g.asks}</p>
          <ul>
            {g.skills.map((s, i) => {
              const on = open === s.name, id = `skill-${tone}-${i}`;
              return (
                <li data-on={on || undefined} key={s.name}>
                  <button aria-controls={id} aria-expanded={on} onClick={() => setOpen(on ? null : s.name)} type="button">{s.name}<ChevronDown aria-hidden /></button>
                  <div className="skill-more" id={id} inert={!on}>
                    <div>
                      <p>{s.proof}</p>
                      <ul>{s.at.map((slug) => { const at = places.find((x) => x.slug === slug); return at && <li key={slug}><Link href={at.href}><Image alt="" height={320} src={at.image} width={320} />{at.name}</Link></li>; })}</ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
