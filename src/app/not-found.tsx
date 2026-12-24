import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found · Sudabeh", robots: { index: false } };

/** An address that leads nowhere still ends up under the same sky. */
export default function NotFound() {
  return (
    <section className="lost">
      <h1>There’s nothing in this part of the sky</h1>
      <p>The page you’re looking for has moved, or it was never here.</p>
      <p className="go"><Link className="btn" href="/">Go home</Link><Link className="btn quiet" href="/work">See my work</Link></p>
    </section>
  );
}
