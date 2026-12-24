// Builds the one-page CV: `npm run cv`. Writes public/Sudabeh-Zolfi-Khorram-Resume.pdf, the file every "Download CV" button links to.
//
// It is made for two readers. A person scans it in a few seconds: a narrow column for skills, a wide one for work, and room to
// breathe. A hiring system (ATS) parses it: real text, standard headings, no tables or icons, and a reading order that goes
// name, summary, work, then the narrow column, never across both. The only sign of the site is its night blue, one thin line of
// gold, and a faint halo of brush strokes that fades out of the top right corner.
//
// Titles, companies, dates, skills, tools and courses come straight from src/lib/content.ts, so the CV and the site always agree.
// Only the short points under each job are written here.
//
// Needs Google Chrome. Set CHROME to its path if it is not found.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { courses, education, experience, formatRange, languages, site, skillGroups, toolGroups } from "../src/lib/content.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://sudabehzolfikhorram.github.io";
const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Google Chrome was not found. Set CHROME to its path.");
const font = readFileSync(join(root, "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2")).toString("base64");

const contact = [
  ["Tehran, Iran (open to remote)"],
  [site.email, `mailto:${site.email}`],
  ["+98 991 206 6324", "tel:+989912066324"],
  ["sudabehzolfikhorram.github.io", `${SITE}/`],
  ["linkedin.com/in/sudabehzolfikhorram2001", "https://www.linkedin.com/in/sudabehzolfikhorram2001/"],
];
const summary = "Product designer with 5+ years of experience, from learning content to fintech, HR and enterprise software. I turn complex rules and data into products people understand, from first research to design system and developer handoff.";

const points = {
  "Algonet": [
    "Design B2B products for companies with 200+ employees: monitoring, ERP modules and data-heavy dashboards.",
    "Designed and vibe coded IAPS, a map that compares every route for importing basic goods by time and cost.",
    "Design Atlas, an AI platform that suggests simpler processes. With AI tools, the team went from brief to a live first version in two to three days.",
    "Built the design system, the visual identity and the brand book.",
  ],
  "AzMan": ["Designed three connected products end to end: a services marketplace, a follow-up tool for field experts, and their ERP."],
  "Novin Host": ["Redesigned a 15-year-old hosting company’s site around one visual system."],
  "Kaaryar Studio": ["Redesigned a social-impact studio’s site, mobile first: studio.kaaryar.ir."],
  "Tamdid": ["Designed a fintech product from first idea to development: subscriptions, wallet and payments, with one design system for mobile and web."],
  "Novaday": [
    "Kudos, an HR platform: turned the home page from a dashboard into a social feed, and designed the employee side and HR admin. About 500 people use it at ArvanCloud alone.",
    "Remeet, a multilingual access system. Winner at Tehran Design Week.",
  ],
  "ChapAgha": ["Redesigned the product listing page for business cards."],
  "Nan va Namak": ["Took a cooking platform from idea to final UI. It did not launch."],
  "Jaygah": ["Designed marketing packages and campaign content."],
  "AlaaTV (Online School)": ["Designed learning content for Iran’s university entrance exam."],
};
// Newest first, by the month a job ended.
const jobs = experience.toSorted((a, b) => (b.end ?? "9999").localeCompare(a.end ?? "9999")).map((e) => {
  if (!points[e.company]) throw new Error(`Write the CV points for ${e.company} in scripts/build-cv.mjs.`);
  return [e.title, e.company, e.company === "Nan va Namak" ? e.type : `${e.type}, ${e.mode.toLowerCase()}`, formatRange(e.start, e.end), points[e.company]];
});
/** Short names share a line, so the narrow column stays easy to scan. */
const lines = (items, wide = 34) => items.reduce((out, t) => { const at = out.findIndex((l) => l.length + t.length + 2 <= wide); if (at >= 0) out[at] += `, ${/^[A-Z][a-z]/.test(t) && items === skills ? t[0].toLowerCase() + t.slice(1) : t}`; else out.push(t); return out; }, []);
const skills = skillGroups.flatMap((g) => g.items);
const side = [
  ["Skills", lines(skills)],
  ["Tools", lines(toolGroups.flatMap((g) => g.items.flatMap((t) => t.split(" and "))))],
  ["Education", education.map((e) => [e.title, e.years])],
  ["Courses", courses.map((c) => [c.title, c.place])],
  ["Languages", languages.map((l) => `${l.name} (${l.level.split(" · ").at(-1).toLowerCase()})`)],
];

/** Short brush strokes turning round the corner of the page, gold near it and blue further out, until nothing is left of them. */
const halo = () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, out = [], mix = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * t));
  for (let r = 7; r < 78; r += 2.1) for (let a = 90 + rnd() * 8; a < 184;) {
    const len = (5 + rnd() * 9) / r * 57.3, fade = (1 - r / 78) ** 1.5 * (0.5 + rnd() * 0.5), at = (d, k) => [100 + Math.cos(d / 57.3) * (r + k), Math.sin(d / 57.3) * (r + k)].map((v) => v.toFixed(2)).join(" "), k = (rnd() - 0.5) * 1.6;
    const c = r < 26 ? mix([236, 184, 62], [150, 188, 232], Math.max(0, (r - 13) / 13)) : rnd() > 0.9 ? [236, 196, 100] : mix([128, 170, 226], [190, 212, 242], rnd());
    out.push(`<path d="M${at(a, k)}A${r} ${r} 0 0 1 ${at(a + len, k + 0.5)}" stroke="rgb(${c})" stroke-opacity="${(fade * 0.56).toFixed(3)}" stroke-width="${(0.7 + rnd() * 0.7).toFixed(2)}"/>`);
    a += len + (1.6 + rnd() * 2) / r * 57.3;
  }
  return `<svg class="halo" viewBox="0 0 100 100" fill="none" stroke-linecap="round" aria-hidden="true">${out.join("")}</svg>`;
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sudabeh Zolfi Khorram, Product Designer, CV</title><style>
@font-face { font-family: Jakarta; src: url("data:font/woff2;base64,${font}") format("woff2"); font-weight: 200 800; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { position: relative; width: 210mm; padding: 14mm 16mm 10mm; font: 400 8.6pt/1.42 Jakarta, Arial, sans-serif; font-variant-ligatures: none; font-kerning: none; word-spacing: 0.05em; color: #26304d; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: inherit; text-decoration: none; }
.halo { position: absolute; right: 0; top: 0; width: 100mm; height: 100mm; }
header, .page { position: relative; }
header { display: flex; align-items: center; justify-content: space-between; }
/* The same glass button as on the site: night blue, with a thin line of gold. */
.site { padding: 2.6mm 5.4mm 2.7mm; border: 0.35mm solid #e0b14a; border-radius: 99mm; background: linear-gradient(180deg, #24407f, #14265a); font-size: 8.6pt; line-height: 1.2; font-weight: 600; color: #fff; }
h1 { font-size: 25pt; line-height: 1.05; font-weight: 700; letter-spacing: -0.018em; word-spacing: 0.06em; color: #14265a; }
.contact { font-size: 7.9pt; }
.contact a { white-space: nowrap; }
.role { margin-top: 1.6mm; font-size: 12pt; font-weight: 500; color: #14265a; }
.page { display: grid; grid-template-columns: 50mm 1fr; column-gap: 13mm; margin-top: 8mm; }
main { grid-column: 2; grid-row: 1; }
aside { grid-column: 1; grid-row: 1; }
h2 { margin-bottom: 2.6mm; font-size: 11pt; line-height: 1.2; font-weight: 700; color: #14265a; }
main h2 { padding-bottom: 1.8mm; border-bottom: 0.35mm solid #e0b14a; }
.sum { margin-bottom: 5.5mm; }
.job + .job { margin-top: 2.9mm; }
.job h3 { font-size: 9.2pt; line-height: 1.35; font-weight: 700; color: #14265a; }
.job .line { display: flex; align-items: baseline; justify-content: space-between; gap: 2mm; }
.job .when { flex: none; font-size: 7.4pt; color: #4a5676; }
.job .how { font-size: 7.8pt; color: #4a5676; }
.job ul { margin-top: 0.5mm; list-style: none; }
.job li + li { margin-top: 0.8mm; }
aside section + section { margin-top: 5.2mm; }
aside ul { list-style: none; white-space: nowrap; }
aside li + li { margin-top: 0.8mm; }
aside b { display: block; font-weight: 600; color: #26304d; }
aside b + span { color: #4a5676; }
</style></head><body>${halo()}
<header><div><h1>Sudabeh Zolfi Khorram</h1><p class="role">Product Designer</p></div><a class="site" href="${SITE}/">View website</a></header>
<div class="page"><main>
<p class="sum">${esc(summary)}</p>
<h2>Work Experience</h2>
${jobs.map(([title, company, how, when, points]) => `<div class="job"><div class="line"><h3>${esc(title)}, ${esc(company)}</h3> <p class="when">${when}</p></div><p class="how">${esc(how)}</p><ul>${points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("\n")}
</main><aside>
<section><h2>Contact</h2><ul class="contact">${contact.map(([t, h]) => `<li>${h ? `<a href="${h}">${t}</a>` : t}</li>`).join("")}</ul></section>
${side.map(([h, rows]) => `<section><h2>${h}</h2><ul>${rows.map((r) => `<li>${Array.isArray(r) ? `<b>${esc(r[0])}</b> <span>${esc(r[1])}</span>` : esc(r)}</li>`).join("")}</ul></section>`).join("\n")}
</aside></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "cv-")), page = join(dir, "cv.html"), draft = join(dir, "cv.pdf");
const run = (...args) => execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${join(dir, "profile")}`, ...args, pathToFileURL(page).href], { stdio: "ignore" });
try {
  writeFileSync(page, html);
  run("--no-pdf-header-footer", `--print-to-pdf=${draft}`);
  // Fail rather than ship a CV that runs on to a second page.
  const pages = readFileSync(draft, "latin1").match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0;
  const png = process.argv.indexOf("--png");
  if (png > 0) { run("--hide-scrollbars", "--window-size=794,1123", "--force-device-scale-factor=2", `--screenshot=${join(dir, "cv.png")}`); writeFileSync(process.argv[png + 1], readFileSync(join(dir, "cv.png"))); }
  if (pages !== 1) throw new Error(`The CV has ${pages} pages. Shorten the text until it fits on one.`);
  writeFileSync(join(root, "public/Sudabeh-Zolfi-Khorram-Resume.pdf"), readFileSync(draft));
  console.log("Wrote public/Sudabeh-Zolfi-Khorram-Resume.pdf, one page.");
} finally { try { rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome may still hold its profile for a moment. */ } }
