/** The walk on the home page, measured in screens of scroll. Shared by the 3D scene and the words over it. */
export const ALL = 1.15, STOP = [2.3, 3.4, 4.5] as const, END = 5.65;
/** When each block of words is on screen: starts to appear, fully there, starts to leave, gone. */
export const WORDS = { hero: [-1, -0.5, 0.14, 0.42], all: [0.4, 0.98, 1.4, 1.78], end: [END - 0.5, END - 0.15, 20, 21] } as const;
export const around = (stop: number) => [stop - 0.5, stop - 0.24, stop + 0.24, stop + 0.5] as const;

/** Every project, in the order they hang on the wall: three rows of four. */
export const WALL = ["iaps", "kudos", "tamdid", "investment-advisor", "atlas", "remeet", "novinhost", "azman", "hamgam", "azman-erp", "kaaryar", "nanvanamak"] as const;
/**
 * The wall is slightly curved, so each tile faces you. Before you reach it every tile hangs at its own wrong angle, and
 * scrolling turns them all to the right one. This is where tile `i` hangs, and how it is turned before that.
 */
export function hang(i: number) {
  const row = i >> 2, c = (i % 4) - 1.5, wild = (n: number) => (((Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1 - 0.5;
  return { "--c": c, "--rx": `${(wild(1) * 110).toFixed(0)}deg`, "--ry": `${(wild(2) * 170).toFixed(0)}deg`, "--rz": `${(wild(3) * 70).toFixed(0)}deg`, "--dx": `${(c * 13 + wild(4) * 14).toFixed(1)}vw`, "--dy": `${((row - 1) * 16 + wild(5) * 26).toFixed(1)}svh`, "--dz": `${(wild(6) * 900 - 200).toFixed(0)}px` } as React.CSSProperties;
}
