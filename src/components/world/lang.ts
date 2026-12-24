"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "fa";
const CHANGED = "talk-in-changed";
/** Every visit starts in English. */
let now: Lang = "en";
const read = () => now;
const watch = (fn: () => void) => { addEventListener(CHANGED, fn); return () => removeEventListener(CHANGED, fn); };
export function speak(lang: Lang) { now = lang; dispatchEvent(new Event(CHANGED)); }
/** The language the visitor writes and talks in: the letter and Nabat, never the rest of the site. */
export const useLang = () => useSyncExternalStore(watch, read, () => "en" as Lang);
