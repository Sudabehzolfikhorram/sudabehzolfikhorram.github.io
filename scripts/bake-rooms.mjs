/**
 * Works out the light around the star and the letter once, here, instead of in every visitor's browser, where it froze the page
 * for a second or two. The result is the texture three.js would have made (PMREM), packed into a small lossless picture: the
 * upper half is colour, the lower half is how bright it is. src/components/world/gold.ts unpacks it.
 * Run: node scripts/bake-rooms.mjs   (needs Google Chrome; set CHROME to its path if it is not found)
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Google Chrome was not found. Set CHROME to its path.");

const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script><script type="module">
import * as THREE from "three";
import { RoomEnvironment } from "/node_modules/three/examples/jsm/environments/RoomEnvironment.js";
const renderer = new THREE.WebGLRenderer(), gen = new THREE.PMREMGenerator(renderer);
// The letter's room: night blue, one warm window, a cold one behind.
const gold = new THREE.Scene(), add = (g, color, power, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); gold.add(m); };
add(new THREE.SphereGeometry(10, 24, 16), "#5a5f86", 1.15);
add(new THREE.PlaneGeometry(7, 5), "#fff1d2", 7, -5, 5, 4);
add(new THREE.PlaneGeometry(2.2, 9), "#ffe3a8", 5, 7, -1, 3);
add(new THREE.PlaneGeometry(9, 2), "#8fb8ff", 3, 2, -6, -3);
add(new THREE.PlaneGeometry(9, 5), "#fff4dc", 2.3, 2, 5, 7);
add(new THREE.PlaneGeometry(6, 5), "#c9dcff", 1.1, -4, -4, 7);
for (const [name, room, blur] of [["room-star", new RoomEnvironment(), 0.04], ["room-gold", gold, 0.03]]) {
  const rt = gen.fromScene(room, blur, 0.1, 100, { size: 64 }), w = rt.width, h = rt.height, half = new Uint16Array(w * h * 4), out = new Uint8Array(w * h * 6);
  renderer.readRenderTargetPixels(rt, 0, 0, w, h, half);
  for (let i = 0; i < w * h; i++) {
    const c = [0, 1, 2].map((k) => Math.max(0, THREE.DataUtils.fromHalfFloat(half[i * 4 + k]))), top = Math.max(...c, 0.001), e = Math.ceil(((Math.log2(top) + 10) / 18) * 255), m = 2 ** ((e / 255) * 18 - 10);
    for (let k = 0; k < 3; k++) { out[i * 3 + k] = Math.round((c[k] / m) * 255); out[(w * h + i) * 3 + k] = e; }
  }
  await fetch("/save?" + new URLSearchParams({ name, w, h: h * 2 }), { method: "POST", body: out });
}
fetch("/done");
</script>`;
const dir = mkdtempSync(join(tmpdir(), "rooms-"));
let child;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/") return res.setHeader("content-type", "text/html").end(page);
  if (url.pathname === "/save") {
    const parts = [];
    for await (const p of req) parts.push(p);
    const name = url.searchParams.get("name"), i = await sharp(Buffer.concat(parts), { raw: { width: +url.searchParams.get("w"), height: +url.searchParams.get("h"), channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(`public/world/${name}.webp`);
    console.log(name, i.width, i.height, i.size);
    return res.end();
  }
  if (url.pathname === "/done") { res.end(); child.kill(); server.close(); return setTimeout(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome may still hold it for a moment. */ } process.exit(); }, 400); }
  if (!/^\/node_modules\/three\/[\w./-]+\.js$/.test(url.pathname) || url.pathname.includes("..")) return res.writeHead(404).end();
  res.setHeader("content-type", "text/javascript").end(readFileSync(`.${url.pathname}`));
}).listen(0, "127.0.0.1", () => {
  child = spawn(chrome, ["--headless=new", "--no-first-run", "--ignore-gpu-blocklist", `--user-data-dir=${dir}`, `http://127.0.0.1:${server.address().port}/`], { stdio: "ignore" });
  setTimeout(() => { console.error("Nothing came back from the browser."); child.kill(); process.exit(1); }, 40000).unref();
});
