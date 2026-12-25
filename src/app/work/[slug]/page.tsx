import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "@/components/world/case/stories";
import { Viewer } from "@/components/world/case/viewer";
import { about, cover } from "@/components/world/projects";
import { Tags } from "@/components/world/tags";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";
import "@/components/world/case/case.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const cs = getCaseStudy((await params).slug);
  if (!cs) return {};
  // Sent to somebody, a story shows its own name and cover, not the ones of the home page. JPEG, because not every app reads WebP here.
  const title = `${cs.name}, a case study by Sudabeh Zolfi Khorram`, image = `/world/share/${cs.slug}.jpg`;
  return { title: `${cs.name} · Case study · Sudabeh`, description: cs.tagline, openGraph: { type: "article", title, description: cs.tagline, images: [{ url: image, width: 1200, height: 630, alt: `${cs.name} cover` }] }, twitter: { card: "summary_large_image", title, description: cs.tagline, images: [image] } };
}

/** One project, told as a story. Every page starts and ends the same way; what happens in between belongs to the project. */
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params, cs = getCaseStudy(slug), story = stories[slug];
  if (!cs || !story) notFound();
  const i = caseStudies.indexOf(cs), next = caseStudies[(i + 1) % caseStudies.length];
  return (
    <Viewer>
      <article className="case" data-slug={slug}>
        <div aria-hidden className="case-sky" style={{ backgroundImage: `url(${cover(`${slug}-sky`)})` }} />
        <header className="case-top">
          <div className="case-words">
            <Link className="case-back" href="/work#projects"><ArrowLeft aria-hidden />All projects</Link>
            <h1><Image alt="" height={640} loading="eager" sizes="96px" src={cover(`${slug}-mark`)} width={640} />{cs.name}</h1>
            <p className="hook">{story.hook}</p>
            <p className="case-lead">{story.lead}</p>
            {story.links?.map((l) => <a className="btn" href={l.href} key={l.href} rel="noopener" target="_blank">{l.label}</a>)}
          </div>
          <div className="case-scene">{story.scene}</div>
          <dl className="case-facts">{story.facts.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.is}</dd></div>)}</dl>
        </header>
        <section aria-labelledby="short" className="short">
          <h2 id="short">The short version</h2>
          <ol>{(["The problem", "What I decided", "What came of it"] as const).map((name, n) => <li key={name}><h3>{name}</h3><p>{story.short[n]}</p></li>)}</ol>
        </section>
        {story.body}
        <nav aria-label="More projects" className="case-next">
          <Link href={`/work/${next.slug}`}>
            <span className="case-next-pic"><Image alt="" height={720} loading="lazy" sizes="(max-width: 760px) 94vw, 40vw" src={cover(next.slug)} width={960} /></span>
            <span><small>Next story</small><strong>{next.name}</strong><span>{about[next.slug].kind}</span><Tags of={about[next.slug].tags} /><span className="btn">Read it</span></span>
          </Link>
          <p><Link href="/work#projects">All projects</Link><Link href="/contact">Send me a letter</Link></p>
        </nav>
      </article>
    </Viewer>
  );
}
