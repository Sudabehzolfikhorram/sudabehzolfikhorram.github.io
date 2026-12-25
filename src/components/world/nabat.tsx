"use client";

import { ArrowUp, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { answer, detectLang, type Lang, nextQuestions, SUGGESTIONS } from "@/lib/assistant";
import { projectNames, told } from "@/lib/assistant-projects";
import { askRemote, type Turn } from "@/lib/assistant-remote";
import { inPersian } from "@/lib/contact-fa";
import { checkContact, sendInBackground, sendMessage } from "@/lib/contact";
import { Pet } from "./pet";
import { speak, useLang } from "./lang";
import { LangIcon } from "./lang-switch";
import { SHEET } from "./steady";

/**
 * Nabat is a star named after the golden sugar crystal that every Persian home stirs into hot tea to make things better.
 * It answers questions about Sudabeh. There is no chat: it is a star that lives on the page. Press it, and it stops right
 * there and opens next to itself. One answer at a time, in English or Persian.
 * The facts are the same as before (assistant.ts, or the AI backend when it's set up). Only the delivery is new.
 */
type Says = {
  id: number; question: string; quip: string; text: string; lang: Lang; intents: string[];
  links: { href: string; label: string }[]; forwarded: boolean;
};
const MAX_FORWARDS = 5;
const THINK_MS = 1300;
/** Longer answers start with this much, and the rest is one press away. */
const SHORT = 300;

/** What Nabat says before it passes on her words. The answer itself is always hers. */
const QUIPS: Record<string, Record<Lang, string>> = {
  greet: { en: "", fa: "" }, howAreYou: { en: "", fa: "" }, ack: { en: "", fa: "" }, compliment: { en: "", fa: "" }, bye: { en: "", fa: "" }, rude: { en: "", fa: "" }, bot: { en: "", fa: "" },
  thanks: { en: "I’ll be right here.", fa: "من همین‌جا هستم." },
  who: { en: "This is how Sudabeh tells it:", fa: "خود سودابه این‌طور تعریف می‌کند:" },
  whyHire: { en: "I’m her star, so I’m not neutral. She says:", fa: "من ستاره‌اش هستم و بی‌طرف نیستم. خودش می‌گوید:" },
  weakness: { en: "A brave question, and an honest answer:", fa: "سؤال شجاعانه‌ای است، با یک جواب صادقانه:" },
  salary: { en: "That one is better between the two of you:", fa: "این یکی را بهتر است با خودش حرف بزنید:" },
  lawToDesign: { en: "My favourite part of her story:", fa: "قسمت موردعلاقه من از داستانش:" },
  tools: { en: "This is what’s on her desk:", fa: "روی میز کارش این‌ها هست:" },
  contact: { en: "She reads every message herself:", fa: "همه پیام‌ها را خودش می‌خواند:" },
  music: { en: "I hear these all day:", fa: "من هر روز این‌ها را می‌شنوم:" },
  nabat: { en: "That’s me!", fa: "من را می‌گویید!" },
};
const DEFAULT_QUIPS: Record<Lang, string[]> = {
  en: ["In Sudabeh’s words:", "Sudabeh told me this:", "Straight from Sudabeh:", "She says it like this:"],
  fa: ["از زبان سودابه:", "سودابه برایم این‌طور گفته:", "جواب خود سودابه:", "خودش می‌گوید:"],
};
/** While it looks for the answer it says where it is looking, so the wait means something. */
const LOOKS: [string[], Record<Lang, string>][] = [
  [["contact", "cv", "availability", "hours", "salary", "inquiry", "dribbble"], { en: "Finding the shortest way to her…", fa: "دارم کوتاه‌ترین راه رسیدن به سودابه را پیدا می‌کنم…" }],
  [["music"], { en: "Turning the music down for a second…", fa: "یک لحظه صدای آهنگ را کم می‌کنم…" }],
  [["who", "experience", "education", "lawToDesign", "courses", "gap", "story", "alaatv", "jaygah", "chapagha", "algonet", "novaday"], { en: "Going back to where it began…", fa: "دارم برمی‌گردم به اول داستان…" }],
  [["tools", "skills", "ai", "process", "designSystem", "research", "team"], { en: "Taking a look at her desk…", fa: "دارم به میز کارش سر می‌زنم…" }],
];
const looking = (ids: string[], lang: Lang) => {
  const name = projectNames[ids[0]]?.[lang];
  if (name) return lang === "fa" ? `دارم داستان ${name} را باز می‌کنم…` : `Opening the story of ${name}…`;
  return LOOKS.find(([of]) => of.includes(ids[0]))?.[1][lang] ?? (lang === "fa" ? "الان برایتان پیدایش می‌کنم…" : "Let me find that for you…");
};
const UI = {
  en: {
    unknown: "Good question. Sudabeh hasn’t told me that yet, and I don’t make things up. I’ve just passed it on to her.",
    unsent: "Good question. Sudabeh hasn’t told me that yet, and I don’t make things up. You can ask her on the contact page.",
    reply: "Want a reply? Leave an email, phone number or Telegram.", send: "Send", sent: "Sent. She’ll reply to you there.", failed: "That didn’t go through. Please try again.",
    close: "Close", hello: "Hi, I’m Nabat.", about: "I’m Sudabeh’s little star, named after the golden sugar we stir into tea. I know the story behind every project here.", field: "Ask Nabat about Sudabeh", hint: "Ask me about Sudabeh", ask: "Ask", you: "You asked:", rest: "Read the rest",
  },
  fa: {
    unknown: "سؤال خوبی است. سودابه هنوز درباره‌اش چیزی به من نگفته و من از خودم حرف درنمی‌آورم. همین الان برای خودش فرستادمش.",
    unsent: "سؤال خوبی است. سودابه هنوز درباره‌اش چیزی به من نگفته و من از خودم حرف درنمی‌آورم. لطفاً از صفحه تماس از خودش بپرسید.",
    reply: "می‌خواهید خودش جواب بدهد؟ ایمیل، شماره یا تلگرام بگذارید.", send: "بفرست", sent: "به دستش رسید. همان‌جا جواب می‌دهد.", failed: "ارسال نشد. لطفاً دوباره امتحان کنید.",
    close: "بستن", hello: "سلام، من نباتم.", about: "ستاره کوچک سودابه‌ام و اسمم از نبات چای می‌آید. داستان پشت همه پروژه‌های اینجا را بلدم.", field: "سؤالتان را از نبات بپرسید", hint: "درباره سودابه بپرسید", ask: "بپرس", you: "پرسیدید:", rest: "ادامه‌اش را بخوانید",
  },
};
export function Nabat() {
  const lang = useLang(), ui = UI[lang], [spot, setSpot] = useState<React.CSSProperties>({});
  const [input, setInput] = useState("");
  const [says, setSays] = useState<Says | null>(null);
  const [question, setQuestion] = useState(""), [look, setLook] = useState<{ lang: Lang; text: string }>({ lang: "en", text: "" });
  const inner = useRef<HTMLDivElement>(null), [high, setHigh] = useState<number>();
  const [state, setState] = useState<"idle" | "thinking" | "leaving">("idle");
  const history = useRef<Turn[]>([]);
  const asked = useRef<string[]>([]);
  const forwards = useRef(0);
  const nextId = useRef(1);
  const busy = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const star = useRef<HTMLButtonElement>(null);
  const [awake, setAwake] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const open = says !== null || state === "thinking";

  const close = useCallback(() => {
    if (busy.current) return;
    setState("leaving");
    window.setTimeout(() => { setSays(null); setState("idle"); setAwake(false); }, 380);
  }, []);

  // The panel grows and shrinks with what is in it, instead of jumping.
  useEffect(() => {
    if (!inner.current) return;
    const see = new ResizeObserver(([e]) => setHigh(Math.ceil(e.borderBoxSize[0].blockSize)));
    see.observe(inner.current);
    return () => see.disconnect();
  }, []);

  // A press anywhere else lets it go back to flying.
  useEffect(() => {
    if (!awake || open) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest?.(".dock,.pet,.veil")) setAwake(false); };
    const off = (e: KeyboardEvent) => { if (e.key === "Escape") { setAwake(false); star.current?.focus({ preventScroll: true }); } };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", off);
    return () => { window.removeEventListener("pointerdown", away); window.removeEventListener("keydown", off); };
  }, [awake, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // On a phone it is a sheet at the bottom. It stands on the keyboard, and the page behind it does not move.
  useEffect(() => {
    const el = dock.current, view = window.visualViewport;
    if (!el || !(awake || open) || !matchMedia(SHEET).matches) return;
    const fit = () => {
      if (!view || view.scale > 1.05) return;
      el.style.setProperty("--keys", `${Math.max(0, Math.round(innerHeight - view.height - view.offsetTop))}px`);
      el.style.setProperty("--see", `${Math.round(view.height)}px`);
    };
    const hold = (e: TouchEvent) => { const s = (e.target as Element).closest(".dock-say"); if (!s || s.scrollHeight <= s.clientHeight) e.preventDefault(); };
    fit();
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      view?.removeEventListener("resize", fit); view?.removeEventListener("scroll", fit); el.removeEventListener("touchmove", hold);
      el.style.setProperty("--keys", "0px");
    };
  }, [awake, open]);

  /** A sheet can be pulled down to close it. */
  const pull = (e: React.PointerEvent) => {
    const el = dock.current;
    if (!el || !matchMedia(SHEET).matches || (e.target as Element).closest("button")) return;
    const from = e.clientY, since = e.timeStamp, id = e.pointerId;
    let down = 0;
    const move = (m: PointerEvent) => { if (m.pointerId !== id) return; down = Math.max(0, m.clientY - from); el.style.transition = "none"; el.style.translate = `0 ${down}px`; };
    const drop = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop);
      el.style.transition = el.style.translate = "";
      if (down > 90 || (down > 24 && down / (m.timeStamp - since) > 0.5)) { if (open) close(); else sleep(); }
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
  };

  /** It opens where it was pressed: beside the star, on the side with more room, and never past the edge of the window. */
  const wake = () => {
    // The keyboard waits until the field is pressed: it would cover half of what the sheet says.
    if (matchMedia(SHEET).matches) { setSpot({}); setAwake(true); window.setTimeout(() => dock.current?.focus({ preventScroll: true }), 60); return; }
    const b = star.current?.getBoundingClientRect(), x = b ? b.left + b.width / 2 : innerWidth / 2, y = b ? b.top + b.height / 2 : innerHeight / 2, gap = (b?.width ?? 80) * 0.5 + 22, phone = innerWidth < 760;
    const low = y > innerHeight / 2, edge = Math.max(20, (low ? innerHeight - y : y) + (phone ? gap : -54));
    setSpot({ [low ? "bottom" : "top"]: edge, ...(phone ? { left: 12, right: 12 } : x > innerWidth / 2 ? { right: innerWidth - x + gap } : { left: x + gap }), maxHeight: innerHeight - edge - 20, transformOrigin: `${x > innerWidth / 2 ? "100%" : "0"} ${low ? "100%" : "0"}` });
    setAwake(true); window.setTimeout(() => field.current?.focus({ preventScroll: true }), 60);
  };
  const sleep = () => { setAwake(false); star.current?.focus({ preventScroll: true }); };

  const ask = async (raw: string) => {
    const q = raw.trim().slice(0, 600);
    if (!q || busy.current) return;
    busy.current = true;
    // On a phone the keyboard goes away, so there is room for the answer.
    if (matchMedia(SHEET).matches) dock.current?.focus({ preventScroll: true });
    setInput("");
    setQuestion(q);
    // Clear the last answer out of the air before the next one arrives.
    if (says) {
      setState("leaving");
      await new Promise((r) => setTimeout(r, 380));
    }
    setSays(null);
    setState("thinking");
    const lang = detectLang(q), about = asked.current.findLast((id) => told[id]);
    if (lang === "fa") speak("fa");
    const local = answer(q, undefined, about);
    setLook({ lang, text: looking(local.intents, lang) });
    const [remote] = await Promise.all([askRemote(q, history.current.slice(-8), lang), new Promise((r) => setTimeout(r, THINK_MS))]);
    const forward = remote ? remote.forward : local.offerForward;
    const canForward = forward && forwards.current < MAX_FORWARDS;
    if (canForward) {
      forwards.current += 1;
      sendInBackground({ message: `Question for you, asked through Nabat:\n\n${q}`, contact: "", topic: "Assistant question" });
    }
    const unknown = !remote && local.unknown;
    const id = nextId.current++;
    const reply: Says = {
      id, question: q, lang: remote?.lang ?? local.lang, intents: local.intents,
      quip: unknown ? "" : (QUIPS[local.intents[0]] ?? { en: DEFAULT_QUIPS.en[id % 4], fa: DEFAULT_QUIPS.fa[id % 4] })[remote?.lang ?? local.lang],
      text: remote?.text ?? (unknown ? UI[local.lang][canForward ? "unknown" : "unsent"] : local.text),
      links: remote?.links ?? local.links, forwarded: Boolean(canForward),
    };
    history.current.push({ role: "user", text: q }, { role: "assistant", text: reply.text });
    asked.current.push(...local.intents, ...(local.facet ? [local.facet] : []));
    setSays(reply);
    setState("idle");
    busy.current = false;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  return (
    <>
      <div aria-hidden className="veil" data-on={awake || open} onClick={() => (open ? close() : sleep())} />
      <div className="dock" data-on={awake || open} data-solid dir={lang === "fa" ? "rtl" : "ltr"} inert={!awake && !open} lang={lang} role="dialog" aria-label={ui.field} ref={dock} style={spot} tabIndex={-1}>
        <div className="dock-top" onPointerDown={pull}>
          <i aria-hidden className="grip" />
          {says || state === "thinking" ? <p className="you"><span className="sr-only">{ui.you} </span><bdi lang={detectLang(says?.question ?? question)}>{says?.question ?? question}</bdi></p> : <h2>{ui.hello}</h2>}
          <LangIcon />
          <button aria-label={ui.close} className="shut" onClick={() => (open ? close() : sleep())} title={ui.close} type="button"><X aria-hidden size={20} /></button>
        </div>
        <div aria-live="polite" className="dock-say" data-leaving={state === "leaving"} style={{ height: high }}>
          <div ref={inner}>
          {!open && (
            <div className="hello">
              <p>{ui.about}</p>
              <div className="tries">
                {SUGGESTIONS[lang].slice(0, 3).map((s) => <button key={s} onClick={() => ask(s)} type="button">{s}</button>)}
              </div>
            </div>
          )}
          {state === "thinking" && <Looking lang={look.lang} text={look.text} />}
          {says && <Answer key={says.id} next={says.intents.length ? asked : null} onAsk={ask} says={says} />}
          </div>
        </div>
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="nabat-ask">{ui.field}</label>
          <input autoComplete="off" dir={input ? "auto" : undefined} enterKeyHint="send" id="nabat-ask" lang={input ? detectLang(input) : undefined} maxLength={600} onChange={(e) => setInput(e.target.value)} placeholder={ui.hint} ref={field} value={input} />
          <button aria-label={ui.ask} className="ask" disabled={!input.trim() || state === "thinking"} type="submit"><ArrowUp aria-hidden size={20} strokeWidth={2.4} /></button>
        </form>
      </div>
      <Pet lang={lang} mood={state === "thinking" ? "thinking" : says ? "speaking" : awake ? "open" : "free"} onPress={() => (open ? close() : awake ? sleep() : wake())} ref={star} />
    </>
  );
}

/** The answer is a star, and it is being drawn: a light runs from point to point, and each one it passes starts to shine. */
function Looking({ lang, text }: { lang: Lang; text: string }) {
  const at = (i: number, r: number) => { const a = (i * Math.PI) / 5 - Math.PI / 2; return [32 + Math.cos(a) * r, 34 + Math.sin(a) * r].map((v) => v.toFixed(1)); };
  const path = `M${Array.from({ length: 10 }, (_, i) => at(i, i % 2 ? 11.5 : 25).join(" ")).join("L")}Z`;
  return (
    <div className="thinking" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <svg aria-hidden viewBox="0 0 64 64">
        <path d={path} pathLength={100} />
        <path className="run" d={path} pathLength={100} />
        {[0, 1, 2, 3, 4].map((i) => { const [x, y] = at(i * 2, 25); return <g key={i} style={{ "--at": `${i * 0.36}s` } as React.CSSProperties} transform={`translate(${x} ${y})`}><path d="M0-6.500C.5-1.300 1.300-.5 6.500 0 1.300.5.5 1.300 0 6.500-.5 1.300-1.300.5-6.500 0-1.300-.5-.5-1.300 0-6.500z" /></g>; })}
      </svg>
      <p>{text}</p>
    </div>
  );
}

/** As many whole sentences as fit in `max` letters. */
function longest(text: string, max: number) {
  const ends = [...text.matchAll(/[.!?؟](?=\s|$)/g)].map((m) => m.index + 1);
  return text.slice(0, ends.filter((e) => e <= max).at(-1) ?? ends[0] ?? text.length);
}

function Answer({ says, onAsk, next }: {
  says: Says; onAsk: (q: string) => void; next: { current: string[] } | null;
}) {
  const [follow] = useState(() => nextQuestions(says.intents, next?.current ?? [], says.lang)[0]);
  // One thing to do, and one thing to ask next. Anything more is a menu, and the question box is right there.
  const link = says.links[0];
  const ui = UI[says.lang];
  const first = longest(says.text, SHORT), [whole, setWhole] = useState(says.text.length - first.length < 80);
  const parts = (whole ? says.text : first).split(/\n+/);
  let n = 0;
  const word = (w: string, k: string) => <span className="word" key={k + n} style={{ "--wait": `${200 + Math.min(n++ * 26, 1900)}ms` } as React.CSSProperties}>{w}</span>;
  const line = (t: string, k: string) => t.split(/\s+/).filter(Boolean).flatMap((w) => [word(w, k), " "]);
  return (
    <div className="answer" dir={says.lang === "fa" ? "rtl" : "ltr"} lang={says.lang}>
      <p className="sr-only">{says.quip} {says.text}</p>
      <div aria-hidden className="said">
        {says.quip && <p className="quip">{line(says.quip, "q")}</p>}
        {parts.map((p, i) => <p className="words" key={i}>{line(p, `p${i}`)}</p>)}
      </div>
      {!whole && <button className="rest" onClick={() => setWhole(true)} type="button">{ui.rest}</button>}
      <div className="after">
        {link && (/\.pdf$/.test(link.href)
          ? <a className="btn down" download href={link.href}>{link.label}</a>
          : <Link className="btn" href={link.href}>{link.label}</Link>)}
        {follow && <button className="ask-next" onClick={() => onAsk(follow)} type="button">{follow}</button>}
      </div>
      {says.forwarded && <LeaveContact question={says.question} ui={ui} />}
    </div>
  );
}

function LeaveContact({ question, ui }: { question: string; ui: (typeof UI)["en"] }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"open" | "sending" | "sent" | "failed">("open");
  const [error, setError] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const c = checkContact(value);
    if (!c.valid) return setError((ui === UI.fa ? inPersian(c.error) : c.error) ?? "");
    setError("");
    setState("sending");
    try {
      await sendMessage({ message: `They’d like a reply to: ${question}`, contact: value, topic: "Assistant question" });
      setState("sent");
    } catch {
      setState("failed");
    }
  };
  if (state === "sent") return <p className="leave" role="status">{ui.sent}</p>;
  return (
    <form className="leave" noValidate onSubmit={send}>
      <label htmlFor="nabat-reply">{ui.reply}</label>
      <span>
        <input aria-invalid={Boolean(error)} autoComplete="email" dir="ltr" id="nabat-reply" onChange={(e) => setValue(e.target.value)} value={value} />
        <button className="btn" disabled={state === "sending"} type="submit">{ui.send}</button>
      </span>
      {(error || state === "failed") && <p role="alert">{error || ui.failed}</p>}
    </form>
  );
}
