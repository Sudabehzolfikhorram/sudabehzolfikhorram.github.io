import type { Metadata } from "next";
import Link from "next/link";
import { AboutWalk, type Chapter } from "@/components/world/about-walk";
import { Music } from "@/components/world/music";

export const metadata: Metadata = {
  title: "About · Sudabeh",
  description:
    "How Sudabeh Zolfi Khorram went from law to product design, one season at a time, and the songs that were playing.",
};

/** A short story, in words that are easy to read in a second language. Every part has a season they love. */
const CHAPTERS: Chapter[] = [
  { year: "2021, autumn", title: "Law by day, design by night", body: "I study law. On the side I design study books, and learn to make heavy pages easy to follow." },
  { year: "2023, rain", title: "From pretty to easy", body: "I stop asking “Does it look good?” and start asking “Is it easy to use?”" },
  { year: "2024, snow", title: "I fall, then I get up", body: "Our cooking startup closes before it opens. It hurts. Then I get up, as a product designer." },
  { year: "2025, spring", title: "Real people, real answers", body: "I watch people use my work. They show me what to fix, and I love it." },
  { year: "2025, the sea", title: "Many products, one calm boat", body: "I work with several teams at once. I listen first, then I design." },
  { year: "Today, a clear night", title: "Making hard things simple", body: "Now I’m at Algonet, where I help people understand what AI tells them." },
];

export default function AboutPage() {
  return (
    <div className="about">
      <header className="about-top">
        <h1>I traded law for design.</h1>
        <p className="lead">Hi, I’m Sudabeh. This little planet is the story of how it happened.</p>
        <p className="walk-hint">Scroll, and walk with me.</p>
      </header>
      <AboutWalk chapters={CHAPTERS} />
      <Music />
      <section aria-labelledby="off-title" className="off">
        <div>
          <h2 id="off-title">There’s more road ahead</h2>
          <p>If we’re going the same way, let’s walk together.</p>
          <p className="go"><Link className="btn" href="/contact">Get in touch</Link></p>
        </div>
      </section>
    </div>
  );
}
