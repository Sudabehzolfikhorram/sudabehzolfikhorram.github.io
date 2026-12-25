"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { steady } from "./steady";
import { useWorld } from "./world-context";

const FILES = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/music`;
/** `bpm` sets the pace of the picture, and `long` is how many seconds a song lasts. `own` is a file of our own. Next to every cover is how loud the song is, twelve times a second. */
type Song = { title: string; by: string; bpm: number; long: number; cover: string; spotify?: string; own?: string };
const SONGS: Song[] = [
  { title: "Nightcall", by: "Kavinsky", bpm: 91, long: 258, cover: "nightcall", spotify: "0U0ldCRmgCqhVvD6ksG63j" },
  { title: "Maybe on the Moon", by: "AaRON", bpm: 84, long: 281, cover: "moon", spotify: "4rWq67RefryDbrR6bb4cC3" },
  { title: "Easy On Me", by: "Adele", bpm: 71, long: 225, cover: "easy", spotify: "0gplL1WMoJ6iYaPgMCL0gX" },
  { title: "Khaterate To", by: "Sirvan Khosravi", bpm: 100, long: 269, cover: "khaterate", spotify: "47v6th4nl0smSYg0HIQhI6" },
  { title: "Inja Jaye Moondan Nist", by: "Sirvan Khosravi", bpm: 96, long: 275, cover: "inja", spotify: "4Gdy2l4zuJWEfw0EvIfvoJ" },
  { title: "Remembrance (live)", by: "Bagjan Oktyabr", bpm: 62, long: 298, cover: "remembrance", own: "remembrance" },
  { title: "ripple", by: "Anoice", bpm: 58, long: 461, cover: "ripple", spotify: "3y6GGIZ2KDWLdaCiJV9jty" },
];
/** 258 becomes 4:18. */
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const GROUP = "https://t.me/momentmusicss", LIKED = "liked-music";

type Spotify = { play(): void; togglePlay(): void; seek(seconds: number): void; destroy(): void; addListener(name: string, fn: (e: { data: { isPaused?: boolean; isBuffering?: boolean; position?: number; duration?: number } }) => void): void };
type SpotifyApi = { createController(el: HTMLElement, opt: { uri: string; width: string; height: number; theme: string }, done: (c: Spotify) => void): void };
declare global { interface Window { onSpotifyIframeApiReady?: (api: SpotifyApi) => void } }

let api: Promise<SpotifyApi> | null = null;
/** Spotify's own player code. Nothing is asked of Spotify until somebody presses play. */
const spotify = () => (api ??= new Promise<SpotifyApi>((done, fail) => {
  window.onSpotifyIframeApiReady = done;
  const s = document.createElement("script");
  s.src = "https://open.spotify.com/embed/iframe-api/v1"; s.async = true;
  s.onerror = () => { api = null; s.remove(); fail(new Error("Spotify could not be reached")); };
  document.body.append(s);
}));

/** About: what Sudabeh listens to. You pick a song, the real player opens under it, and the night moves to the music. */
export function Music() {
  const { run } = useWorld(), root = useRef<HTMLElement>(null), seat = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1), [playing, setPlaying] = useState(false), [liked, setLiked] = useState(false), toggleRef = useRef<() => void>(() => {});

  useEffect(() => { try { if (localStorage.getItem(LIKED)) queueMicrotask(() => setLiked(true)); } catch {} }, []);
  useEffect(() => { run((a) => a.play?.(playing && open >= 0 ? SONGS[open].bpm : 0)); }, [open, playing, run]);
  useEffect(() => {
    const el = root.current, sofa = seat.current, text = words.current;
    if (!el || !sofa || !text) return;
    let top = 0, high = 1, end = 0, page = 1;
    const read = () => {
      const d = scrollY + page / 2 - top - high / 2, spare = Math.max(0, (high - page) / 2);
      const far = (Math.sign(d) * Math.max(0, Math.abs(d) - spare)) / page, s = Math.abs(far) < 1.2 ? sofa.getBoundingClientRect() : null;
      run((a) => a.music?.(far, s ? { x: s.left, y: s.top, w: s.width, h: s.height } : { x: 0, y: 0, w: 0, h: 0 }, end));
    };
    const measure = () => {
      const r = el.getBoundingClientRect(), s = sofa.getBoundingClientRect(), t = text.getBoundingClientRect();
      top = r.top + scrollY; high = r.height; page = steady();
      // Next to each other, the rings stay on their side. Under each other there is nothing to keep clear of.
      end = t.right < s.left + s.width * 0.5 ? t.right : -999;
      read();
    };
    const see = new ResizeObserver(measure);
    see.observe(el); see.observe(document.body);
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", measure);
    return () => { see.disconnect(); removeEventListener("scroll", read); removeEventListener("resize", measure); };
  }, [run]);

  const pick = (i: number) => {
    if (i === open) return toggleRef.current();
    setPlaying(false); toggleRef.current = () => {}; setOpen(i);
  };
  const like = () => {
    setLiked(true);
    run((a) => a.cheer?.());
    try { localStorage.setItem(LIKED, "1"); } catch {}
  };
  return (
    <section aria-labelledby="music-title" className="music" data-playing={playing} ref={root}>
      <div className="music-words" ref={words}>
        <h2 id="music-title">What’s in my headphones</h2>
        <p className="music-lead">Music is always on when I design. Pick a song and listen with me.</p>
        <ol>
          {SONGS.map((s, i) => (
            <li data-on={i === open} key={s.title}>
              <button aria-expanded={i === open} aria-label={`${i === open && playing ? "Pause" : "Play"} ${s.title} by ${s.by}`} onClick={() => pick(i)} type="button">
                <span aria-hidden className="note">
                  <Image alt="" height={160} src={`${FILES}/${s.cover}.webp`} width={160} />
                  {i === open && playing
                    ? <i><b /><b /><b /><b /></i>
                    : <svg viewBox="0 0 24 24"><path d="M8.2 5.600c0-1 1.1-1.600 2-1.100l9 6.300c.8.5.8 1.800 0 2.300l-9 6.400c-.9.5-2-.1-2-1.100z" /></svg>}
                </span>
                <span className="song"><strong>{s.title}</strong><small>{s.by}</small></span>
                <time>{clock(s.long)}</time>
              </button>
              {i === open && <Player key={s.title} onPlay={setPlaying} song={s} toggleRef={toggleRef} />}
            </li>
          ))}
        </ol>
        <div aria-live="polite" className="music-like">
          {liked
            ? <><p>Then we’ll get along. All my favourite songs are in this Telegram group.</p><a className="btn small" href={GROUP} rel="noreferrer" target="_blank">Open my music group</a></>
            : <button className="like" onClick={like} type="button"><Heart />I like your taste</button>}
        </div>
      </div>
      <div aria-label="Sudabeh on a bean bag with headphones on, holding a cup of coffee, with rings of painted sound around them" className="music-seat" ref={seat} role="img" />
    </section>
  );
}

/** A heart cast in the same gold as the rest of the night. */
function Heart() {
  return (
    <svg aria-hidden viewBox="0 0 48 44">
      <defs>
        <radialGradient cx=".34" cy=".26" id="heart-gold" r=".95"><stop stopColor="#fffbe6" /><stop offset=".2" stopColor="#ffe695" /><stop offset=".52" stopColor="#efb838" /><stop offset=".8" stopColor="#b5751a" /><stop offset="1" stopColor="#7c4a10" /></radialGradient>
        <linearGradient id="heart-edge" x2="0" y2="1"><stop stopColor="#fff6cf" /><stop offset="1" stopColor="#8a5715" /></linearGradient>
      </defs>
      <path d="M24 41C12 32.500 3 24.500 3 14.500 3 7.800 8 3 14 3c4.200 0 7.900 2.300 10 6 2.100-3.700 5.800-6 10-6 6 0 11 4.800 11 11.500C45 24.500 36 32.500 24 41z" fill="url(#heart-gold)" stroke="url(#heart-edge)" strokeWidth="1.4" />
      <path d="M8 13.500c.4-3.600 2.800-5.800 6-6.200" fill="none" stroke="#fffdf2" strokeLinecap="round" strokeWidth="2.600" />
      <path d="M40.500 17c-1.200 6.500-7 11.800-14 17.500" fill="none" stroke="#ffe08a" strokeLinecap="round" strokeOpacity=".55" strokeWidth="1.800" />
    </svg>
  );
}

type Playing = { song: Song; onPlay(on: boolean): void; toggleRef: React.RefObject<() => void> };
/** What the player draws: how far the song is, in seconds, and since when that is known. */
type Now = { at: number; since: number; long: number; on: boolean };
const BARS = 72;
/** Spotify does not say which half minute a preview is, so its wave is drawn: quiet at both ends, and different for every song. */
const drawn = (name: string) => {
  let seed = [...name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 2147483647, 7);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, a = rnd() * 6, b = rnd() * 6;
  return Array.from({ length: BARS }, (_, i) => { const u = i / (BARS - 1); return Math.min(1, (0.3 + 0.26 * Math.sin(u * 9 + a) + 0.16 * Math.sin(u * 23 + b) + 0.42 * rnd()) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.06)) ** 0.5)); });
};

/** One player for every song: its wave, which you can press to go to another place, and the time. */
function Player({ song, onPlay, toggleRef }: Playing) {
  const { run } = useWorld(), slot = useRef<HTMLDivElement>(null), wave = useRef<HTMLCanvasElement>(null), range = useRef<HTMLInputElement>(null), time = useRef<HTMLTimeElement>(null);
  const now = useRef<Now>({ at: 0, since: 0, long: song.long, on: false }), seek = useRef<(s: number) => void>(() => {}), [state, setState] = useState<"coming" | "ready" | "failed">("coming"), [part, setPart] = useState(false), short = useRef(false);

  // The sound.
  useEffect(() => {
    let live = true, stop = () => {};
    const set = (on: boolean, at: number, long: number) => { if (!live) return; now.current = { at, since: performance.now(), long: long || song.long, on }; onPlay(on); if (on) setState("ready"); };
    if (song.own) {
      const audio = new Audio(`${FILES}/${song.own}.m4a`), tell = () => set(!audio.paused && !audio.ended && audio.readyState > 2, audio.currentTime, audio.duration || song.long);
      const names = ["playing", "pause", "ended", "seeked", "waiting"], fail = () => { if (live) { setState("failed"); onPlay(false); } };
      names.forEach((n) => audio.addEventListener(n, tell));
      audio.addEventListener("error", fail);
      const play = () => audio.play().catch((e: Error) => { if (e.name === "NotAllowedError" && live) setState("ready"); });
      play();
      toggleRef.current = () => { if (audio.paused) play(); else audio.pause(); };
      seek.current = (s) => { audio.currentTime = s; };
      stop = () => { names.forEach((n) => audio.removeEventListener(n, tell)); audio.removeEventListener("error", fail); audio.pause(); audio.removeAttribute("src"); audio.load(); };
    } else {
      const place = document.createElement("div");
      slot.current?.append(place);
      let player: Spotify | null = null, was = 0;
      // If nothing has come after a while, there is a way to the song itself.
      const late = setTimeout(() => { if (live && !player) setState("failed"); }, 9000);
      spotify().then((a) => {
        if (!live) return;
        a.createController(place, { uri: `spotify:track:${song.spotify}`, width: "300", height: 80, theme: "dark" }, (c) => {
          clearTimeout(late);
          if (!live) return c.destroy();
          player = c;
          toggleRef.current = () => c.togglePlay();
          seek.current = (s) => c.seek(s);
          c.addListener("ready", () => { setState("ready"); c.play(); });
          c.addListener("playback_update", (e) => {
            // It says it is playing a little before there is sound, so the picture waits until the song really moves.
            const at = e.data.position ?? 0, long = (e.data.duration ?? 0) / 1000;
            if (!live) return;
            if (long) { short.current = long < song.long * 0.6; setPart(short.current); }
            if (e.data.isPaused) set(false, at / 1000, long); else if (at !== was) set(true, at / 1000, long);
            was = at;
          });
        });
      }).catch(() => { if (live) setState("failed"); });
      stop = () => { clearTimeout(late); player?.destroy(); };
    }
    return () => { live = false; stop(); onPlay(false); toggleRef.current = () => {}; };
  }, [song, onPlay, toggleRef]);

  // The wave.
  useEffect(() => {
    const cv = wave.current, pen = cv?.getContext("2d");
    if (!cv || !pen) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const guess = drawn(song.title);
    let raf = 0, live = true, real = guess, loud: number[] = [], said = -1;
    const bars = Array<number>(BARS).fill(0);
    fetch(`${FILES}/${song.cover}.txt`).then((r) => (r.ok ? r.text() : Promise.reject(new Error("No wave")))).then((t) => {
      if (!live) return;
      loud = [...t.trim()].map((c) => parseInt(c, 36) / 35);
      const each = loud.length / BARS;
      real = Array.from({ length: BARS }, (_, i) => { const p = loud.slice(Math.floor(i * each), Math.floor((i + 1) * each)); return 0.12 + 0.88 * (p.reduce((s, v) => s + v, 0) / p.length + Math.max(...p)) / 2; });
    }).catch(() => {});
    let w = 0, h = 0;
    const size = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; pen.setTransform(d, 0, 0, d, 0, 0); });
    size.observe(cv);
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const n = now.current, at = Math.min(n.long, n.at + (n.on ? (ms - n.since) / 1000 : 0)), done = Math.max(0, at) / n.long, sec = Math.floor(Math.max(0, at));
      if (sec !== said) { said = sec; if (time.current) time.current.textContent = clock(sec); if (range.current && document.activeElement !== range.current) range.current.value = String(sec); range.current?.setAttribute("aria-valuetext", `${clock(sec)} of ${clock(n.long)}`); }
      if (loud.length && !short.current) run((a) => a.hear?.(n.on ? loud[Math.min(loud.length - 1, Math.floor(at * 12))] : -1));
      pen.clearRect(0, 0, w, h);
      const step = w / BARS, wide = Math.max(2, step * 0.52);
      const gold = pen.createLinearGradient(0, 0, 0, h);
      gold.addColorStop(0, "#fff3c4"); gold.addColorStop(0.5, "#ffd97a"); gold.addColorStop(1, "#d9971f");
      pen.lineCap = "round"; pen.lineWidth = wide;
      const shape = short.current ? guess : real;
      for (let i = 0; i < BARS; i++) {
        bars[i] += (shape[i] - bars[i]) * 0.12;
        const u = (i + 0.5) / BARS, near = Math.exp(-(((u - done) * 16) ** 2)), beat = n.on && !calm ? 0.12 * Math.sin(ms * 0.006 + i * 0.9) + 0.22 * near * Math.sin(ms * 0.013 + i) : 0;
        const high = Math.max(0.06, Math.min(1, bars[i] * (1 + beat))) * (h - wide - 2), x = (i + 0.5) * step, lean = wide * 0.22;
        // Short strokes that lean a little, like the paint in the sky.
        pen.strokeStyle = u <= done ? gold : "#a9c1ee73";
        pen.beginPath(); pen.moveTo(x - lean, h / 2 + high / 2); pen.lineTo(x + lean, h / 2 - high / 2); pen.stroke();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(raf); size.disconnect(); run((a) => a.hear?.(-1)); };
  }, [song, run]);

  return (
    <div className="player" data-state={state}>
      <div className="player-wave">
        <canvas aria-hidden ref={wave} />
        <input aria-label={`Where in ${song.title}`} defaultValue={0} max={song.long} min={0} onChange={(e) => { const s = (Number(e.target.value) / song.long) * now.current.long; now.current = { ...now.current, at: s, since: performance.now() }; seek.current(s); }} ref={range} step={1} type="range" />
      </div>
      <p>
        {state === "failed" ? <span>This one didn’t open here.</span> : state === "coming" ? <span>One moment…</span> : <time ref={time}>0:00</time>}
        {part && <span>30 second preview</span>}
        {song.spotify && <a href={`https://open.spotify.com/track/${song.spotify}`} rel="noreferrer" target="_blank">Full song on Spotify</a>}
      </p>
      <div aria-hidden className="player-source" inert ref={slot} />
    </div>
  );
}
