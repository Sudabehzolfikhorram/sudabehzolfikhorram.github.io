import { caseStudies } from "@/lib/case-studies";

/** The three projects you walk past on the home page. */
const picks = [
  {
    slug: "kudos",
    kind: "Employee recognition",
    line: "Nobody opens a dashboard to say thank you, so I made it a social feed. About 500 people use it at ArvanCloud alone.",
  },
  {
    slug: "tamdid",
    kind: "Top-ups and payments",
    line: "Nobody tops up only once. So your last purchases come first, each with a Renew button.",
  },
  {
    slug: "investment-advisor",
    kind: "Investment matching",
    line: "It used to ask four steps of questions. Now the projects come first, and every match says why it fits.",
  },
];

/** What each project is, in a word or three. */
const KINDS: Record<string, string> = {
  kudos: "Employee recognition", tamdid: "Top-ups and payments", "investment-advisor": "Investment matching", iaps: "Trade routes on a map", atlas: "Enterprise AI", remeet: "Access and meetings", novinhost: "Web hosting",
  azman: "Services marketplace", "azman-erp": "Internal ERP", hamgam: "Field experts’ tool", kaaryar: "Company website", nanvanamak: "Cooking startup",
};
export const TAGS = ["Mobile", "Web app", "Dashboard", "Website"] as const;
export type Tag = (typeof TAGS)[number] | "Landing page";
/** What each one was designed for. */
const MADE_FOR: Record<string, Tag[]> = {
  iaps: ["Web app"],
   kudos: ["Dashboard", "Mobile"], tamdid: ["Mobile", "Web app"], "investment-advisor": ["Landing page"], atlas: ["Dashboard"], remeet: ["Web app", "Mobile"], novinhost: ["Website", "Mobile"],
  azman: ["Web app", "Mobile"], "azman-erp": ["Dashboard", "Mobile"], hamgam: ["Dashboard", "Web app", "Mobile"], kaaryar: ["Website", "Mobile"], nanvanamak: ["Mobile", "Web app"],
};
export const about: Record<string, { name: string; kind: string; tags: Tag[] }> = {
  ...Object.fromEntries(caseStudies.map((c) => [c.slug, { name: c.name, kind: KINDS[c.slug], tags: MADE_FOR[c.slug] }])),
};
/** A landing page is a website too, so it stays when only websites are shown. */
export const fits = (slug: string, tag: Tag) => about[slug].tags.some((t) => t === tag || (tag === "Website" && t === "Landing page"));

/** The cover made for each project, in its own colours (scripts/bake-covers.mjs). */
export const cover = (slug: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/world/covers/${slug}.webp`;

export const projects = picks.map((p) => ({ ...p, name: about[p.slug].name }));
