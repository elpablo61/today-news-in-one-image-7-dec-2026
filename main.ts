// THE DAY IN ONE PAGE — Monday 7 December 2026
// Pure-Node procedural newspaper front page. No network, no assets,
// no randomness: the same input always produces the same PNG bytes.
// Writes entry.png (1024x1024, PNG) to $MAKEFUN_OUTPUT_DIR or /output.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER = [248, 244, 232];
const INK = [20, 20, 20];
const RED = [179, 32, 44];
const GREY = [110, 105, 95];
const LIGHT = [232, 226, 210];
const BLUE = [32, 64, 110];

// ---- canvas ----
const px = new Uint8Array(W * H * 3);
function fill(c: number[]) {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2];
  }
}
function setPix(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) setPix(xx, yy, c);
}
function hline(x: number, y: number, w: number, t: number, c: number[]) {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, t: number, c: number[]) {
  rect(x, y, t, h, c);
}
function box(x: number, y: number, w: number, h: number, c: number[]) {
  hline(x, y, w, 2, c); hline(x, y + h - 2, w, 2, c);
  vline(x, y, h, 2, c); vline(x + w - 2, y, h, 2, c);
}
function circle(cx: number, cy: number, r: number, c: number[]) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) setPix(cx + x, cy + y, c);
}

// ---- 5x7 bitmap font ('1' = ink) ----
const F: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10001", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "10001", "11110", "10000"],
  q: ["00000", "00000", "01111", "10001", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11100", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "01110", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "<": ["00001", "00010", "00100", "01000", "00100", "00010", "00001"],
  ">": ["10000", "01000", "00100", "00010", "00100", "01000", "10000"],
  "\u2022": ["00000", "00000", "01100", "01100", "00000", "00000", "00000"],
};

function norm(s: string): string {
  return s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00A0/g, " ");
}
function charW(scale: number): number { return 6 * scale; }
function textW(s: string, scale: number): number {
  return norm(s).length * charW(scale) - scale;
}
function drawChar(ch: string, x: number, y: number, scale: number, c: number[]) {
  const g = F[ch] || F["?"];
  for (let r = 0; r < 7; r++)
    for (let col = 0; col < 5; col++)
      if (g[r][col] === "1")
        rect(x + col * scale, y + r * scale, scale, scale, c);
}
function drawText(s: string, x: number, y: number, scale: number, c: number[]) {
  const t = norm(s);
  for (let i = 0; i < t.length; i++)
    drawChar(t[i], x + i * charW(scale), y, scale, c);
}
function drawTextC(s: string, cx: number, y: number, scale: number, c: number[]) {
  drawText(s, Math.round(cx - textW(s, scale) / 2), y, scale, c);
}
function wrap(s: string, maxW: number, scale: number): string[] {
  const words = norm(s).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textW(t, scale) <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function para(s: string, x: number, y: number, maxW: number, scale: number, c: number[], lh?: number): number {
  const lines = wrap(s, maxW, scale);
  const step = lh || Math.round(9 * scale);
  lines.forEach((ln, i) => drawText(ln, x, y + i * step, scale, c));
  return y + lines.length * step;
}
function sourceLine(s: string, x: number, y: number, scale = 2) {
  drawText(s, x, y, scale, BLUE);
}

// ---- PNG encoding (deterministic) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ================= LAYOUT (all y budgets measured) =================
const M = 36;            // margin
const CW = W - 2 * M;    // 952 content width
fill(PAPER);
box(14, 14, W - 28, H - 28, INK);

// --- top kicker ---
drawTextC("MONDAY  -  ONE PAGE  -  THE WHOLE DAY", W / 2, 34, 2, RED);

// --- masthead ---
drawTextC("THE DAY IN ONE PAGE", W / 2, 62, 6, INK);
hline(M, 116, CW, 3, INK);

// --- the date, huge and unmissable ---
drawTextC("7 DECEMBER 2026", W / 2, 132, 9, RED);
hline(M, 206, CW, 3, INK);
drawTextC("WORLD NEWS  -  EVERY STORY SOURCED AND DATED  -  MONDAY 7 DECEMBER 2026", W / 2, 218, 2, GREY);

// ============ TOP BLOCK: lead (left) + two stories (right), ends 620 ============
const leadX = M, leadW = 560;
drawText("LEAD  -  MARKETS", leadX, 248, 2, RED);
drawText("INDIA LIFTS RATES", leadX, 274, 5, INK);
drawText("TO 6% IN SURPRISE", leadX, 314, 5, INK);
hline(leadX, 358, leadW, 2, INK);
para(
  "The Reserve Bank of India raised its repo rate by 50 basis points to 6% on Monday, acting to cool inflation.",
  leadX, 372, leadW, 3, INK);
sourceLine("Source: Jagran Josh, 7 Dec 2026", leadX, 494);
// mini bar chart: 5.5% -> 6.0%
drawText("REPO RATE", leadX, 516, 2, GREY);
rect(leadX, 576 - 40, 52, 40, LIGHT); box(leadX, 576 - 40, 52, 40, INK);
rect(leadX + 130, 576 - 44, 52, 44, RED);
drawText("5.5%", leadX + 6, 582, 2, INK);
drawText("6.0%", leadX + 136, 582, 2, RED);
drawText("BEFORE", leadX, 600, 2, GREY);
drawText("TODAY", leadX + 130, 600, 2, GREY);
drawText("+50 bps", leadX + 230, 544, 3, RED);

const rx = 620, rw = W - M - rx; // 368 wide
drawText("CONFLICT", rx, 248, 2, RED);
let ry2 = para("ISRAEL STRIKE KILLS HAMAS COMMANDER IN GAZA", rx, 272, rw, 3, INK);
ry2 = para("Israel said it targeted a top Hamas militant in a Gaza strike on Monday.", rx, ry2 + 9, rw, 2, INK);
sourceLine("Daily Jagran, 7 Dec 2026", rx, ry2 + 12);
hline(rx, 440, rw, 2, INK);
drawText("JUSTICE", rx, 452, 2, RED);
let ry4 = para("FORT HOOD GUNMAN EXECUTED", rx, 476, rw, 3, INK);
ry4 = para("The US Army executed Nidal Hasan, the first military execution in 65 years.", rx, ry4 + 9, rw, 2, INK);
sourceLine("Reuters, 7 Dec 2026", rx, ry4 + 12);

hline(M, 620, CW, 3, INK);

// ============ MIDDLE ROW: three cards, y 640..800 ============
const cardY = 640, cardH = 160, cardW = 304, gap = 20;
function card(x: number, kicker: string, head: string, body: string, src: string, motif: () => void) {
  box(x, cardY, cardW, cardH, INK);
  drawText(kicker, x + 12, cardY + 10, 2, RED);
  const hy = para(head, x + 12, cardY + 32, cardW - 24, 3, INK);
  para(body, x + 12, hy + 8, cardW - 24, 2, INK);
  drawText(src, x + 12, cardY + cardH - 16, 2, BLUE);
  motif();
}
card(M, "PAKISTAN", "8 HOSTAGES KILLED",
  "A car bomb hit a gold mine. 8 hostages dead.",
  "Sumi News, 7 Dec 2026", () => {
    rect(M + cardW - 34, cardY + 8, 22, 14, INK);
    circle(M + cardW - 23, cardY + 6, 5, RED);
  });
card(M + cardW + gap, "JAPAN", "TOKYO EYES 1.5% RATE",
  "Tokyo may lift its rate to 1.5% on 17-18 Dec.",
  "Jagran Josh - 7 Dec 2026", () => {
    circle(M + cardW + gap + cardW - 22, cardY + 18, 10, RED);
  });
card(M + 2 * (cardW + gap), "SPORT", "INDIA'S WOMEN WIN 5-0",
  "India U-19 women beat England by 7 wickets.",
  "Jagran Josh - 7 Dec 2026", () => {
    circle(M + 2 * (cardW + gap) + cardW - 22, cardY + 18, 9, RED);
    rect(M + 2 * (cardW + gap) + cardW - 40, cardY + 30, 36, 3, INK);
  });

// ============ BOTTOM: human moment + numbers, y 820..976 ============
hline(M, 820, CW, 3, INK);
drawText("THE HUMAN MOMENT", M, 834, 2, RED);
drawText("9:00 A.M., NEW DELHI", M, 858, 4, INK);
para(
  "Prime Minister Narendra Modi pays tribute to Dr B. R. Ambedkar on Mahaparinirvan Diwas, 70 years after his death.",
  M, 900, 600, 2, INK);
sourceLine("Source: Jagran Josh, 7 Dec 2026", M, 962);
const nx = 672, nw = W - M - nx;
box(nx, 834, nw, 142, INK);
drawText("NUMBERS OF THE DAY", nx + 12, 846, 2, RED);
const nums: [string, string][] = [
  ["6%", "RBI repo rate"],
  ["1.5%", "Japan rate target"],
  ["$699.4B", "India reserves"],
  ["5-0", "India U-19 sweep"],
  ["120", "Sri Lanka arrests"],
  ["8", "Hostages killed"],
];
nums.forEach(([n, l], i) => {
  const yy = 868 + i * 17;
  drawText(n, nx + 12, yy, 2, RED);
  drawText(l, nx + 108, yy, 2, INK);
});

// --- footer ---
hline(M, 984, CW, 2, INK);
drawTextC("MONDAY 7 DECEMBER 2026  -  SOURCES: JAGRAN JOSH, SUMI NEWS, THE TRUE STORY", W / 2, 994, 2, GREY);

// ---- write ----
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const buf = encodePNG();
writeFileSync(join(outDir, "entry.png"), buf);
console.log(`wrote ${join(outDir, "entry.png")} ${buf.length} bytes ${W}x${H}`);
