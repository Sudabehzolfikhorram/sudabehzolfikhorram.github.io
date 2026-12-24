"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type Card = { slug: string; name: string; kind: string; image: string };

/** A list you can read in a second, and a deck of covers next to it. Pointing at a line brings its cover to the top. */
export function ProjectDeck({ cards }: { cards: Card[] }) {
  const [top, setTop] = useState(0);
  return (
    <div className="deck">
      <ul>
        {cards.map((c, i) => (
          <li data-on={i === top || undefined} key={c.slug}>
            <Link href={`/work/${c.slug}`} onFocus={() => setTop(i)} onPointerEnter={() => setTop(i)}>
              <Image alt="" className="deck-small" height={720} sizes="96px" src={c.image} width={960} />
              <strong>{c.name}</strong>
              <span>{c.kind}</span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden className="deck-pile">
        {cards.map((c, i) => {
          const under = (i - top + cards.length) % cards.length;
          return <Image alt="" height={720} key={c.slug} loading="lazy" sizes="(max-width: 860px) 90vw, 42vw" src={c.image} style={{ "--u": under, zIndex: cards.length - under } as React.CSSProperties} width={960} />;
        })}
      </div>
    </div>
  );
}
