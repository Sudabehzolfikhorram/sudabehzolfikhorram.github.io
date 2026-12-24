/** What the pages can ask of the scene behind them. Without WebGL nothing answers, and the pages still work. */
export type WorldApi = {
  /** Home and about: how far along the walk we are. */
  setScroll?(t: number): void;
  /** Home: the project somebody points at, or "". */
  look?(slug: string): void;
  /** Whether Nabat is thinking or answering, so the scene can make room. */
  setTalk(talk: "off" | "thinking" | "speaking"): void;
  /** Contact: the letter shows what is being written. When it is sent it folds, is sealed, and flies to the moon. */
  write?(text: string, lang: "en" | "fa"): void;
  /** The message is being sent: fold the letter and seal it. `false`: it did not arrive, so open it again. */
  pack?(on: boolean): void;
  fly?(): void;
  clear?(): void;
  /** About: the small person turns round and waves, and Nabat comes over to say hello. `onSpot` tells where they stand. */
  greet?(): void;
  onSpot?(fn: (x: number, y: number, high: number) => void): void;
  /** About: where the music part is. `far` is how many windows it is away (0: you are in it), `box` where they sit, `text` where the words end. */
  music?(far: number, box: { x: number; y: number; w: number; h: number }, text: number): void;
  /** The speed of the song that is playing, in beats a minute, or 0. */
  play?(bpm: number): void;
  /** How loud the song is right now, 0 to 1. Below 0: nobody knows, so the beat is made from its speed. */
  hear?(level: number): void;
  /** Somebody likes the music. */
  cheer?(): void;
  dispose(): void;
};
/** Asks Nabat to come and say something at a place that may still be moving. */
export const VISIT = "nabat:visit";
export type Visit = { say: string; seconds: number; at(): { x: number; y: number } | null };
export type SceneOptions = { reduced: boolean; onReady(): void };
