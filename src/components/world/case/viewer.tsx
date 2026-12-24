"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Any screen in a story opens here, large enough to read. It closes with the button, with Escape, or by pressing beside it. */
export function Viewer({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null), [src, setSrc] = useState<{ src: string; alt: string } | null>(null);
  useEffect(() => { if (src) box.current?.showModal(); }, [src]);
  return (
    <div onClick={(e) => { const b = (e.target as Element).closest<HTMLElement>("[data-zoom]"); if (b) setSrc({ src: b.dataset.zoom!, alt: b.querySelector("img")?.alt ?? "" }); }}>
      {children}
      <dialog aria-label={src?.alt || "Screen"} className="viewer" onClick={(e) => { e.stopPropagation(); if (!(e.target as Element).closest("img")) box.current?.close(); }} onClose={() => setSrc(null)} ref={box}>
        <button aria-label="Close" className="shut" type="button"><X aria-hidden /></button>
        {/* eslint-disable-next-line @next/next/no-img-element -- its size is decided by the screen it is opened on */}
        {src && <div><img alt={src.alt} src={src.src} /></div>}
      </dialog>
    </div>
  );
}
