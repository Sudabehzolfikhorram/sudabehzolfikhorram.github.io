/** 256 × 256 random numbers that tile. Everything painted by a shader takes its grain from here. */
export const GRAIN = 256;
export function grain(channels = 4) {
  let s = 91;
  return Uint8Array.from({ length: GRAIN * GRAIN * channels }, () => { s = (s * 16807) % 2147483647; return (s >> 8) & 255; });
}
