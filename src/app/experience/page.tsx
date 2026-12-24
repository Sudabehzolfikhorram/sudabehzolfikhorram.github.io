import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/content";

const TO = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/work/#experience`;

export const metadata: Metadata = {
  title: "Work and CV · Sudabeh",
  alternates: { canonical: `${site.url}/work/` },
  robots: { index: false },
};

/** Work, career and CV are one page now. The site is static, so old links to this address are sent on by the page itself. */
export default function ExperiencePage() {
  return (
    <section className="lost">
      <meta content={`0;url=${TO}`} httpEquiv="refresh" />
      <h1>My career lives with my work now</h1>
      <p className="go"><Link className="btn" href="/work#experience">Go to experience</Link></p>
    </section>
  );
}
