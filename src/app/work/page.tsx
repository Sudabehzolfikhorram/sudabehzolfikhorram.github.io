import type { Metadata } from "next";
import Link from "next/link";
import { SkillMap } from "@/components/world/skill-map";
import { ProjectDeck } from "@/components/world/project-deck";
import { about, cover } from "@/components/world/projects";
import { type Sheet, ShowCard } from "@/components/world/show-card";
import { Tags } from "@/components/world/tags";
import { ToolMark } from "@/components/world/tool-marks";
import { type Stage, StarBirth } from "@/components/world/star-birth";
import { caseStudies } from "@/lib/case-studies";
import { courses, education, experience, formatMonth, formatRange, languages, site, skillGroups, toolGroups } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work and CV · Sudabeh",
  description: "Twelve product design case studies by Sudabeh Zolfi Khorram, with career, skills, education and CV on one page.",
};

const SPOTS = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/world/spots`;
/** The four to look at first. */
const MAIN = ["iaps", "investment-advisor", "tamdid", "kudos"];
/** Their real screens, front to back, cut to the size they are seen at. */
const screen = (name: string, as: Sheet["as"]): Sheet => ({ src: `${SPOTS.replace(/spots$/, "shown")}/${name}.webp`, ...(as === "main" ? { w: 1300, h: 813 } : { w: 400, h: 827 }), as });
const SHOWN: Record<string, Sheet[]> = {
  iaps: [screen("iaps-main", "main")],
  "investment-advisor": [screen("advisor-main", "main")],
  tamdid: [screen("tamdid-main", "main"), screen("tamdid-two", "phone two"), screen("tamdid-phone", "phone")],
  kudos: [screen("kudos-main", "main"), screen("kudos-phone", "phone")],
};
/** Where each skill was really used, and what I do with it, in plain words. "algonet" is the job itself, not a case study. */
const PROOF: Record<string, [string, string[]]> = {
  "Product strategy": ["What do we build first, and what can wait? I took two products from an idea to a full design.", ["tamdid", "nanvanamak", "atlas"]],
  "UX research & testing": ["I look at what already exists, listen to people, then test. Opinions come last.", ["kudos", "remeet", "nanvanamak", "novinhost"]],
  "Information architecture": ["I put things where people look for them. Kaaryar Studio’s site became four pages, and each one has one clear job.", ["investment-advisor", "tamdid", "kaaryar", "novinhost", "azman-erp"]],
  "User flows": ["Before any screen, I draw every step: who does what, and what happens when something goes wrong.", ["tamdid", "kudos", "azman", "hamgam", "azman-erp"]],
  "Dashboard UX": ["A lot of data, one calm screen. The most important thing is the first thing you see.", ["kudos", "tamdid", "azman-erp", "iaps"]],
  "Interaction design": ["Small moments that save time: good filters, easy comparison, one tap to repeat.", ["iaps", "investment-advisor", "tamdid", "azman"]],
  "Wireframing & prototyping": ["I make a rough idea clickable early, sometimes in a few hours. It’s easier to talk about something real.", ["atlas", "kaaryar", "nanvanamak"]],
  "Visual design": ["Clean screens that are easy to read and still feel like the brand.", ["novinhost", "kaaryar", "tamdid", "remeet", "kudos"]],
  "Brand identity": ["At Algonet I designed the visual identity, the brand book, the brochure and the look of the office.", ["algonet"]],
  "Responsive web & mobile": ["One product that feels right on a phone, a tablet and a computer. I often design for the phone first.", ["tamdid", "azman", "remeet", "kaaryar", "nanvanamak"]],
  "Design systems": ["Shared parts and clear rules, so a product still feels like one product as it grows. I’ve built custom systems for Algonet, Tamdid and Kaaryar Studio.", ["algonet", "tamdid", "kaaryar", "kudos", "remeet"]],
  "AI-assisted design": ["AI helps me explore and build faster. The decisions are still mine.", ["iaps", "investment-advisor", "atlas"]],
  "Developer handoff": ["Developers get every page, state and rule in writing, so nobody has to guess.", ["kudos", "tamdid", "algonet"]],
};

/** The career as the birth of a star: which jobs belong to which stage. */
const BORN: { name: string; years: string; at: string[] }[] = [
  { name: "Dust", years: "2021 – 2023", at: ["AlaaTV (Online School)"] },
  { name: "A cloud forms", years: "2024", at: ["Jaygah", "Nan va Namak"] },
  { name: "First light", years: "2024 – 2025", at: ["Novaday", "ChapAgha"] },
  { name: "It burns", years: "2025 – 2026", at: ["Tamdid", "Kaaryar Studio", "AzMan", "Novin Host"] },
  { name: "It shines", years: "Now", at: ["Algonet"] },
];
/** The groups of skills, each with the one question it answers. */
const ASKS: Record<string, string> = { Thinking: "What should we build, and why?", Making: "How should it look and work?", Scaling: "How does it stay good as it grows?" };
/** "Mar – Jun 2024", "2021 – 2023", "Since Apr 2026". */
const brief = (start: string, end: string | null) => (!end ? `Since ${formatMonth(start)}` : start.slice(0, 4) === end.slice(0, 4) ? `${formatMonth(start).slice(0, 3)} – ${formatMonth(end)}` : `${start.slice(0, 4)} – ${end.slice(0, 4)}`);
const stages: Stage[] = BORN.map(({ at, ...s }) => ({
  ...s,
  jobs: at.map((name) => {
    const r = experience.find((e) => e.company === name)!;
    return {
      company: r.company, title: r.title, when: formatRange(r.start, r.end), brief: brief(r.start, r.end), how: [r.type, r.mode].filter(Boolean).join(", ").toLowerCase().replace(/^./, (c) => c.toUpperCase()), about: r.about, now: !r.end,
      link: r.link, projects: (r.cases ?? []).map((c) => ({ ...c, name: about[c.slug].name, kind: about[c.slug].kind, tags: about[c.slug].tags, image: cover(c.slug) })),
    };
  }),
}));

const roleOf = (slug: string) => experience.find((r) => r.cases?.some((c) => c.slug === slug));

/** Everything a recruiter looks for, on one page: the projects, the career behind them, and the CV. */
export default function WorkPage() {
  const main = MAIN.map((s) => caseStudies.find((c) => c.slug === s)!), rest = caseStudies.filter((c) => !MAIN.includes(c.slug));
  const places = [...caseStudies.map((c) => ({ slug: c.slug, name: c.name, href: `/work/${c.slug}`, image: `${SPOTS}/${c.slug}.webp` })), { slug: "algonet", name: "Algonet", href: "#experience", image: `${SPOTS}/algonet.webp` }];
  return (
    <div className="file">
      <header className="file-top">
        <div>
          <h1>Hard problems, simple screens.</h1>
          <p>Product design for enterprise AI, fintech, HR and B2B. Every project here started with something confusing.</p>
        </div>
        <a className="btn down" download href={site.resume}>Download CV</a>
      </header>

      <section aria-labelledby="projects-title" className="worlds" id="projects">
        <h2 className="sr-only" id="projects-title">Projects</h2>
        <ul className="shows">
          {main.map((cs, i) => (
            <li data-slug={cs.slug} key={cs.slug}>
              <Link href={`/work/${cs.slug}`}>
                <ShowCard first={!i} kind={about[cs.slug].kind} sheets={SHOWN[cs.slug]} slug={cs.slug} />
                <span className="say">
                  <strong>{cs.name}</strong>
                  <Tags of={about[cs.slug].tags} />
                  <span>{cs.tagline}</span>
                  <small>{[roleOf(cs.slug)?.company, cs.status.toLowerCase()].filter(Boolean).join(", ")}</small>
                  <span className="btn quiet">See the case study</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <h3 className="more">Eight more projects</h3>
        <ProjectDeck cards={rest.map((cs) => ({ slug: cs.slug, name: cs.name, kind: about[cs.slug].kind, image: cover(cs.slug) }))} />
      </section>

      <section aria-labelledby="experience-title" id="experience">
        <h2 id="experience-title">Experience</h2>
        <p className="lede">Every star starts as dust. Mine did too. Open any job to read more.</p>
        <StarBirth stages={stages} />
      </section>

      <section aria-labelledby="cv-title" id="cv">
        <h2 id="cv-title">Skills</h2>
        <SkillMap groups={skillGroups.map((g) => ({ title: g.title, asks: ASKS[g.title], skills: g.items.map((name) => ({ name, proof: PROOF[name]?.[0] ?? "", at: PROOF[name]?.[1] ?? [] })) }))} places={places} />
        <h3 className="more">Where I learned</h3>
        <div className="learned">
          <div className="roots">
            {education.map((e) => <p className="degree" key={e.title}><span>Degree</span><strong>{e.title}</strong><time>{e.years}</time></p>)}
            <dl className="talk"><dt>To talk</dt>{languages.map((l) => <dd key={l.name}><strong>{l.name}</strong> <span>{l.level.split(" · ").at(-1)!.toLowerCase()}</span></dd>)}</dl>
          </div>
          <div>
            <p>Courses</p>
            <ul>{courses.map((c) => <li key={c.title}><strong>{c.title}</strong><span>{c.place}</span></li>)}</ul>
          </div>
        </div>
        <h3 className="more">What I use</h3>
        <dl className="kit">
          {toolGroups.map((g) => <div key={g.why}><dt>{g.why}</dt>{g.items.map((t) => <dd key={t}><ToolMark name={t} />{t}</dd>)}</div>)}
        </dl>
        <div className="take">
          <p>All of this, on one page.</p>
          <p className="go">
            <a className="btn down" download href={site.resume}>Download CV</a>
            <Link className="btn quiet" href="/contact">Send me a letter</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
