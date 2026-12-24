import { site } from "@/lib/content";

/** One family of line icons, so eight different brands sit quietly next to each other. Shapes from Tabler Icons (MIT). */
const MARKS: Record<string, React.ReactNode> = {
  Email: <><rect height="14" rx="2" width="18" x="3" y="5" /><path d="m3 7 9 6 9-6" /></>,
  LinkedIn: <><rect height="16" rx="3" width="16" x="4" y="4" /><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" /></>,
  Telegram: <path d="m15 10-4 4 6 6 4-16-18 7 4 2 2 6 3-4" />,
  WhatsApp: <><path d="m3 21 1.65-3.8a9 9 0 1 1 3.4 2.9z" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" /></>,
  Instagram: <><rect height="16" rx="4" width="16" x="4" y="4" /><circle cx="12" cy="12" r="3" /><path d="M16.5 7.500v.01" /></>,
  Dribbble: <><circle cx="12" cy="12" r="9" /><path d="M9 3.600c5 6 7 10.5 7.5 16.200M6.4 19c3.5-3.5 6-6.5 14.5-6.400M3.1 10.750c5 0 9.814-.38 15.314-5" /></>,
  Behance: <><path d="M3 18V6h4.500a3 3 0 0 1 0 6 3 3 0 0 1 0 6zM3 12h4.500M14 13h7a3.5 3.5 0 0 0-7 0v2a3.5 3.5 0 0 0 6.64 1M16 6h3" /></>,
  Medium: <><circle cx="7.5" cy="12" r="4.5" /><ellipse cx="16" cy="12" rx="2" ry="4.2" /><path d="M20.5 8.500v7" /></>,
};

/** The other ways to reach Sudabeh. Each is an icon that opens up into its name when you point at it. */
export function Channels({ label }: { label: string }) {
  return (
    <ul aria-label={label} className="elsewhere">
      {[{ label: "Email", href: `mailto:${site.email}` }, ...site.socials].map((s) => (
        <li key={s.label}>
          <a aria-label={s.label} href={s.href} {...(s.href.startsWith("http") ? { rel: "noreferrer", target: "_blank" } : {})}>
            <svg aria-hidden fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">{MARKS[s.label]}</svg>
            <span aria-hidden><b>{s.label}</b></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
