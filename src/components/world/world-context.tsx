"use client";

import { createContext, useContext } from "react";
import type { WorldApi } from "./api";

export type World = {
  /** Calls the engine once it exists; quietly does nothing without WebGL. */
  run: (fn: (api: WorldApi) => void) => void;
};

export const WorldContext = createContext<World | null>(null);
export function useWorld() {
  const w = useContext(WorldContext);
  if (!w) throw new Error("useWorld must be used inside WorldShell");
  return w;
}
