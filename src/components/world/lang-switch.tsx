"use client";

import { Languages } from "lucide-react";
import { speak, useLang } from "./lang";

/** English or Persian, for the letter. */
export function LangSwitch() {
  const lang = useLang();
  return (
    <div aria-label={lang === "fa" ? "زبان" : "Language"} className="langs" data-lang={lang} dir="ltr" role="group">
      <button aria-pressed={lang === "en"} lang="en" onClick={() => speak("en")} type="button">English</button>
      <button aria-pressed={lang === "fa"} lang="fa" onClick={() => speak("fa")} type="button">فارسی</button>
    </div>
  );
}

/** The same choice as one small button, named after the language it brings. */
export function LangIcon() {
  const to = useLang() === "fa" ? "en" : "fa", name = to === "fa" ? "فارسی" : "English";
  return <button aria-label={name} className="shut" lang={to} onClick={() => speak(to)} title={name} type="button"><Languages aria-hidden size={20} strokeWidth={1.9} /></button>;
}
