import type { SceneOptions, WorldApi } from "./api";
import { studio } from "./studio";

/** The same living night behind a page that is made for reading: dimmer, nothing to look at but the sky. */
export async function createQuietSky(canvas: HTMLCanvasElement, opt: SceneOptions): Promise<WorldApi> {
  const st = studio(canvas, opt);
  st.land.uniforms.uHush.value = 0.62;
  await Promise.all([st.land.ready, st.warm()]);
  st.start((_w, _h, wide) => st.land.heart.set(wide * 0.42, 0.2, 1.25), () => {});
  return { setTalk() {}, dispose: st.dispose };
}
