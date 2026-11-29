import sharp from "sharp";
import { mkdirSync } from "node:fs";

const src = process.argv[2];
const outDir = "public/images/traveler";
mkdirSync(outDir, { recursive: true });

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const px = Buffer.from(data);

for (let i = 0; i < W * H; i += 1) {
  const o = i * 4;
  const r = px[o], g = px[o + 1], b = px[o + 2];
  const dom = g - Math.max(r, b);
  let a = 255;
  if (dom > 70) a = 0;
  else if (dom > 22) a = Math.round(255 * (1 - (dom - 22) / 48));
  if (dom > 0) px[o + 1] = Math.max(r, b);
  px[o + 3] = Math.min(px[o + 3], a);
}

const names = ["idle", "walk-a", "walk-b", "read", "explore", "think", "celebrate", "wave"];
const label = new Int32Array(W * H).fill(-1);
const comps = [];
const stack = [];
for (let start = 0; start < W * H; start += 1) {
  if (label[start] !== -1 || px[start * 4 + 3] <= 40) continue;
  const id = comps.length;
  const c = { id, x0: W, y0: H, x1: 0, y1: 0, n: 0, pixels: [] };
  label[start] = id;
  stack.push(start);
  while (stack.length) {
    const p = stack.pop();
    const x = p % W, y = (p - x) / W;
    c.n += 1;
    c.pixels.push(p);
    if (x < c.x0) c.x0 = x;
    if (x > c.x1) c.x1 = x;
    if (y < c.y0) c.y0 = y;
    if (y > c.y1) c.y1 = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q < 0 || q >= W * H) continue;
      if (Math.abs((q % W) - x) > 1) continue;
      if (label[q] === -1 && px[q * 4 + 3] > 40) {
        label[q] = id;
        stack.push(q);
      }
    }
  }
  comps.push(c);
}
const figures = comps
  .filter((c) => c.n > 4000)
  .sort((a, b) => (Math.abs(a.y0 - b.y0) > 150 ? a.y0 - b.y0 : a.x0 - b.x0));
if (figures.length !== 8) throw new Error(`expected 8 figures, found ${figures.length}`);
const keep = new Uint8Array(W * H);
const boxes = figures.map((f, index) => {
  const box = { name: names[index], x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1 };
  for (const p of f.pixels) keep[p] = 1;
  for (const c of comps) {
    if (c === f || c.n > 4000 || c.n < 3) continue;
    const near = c.x1 >= f.x0 - 40 && c.x0 <= f.x1 + 40 && c.y1 >= f.y0 - 40 && c.y0 <= f.y1 + 10;
    if (!near) continue;
    for (const p of c.pixels) keep[p] = 1;
    box.x0 = Math.min(box.x0, c.x0);
    box.x1 = Math.max(box.x1, c.x1);
    box.y0 = Math.min(box.y0, c.y0);
  }
  let sum = 0, n = 0;
  const legTop = f.y1 - Math.round((f.y1 - f.y0) * 0.22);
  for (const p of f.pixels) {
    const y = Math.floor(p / W);
    if (y >= legTop && px[p * 4 + 3] > 160) { sum += p % W; n += 1; }
  }
  box.cx = Math.round(sum / n);
  return box;
});
for (let i = 0; i < W * H; i += 1) if (!keep[i]) px[i * 4 + 3] = 0;

const halfW = Math.max(...boxes.map((b) => Math.max(b.cx - b.x0, b.x1 - b.cx))) + 4;
const outH = Math.max(...boxes.map((b) => b.y1 - b.y0)) + 6;
const outW = halfW * 2;
const keyed = sharp(px, { raw: { width: W, height: H, channels: 4 } });
const keyedBuf = await keyed.png().toBuffer();

for (const b of boxes) {
  const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
  const piece = await sharp(keyedBuf).extract({ left: b.x0, top: b.y0, width: w, height: h }).png().toBuffer();
  const left = halfW - (b.cx - b.x0);
  const top = outH - h - 2;
  await sharp({ create: { width: outW, height: outH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: piece, left, top }])
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toFile(`${outDir}/${b.name}.webp`);
}
console.log(JSON.stringify({ canvas: [outW, outH], boxes }));
