import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/work`;
export type Pic = { src: string; w: number; h: number; alt: string };
/** A real screen of a project: where it is, how large it is, and what it shows. */
export const pic = (name: string, w: number, h: number, alt: string): Pic => ({ src: `${BASE}/${name}.webp`, w, h, alt });

/** What a screen is seen in: a window, a phone, the device on the wall, or nothing. */
export type Frame = "window" | "phone" | "bare";

/**
 * A screen you can open and read at its full size. `tall` keeps the frame short and lets the page inside move as you scroll,
 * the way it would in your hands.
 */
export function Shot({ of, as = "window", tall, first, style }: { of: Pic; as?: Frame; tall?: boolean; first?: boolean; style?: CSSProperties }) {
  return (
    <button aria-label={`Enlarge: ${of.alt}`} className="shot" data-as={as} data-tall={tall || undefined} data-zoom={of.src} style={style} type="button">
      <span><Image alt={of.alt} height={of.h} loading={first ? "eager" : "lazy"} sizes={as === "phone" ? "(max-width: 760px) 60vw, 22vw" : "(max-width: 760px) 94vw, 60vw"} src={of.src} width={of.w} /></span>
    </button>
  );
}

/** One moment of the story: a heading that says it all, a few words, and what proves it. */
export function Beat({ title, children, show, as = "side" }: { title: string; children?: ReactNode; show?: ReactNode; /** Next to each other, the other way round, or one under the other. */ as?: "side" | "flip" | "wide" }) {
  return (
    <section className="beat" data-as={show ? as : "words"}>
      <div className="beat-words"><h2>{title}</h2>{children}</div>
      {show && <div className="beat-show">{show}</div>}
    </section>
  );
}

/** The last words of a story: how it ended, and what I took from it. */
export const Close = ({ title, children }: { title: string; children: ReactNode }) => <section className="beat close" data-as="words"><div className="beat-words"><h2>{title}</h2>{children}</div></section>;
