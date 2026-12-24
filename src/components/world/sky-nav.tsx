"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [{ href: "/work", label: "Work", more: "\u00a0and CV" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

/** A name and three places to go. */
export function SkyNav() {
  const path = usePathname();
  return (
    <header className="world-head">
      <p className="world-name"><Link href="/">Sudabeh</Link><i aria-hidden /><span>Product Designer</span></p>
      <nav aria-label="Main">
        {LINKS.map((l) => <Link aria-current={(path ?? "").startsWith(l.href) ? "page" : undefined} href={l.href} key={l.label}>{l.label}{"more" in l && <span>{l.more}</span>}</Link>)}
      </nav>
    </header>
  );
}
