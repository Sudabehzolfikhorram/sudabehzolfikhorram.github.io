"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { checkContact, mailLink, sendMessage } from "@/lib/contact";
import { inPersian } from "@/lib/contact-fa";
import { Channels } from "./channels";
import { useLang } from "./lang";
import { LangSwitch } from "./lang-switch";
import { useWorld } from "./world-context";

type Phase = "writing" | "sending" | "sent" | "stuck";
const TOPICS = ["A role", "A project", "A question"] as const;
const SAY = {
  en: {
    title: "Send a letter to my planet.", intro: "Write it here and watch it fly. I read every one myself.", about: "It’s about", topics: TOPICS as readonly string[], message: "Your message", empty: "Write your message first, then send it.",
    reply: "Where can I reply?", ways: "Email, phone or @telegram", mean: ["Did you mean ", "?"], send: "Send", sending: "Sending…", again: "Try again", slow: "This can take a few seconds.",
    offline: "You seem to be offline. Your message is safe here, so send it when you’re back, or ", stuck: "I couldn’t confirm that your message arrived. It’s still here, so try again, or ", mail: "send it from your email app",
    sent: "Your message is with me.", thanks: (to: string) => <>Thank you for writing. I’ll reply to <bdi>{to}</bdi>.</>, nowhere: "Thank you for writing. You didn’t leave an email or phone number, so I can’t reply to this one.", another: "Write another message", elsewhere: "Other ways to reach me",
  },
  fa: {
    title: "نامه‌ای به سیاره من.", intro: "همین‌جا بنویسید و پروازش را ببینید. همه نامه‌ها را خودم می‌خوانم.", about: "درباره", topics: ["موقعیت شغلی", "پروژه", "سؤال"] as readonly string[], message: "پیام شما", empty: "اول پیامتان را بنویسید، بعد بفرستید.",
    reply: "کجا جوابتان را بدهم؟", ways: "ایمیل، شماره تلفن یا آیدی تلگرام", mean: ["منظورتان ", " بود؟"], send: "بفرست", sending: "در حال ارسال…", again: "دوباره بفرست", slow: "ممکن است چند ثانیه طول بکشد.",
    offline: "به نظر اینترنت شما قطع است. پیامتان همین‌جا می‌ماند؛ وصل که شدید بفرستید، یا ", stuck: "مطمئن نیستم پیامتان رسیده باشد. متنش همین‌جاست؛ دوباره بفرستید، یا ", mail: "از برنامه ایمیل خودتان بفرستید",
    sent: "پیامتان به دستم رسید.", thanks: (to: string) => <>ممنون که نوشتید. جوابتان را به <bdi>{to}</bdi> می‌فرستم.</>, nowhere: "ممنون که نوشتید. چون راه تماسی نگذاشتید، نمی‌توانم به این پیام جواب بدهم.", another: "نوشتن یک پیام دیگر", elsewhere: "راه‌های دیگر ارتباط با من",
  },
};
/** The inbox usually answers within five seconds. After this long, tell the visitor instead of leaving them waiting. */
const PATIENCE = 30_000;

export function WorldContact() {
  const { run } = useWorld(), lang = useLang(), say = SAY[lang];
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState("");
  const [checked, setChecked] = useState({ message: false, contact: false });
  const [phase, setPhase] = useState<Phase>("writing");
  const [slow, setSlow] = useState(false), [off, setOff] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null), reply = useRef<HTMLInputElement>(null), done = useRef<HTMLHeadingElement>(null);
  const check = checkContact(contact);
  const empty = checked.message && !message.trim();
  const problem = checked.contact && contact.trim() && !check.valid ? (lang === "fa" ? inPersian(check.error) : check.error) : undefined;

  useEffect(() => run((a) => a.write?.(message, lang)), [message, lang, run]);
  useEffect(() => { if (phase === "sent") done.current?.focus({ preventScroll: true }); }, [phase]);
  useEffect(() => {
    if (phase !== "sending") return;
    const id = setTimeout(() => setSlow(true), 2500);
    return () => { clearTimeout(id); setSlow(false); };
  }, [phase]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (phase === "sending") return;
    setChecked({ message: true, contact: true });
    if (!message.trim()) return box.current?.focus();
    if (contact.trim() && !check.valid) return reply.current?.focus();
    setPhase("sending");
    run((a) => a.pack?.(true));
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error("No answer from the inbox")), PATIENCE); });
      await Promise.race([sendMessage({ message: message.trim(), contact: contact.trim(), topic: topic || "Letter" }), late]);
      // The letter only leaves once the message has really arrived.
      run((a) => a.fly?.());
      setPhase("sent");
    } catch {
      run((a) => a.pack?.(false));
      setOff(!navigator.onLine);
      setPhase("stuck");
    } finally {
      clearTimeout(timer);
    }
  };
  const again = () => {
    run((a) => a.clear?.());
    setMessage("");
    setTopic("");
    setChecked({ message: false, contact: false });
    setPhase("writing");
  };

  return (
    <div className="contact">
      <div className="letter" data-solid dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
        {phase === "sent" ? (
          <div role="status">
            <h1 ref={done} tabIndex={-1} style={{ outline: "none" }}>{say.sent}</h1>
            <p className="intro">
              {contact.trim() ? say.thanks(check.value) : say.nowhere}
            </p>
            <p className="go"><button className="btn" onClick={again} type="button">{say.another}</button></p>
          </div>
        ) : (
          <>
            <LangSwitch />
            <h1>{say.title}</h1>
            <p className="intro">{say.intro}</p>
            <form noValidate onSubmit={send}>
              <fieldset>
                <legend>{say.about}</legend>
                <div className="topics">
                  {TOPICS.map((t, i) => <label key={t}><input checked={topic === t} className="sr-only" name="topic" onChange={() => setTopic(t)} type="radio" />{say.topics[i]}</label>)}
                </div>
              </fieldset>
              <label className="sr-only" htmlFor="letter-message">{say.message}</label>
              <textarea
                aria-describedby={empty ? "letter-empty" : undefined}
                aria-invalid={empty}
                dir={message ? "auto" : undefined}
                id="letter-message"
                maxLength={5000}
                onChange={(e) => { setMessage(e.target.value); if (phase === "stuck") setPhase("writing"); }}
                placeholder={say.message}
                readOnly={phase === "sending"}
                ref={box}
                required
                value={message}
              />
              {empty && <p className="err" id="letter-empty">{say.empty}</p>}
              <label className="sr-only" htmlFor="letter-reply">{say.reply}</label>
              <div className="go">
              <input
                aria-describedby={problem ? "letter-problem" : undefined}
                aria-invalid={Boolean(problem)}
                autoComplete="email"
                className="reply"
                dir={contact ? "ltr" : undefined}
                id="letter-reply"
                onBlur={() => setChecked((c) => ({ ...c, contact: Boolean(contact.trim()) }))}
                onChange={(e) => setContact(e.target.value)}
                placeholder={say.ways}
                readOnly={phase === "sending"}
                ref={reply}
                value={contact}
              />
                <button aria-disabled={phase === "sending"} className="btn" type="submit">{phase === "sending" ? say.sending : phase === "stuck" ? say.again : say.send}</button>
              </div>
              {problem && <p className="err" id="letter-problem">{problem}</p>}
              {!problem && check.suggestion && <p className="err">{say.mean[0]}<button onClick={() => setContact(check.suggestion ?? "")} type="button">{check.suggestion}</button>{say.mean[1]}</p>}
              <p aria-live="polite" className="slow">{slow ? say.slow : ""}</p>
              {phase === "stuck" && (
                <p className="err" role="alert">{off ? say.offline : say.stuck}<a href={mailLink({ message: message.trim(), contact: contact.trim(), topic })}>{say.mail}</a>.</p>
              )}
            </form>
          </>
        )}
        <Channels label={say.elsewhere} />
      </div>
    </div>
  );
}
