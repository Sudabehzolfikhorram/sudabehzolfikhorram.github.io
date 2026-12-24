import type { Metadata, Viewport } from "next";
import { Figtree, Markazi_Text, Vazirmatn } from "next/font/google";
import localFont from "next/font/local";
import { WorldShell } from "@/components/world/world-shell";
import { experience, site, skills } from "@/lib/content";
import "./globals.css";

// Markazi Text was drawn for Persian and Latin together, so titles keep one fine voice in both languages.
const title = Markazi_Text({ variable: "--font-title", subsets: ["latin", "arabic"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const vazir = Vazirmatn({ variable: "--font-vazir", subsets: ["arabic"], preload: false });
// Handwriting, only on the letter: a copperplate script for English. The browser fetches it when the letter asks.
// The file is kept in the project (OFL licence), so a build on a slow line never has to wait for it.
const copper = localFont({ variable: "--font-copper", src: "../fonts/pinyon-script-latin.woff2", weight: "400", preload: false, adjustFontFallback: false });

const description =
  "Product designer with 5+ years of experience in fintech, HR, B2B and enterprise AI. Twelve case studies, career and CV. Open to remote work.";

// The bar of a phone’s browser is part of the same night.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0d1c48" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Sudabeh Zolfi Khorram · Product Designer", template: "%s" },
  description,
  authors: [{ name: site.name }],
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: "Sudabeh Zolfi Khorram · Product Designer",
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Sudabeh Zolfi Khorram, product designer" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

// Structured data for search engines and recruiting tools.
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
  worksFor: experience.filter((r) => !r.end).map((r) => ({ "@type": "Organization", name: r.company })),
  knowsAbout: skills,
  sameAs: site.socials.filter((s) => !s.href.includes("wa.me")).map((s) => s.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${title.variable} ${figtree.variable} ${vazir.variable} ${copper.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
          type="application/ld+json"
        />
        <WorldShell>{children}</WorldShell>
      </body>
    </html>
  );
}
