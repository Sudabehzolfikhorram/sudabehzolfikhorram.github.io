import * as THREE from "three";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/**
 * The light of a room, for things to reflect. It was worked out beforehand by scripts/bake-rooms.mjs, because doing it here
 * froze the page. The upper half of the picture is colour, the lower half is how bright it is.
 */
export async function room(name: "star" | "gold") {
  const file = await fetch(`${BASE}/world/room-${name}.webp`), pic = await createImageBitmap(await file.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const w = pic.width, h = pic.height / 2, pen = Object.assign(document.createElement("canvas"), { width: w, height: h * 2 }).getContext("2d", { willReadFrequently: true })!;
  pen.drawImage(pic, 0, 0);
  pic.close();
  const { data } = pen.getImageData(0, 0, w, h * 2), half = new Uint16Array(w * h * 4), one = THREE.DataUtils.toHalfFloat(1);
  const power = Array.from({ length: 256 }, (_, e) => 2 ** ((e / 255) * 18 - 10) / 255);
  for (let i = 0; i < w * h; i++) {
    const m = power[data[(w * h + i) * 4]];
    for (let k = 0; k < 3; k++) half[i * 4 + k] = THREE.DataUtils.toHalfFloat(data[i * 4 + k] * m);
    half[i * 4 + 3] = one;
  }
  const map = new THREE.DataTexture(half, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  map.mapping = THREE.CubeUVReflectionMapping as THREE.AnyMapping;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}
export const goldMetal = (env: THREE.Texture, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: "#e8bd6b", metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 0.62, ...more });
