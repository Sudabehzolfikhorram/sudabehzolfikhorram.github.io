"use client";

import { useEffect, useRef } from "react";
import { useWorld } from "./world-context";

/** A real button stands exactly where the small person does, so a click, a tap or the keyboard can greet them. */
export function WalkMe() {
  const { run } = useWorld(), me = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    run((a) => a.onSpot?.((x, y, high) => {
      const b = me.current;
      if (!b) return;
      b.hidden = !high;
      if (!high) return;
      b.style.cssText = `width:${Math.max(56, high * 0.42)}px;height:${high + 16}px;transform:translate(${x}px,${y - 8}px) translateX(-50%)`;
    }));
  }, [run]);
  return <button aria-label="Say hi to Sudabeh" className="walk-me" hidden onClick={() => run((a) => a.greet?.())} ref={me} type="button"><span aria-hidden>Say hi</span></button>;
}
