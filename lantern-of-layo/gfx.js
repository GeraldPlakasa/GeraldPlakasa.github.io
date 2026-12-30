// Satu piksel gambar = SC x SC piksel layar (bilangan bulat). Menu dan teks selalu di grid itu.
// Dunia boleh bergeser per piksel LAYAR (SUB = true) supaya kamera dan tokoh tidak bergetar.
'use strict';
const cv = document.getElementById('cv'), ctx = cv.getContext('2d', { alpha: false });
let VW = 320, VH = 180, SC = 4, DPR = 1, SEA = 0; // SEA: 0 hujan, 1 kemarau
const IMG = {}, G = { mode: 'boot', t: 0, speed: 1, parts: [], tw: [], shake: 0, sx: 0, sy: 0, flash: 0, flashC: 'wh', touch: false };
let S = null;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)];
let SUB = false; const Q = v => SUB ? Math.round(v * SC) / SC : Math.round(v), snap = v => Math.round(v * SC) / SC;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, R = Math.round;
const ease = { lin: t => t, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 };
function resize() {
  DPR = window.devicePixelRatio || 1; const w = Math.max(1, innerWidth * DPR), h = Math.max(1, innerHeight * DPR), l = w > h;
  SC = Math.max(1, Math.floor(Math.min(w / (l ? 300 : 178), h / (l ? 176 : 300)))); VW = Math.ceil(w / SC); VH = Math.ceil(h / SC);
  cv.width = VW * SC; cv.height = VH * SC; cv.style.width = VW * SC / DPR + 'px'; cv.style.height = VH * SC / DPR + 'px'; ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false;
}
const wide = () => VW > VH * 1.1;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImg = (k, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(Error('Could not load ' + src)); i.src = src; });
let NT = 0; // palet dunia: 0 biasa, 1 gelap (malam, gua), 2 kabut. Menu selalu palet biasa
const PSUF = [null, ['n', 'nd'], ['k', 'kd']];
const im = (k, se = SEA) => (NT && IMG[k + '_' + PSUF[NT][se]]) || IMG[k + '_' + 'rd'[se]];
const C = (n, se = SEA) => PAL[NT ? NT * 2 + se : se][n] || n;
const box = (x, y, w, h, c) => { ctx.fillStyle = C(c); ctx.fillRect(Q(x), Q(y), R(w), R(h)); };
function spr(n, x, y, o = {}) {
  const f = SPR[n]; if (!f) return; x = Q(x); y = Q(y); const c = o.c || ctx, se = o.se ?? SEA, src = o.tint ? tinted(n, o.tint, se) : im('atlas', se), sx = o.tint ? 0 : f[0], sy = o.tint ? 0 : f[1];
  let h = f[3]; if (o.cut) h = Math.max(1, h - o.cut);
  if (o.a !== undefined) c.globalAlpha = o.a;
  if (o.flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(src, sx, sy, f[2], h, -f[4], y - f[5], f[2], h); c.restore(); }
  else if (o.sq) { const k = R(f[3] * o.sq), t = f[3] - k; c.drawImage(src, sx, sy, f[2], t, x - f[4], y - f[5] + 1, f[2], t); c.drawImage(src, sx, sy + t, f[2], k, x - f[4], y - f[5] + t, f[2], k); }
  else c.drawImage(src, sx, sy, f[2], h, x - f[4], y - f[5], f[2], h);
  if (o.a !== undefined) c.globalAlpha = 1;
}
const TINT = new Map();
function tinted(n, col, se) { const k = n + col + se + NT; let w = TINT.get(k); if (w) return w; const f = SPR[n]; w = mk(f[2], f[3]); const c = w.getContext('2d'); c.drawImage(im('atlas', se), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.globalCompositeOperation = 'source-in'; c.fillStyle = C(col); c.fillRect(0, 0, f[2], f[3]); if (TINT.size > 90) TINT.clear(); TINT.set(k, w); return w; }
const icon = (n, x, y, o) => { const f = SPR['i_' + n]; if (f) spr('i_' + n, x + f[4], y + f[5], o); }; // pojok kiri atas
// ---- huruf ----
const FC = {}; function fontCol(c) { c = C(c); if (FC[c]) return FC[c]; const i = IMG.font, w = mk(i.width, i.height), q = w.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, i.width, i.height); return FC[c] = w; }
const tw_ = s => { let w = 0; for (const c of String(s)) w += c === ' ' ? 3 : (FONT[c] ? FONT[c][1] + 1 : 0); return Math.max(0, w - 1); };
function text(s, x, y, c = 'wh', o = {}) {
  s = String(s); if (o.al) x -= o.al === 'c' ? tw_(s) / 2 : tw_(s); x = R(x); y = R(y);
  const put = (dx, dy, col) => { const f = fontCol(col); let X = x + dx; for (const ch of s) { if (ch === ' ') { X += 3; continue; } const g = FONT[ch]; if (!g) continue; ctx.drawImage(f, g[0], 0, g[1], 9, X, y + dy, g[1], 9); X += g[1] + 1; } };
  if (o.ol) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) put(a, b, typeof o.ol === 'string' ? o.ol : 'ink'); else if (o.sh) put(1, 1, 'ink');
  put(0, 0, c); return tw_(s);
}
function wrap(s, w) { const L = []; for (const para of String(s).split('\n')) { let l = ''; for (const q of para.split(' ')) { const t = l ? l + ' ' + q : q; if (tw_(t) > w && l) { L.push(l); l = q; } else l = t; } L.push(l); } return L; }
// ---- panel: isi gelap, tepi terang, sudut terpotong ----
function panel(x, y, w, h, o = {}) {
  x = R(x); y = R(y); w = R(w); h = R(h); const b = o.b || 'wh', f = o.f || 'ink';
  box(x + 1, y, w - 2, h, 'ink'); box(x, y + 1, w, h - 2, 'ink'); box(x + 2, y + 1, w - 4, h - 2, b); box(x + 1, y + 2, w - 2, h - 4, b); box(x + 2, y + 2, w - 4, h - 4, f);
}
// tutup tombol papan ketik: huruf dalam kotak kecil
function cap(s, x, y) { const w = tw_(s) + 6; x = R(x); y = R(y); box(x + 1, y, w - 2, 12, 'ink'); box(x, y + 1, w, 10, 'ink'); box(x + 1, y + 1, w - 2, 9, 'gy1'); box(x + 1, y + 1, w - 2, 8, 'wh'); text(s, x + 3, y + 1, 'ink'); return w; }
const mat = (x, y, w) => { for (let i = 0; i < w; i += 4) { box(x + i, y, Math.min(4, w - i), 2, (i >> 2) % 2 ? 'mg1' : 'yl2'); } }; // jalur anyaman purun
function bar(x, y, w, h, k, c, d = 'ink2') { box(x - 1, y - 1, w + 2, h + 2, 'ink'); box(x, y, w, h, d); if (k > 0) { const q = Math.max(1, R(w * clamp(k, 0, 1))); box(x, y, q, h, c); if (h > 2) box(x, y, q, 1, 'wh'), ctx.globalAlpha = 1; } }
// ---- partikel ----
function part(o) { if (G.parts.length < 260) G.parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, life: .6, s: 1, c: 'wh' }, o)); }
function burst(x, y, n, cs, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(o.v0 || 10, o.v || 60); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.fy || 1) - (o.up || 0), g: o.g ?? 80, life: rnd(.25, o.life || .6), s: pick(o.sz || [1, 1, 2]), c: pick(cs), scr: o.scr }); } }
function stepParts(dt) { const P_ = G.parts; for (let i = P_.length - 1; i >= 0; i--) { const p = P_[i]; p.t += dt; if (p.t > p.life) { P_[i] = P_[P_.length - 1]; P_.pop(); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.wob) p.x += Math.sin(p.t * p.wob + (p.ph || 0)) * 10 * dt; } }
function drawParts(cx = 0, cy = 0) { for (const p of G.parts) { const s = p.s > 1 && p.t > p.life * .6 ? p.s - 1 : p.s; if (p.spr) spr(p.spr + Math.min(2, Math.floor(p.t / p.life * 3)), p.x - cx, p.y - cy); else box(p.x - cx, p.y - cy, s, p.h || s, p.c); } }
// ---- waktu ----
const tw = (ms, fn, e = ease.lin) => new Promise(r => G.tw.push({ t: 0, d: ms / 1000, fn, e, r })), wait = ms => tw(ms, () => { });
function stepTw(dt) { for (const w of G.tw.slice()) { w.t += dt; const k = w.d ? clamp(w.t / w.d, 0, 1) : 1; w.fn(w.e(k), k); if (k >= 1) { G.tw.splice(G.tw.indexOf(w), 1); w.r(); } } }
const shake = (n, ms = 260) => tw(ms, (a, k) => { G.shake = k >= 1 ? 0 : Math.ceil(n * (1 - k)); });
const flash = (c = 'wh', ms = 160) => { G.flashC = c; return tw(ms, (a, k) => { G.flash = k < .55 ? 2 : k < 1 ? 1 : 0; }); }; // 2 penuh, 1 berselang
// gelap: tirai anyaman, kotak 8px yang menutup bertahap
let FADE = 1; const fade = async (on, ms = 360) => tw(ms, k => { FADE = on ? k : 1 - k; });
function drawFade() { if (FADE <= 0) return; if (FADE >= 1) { box(0, 0, VW, VH, 'ink'); return; } ctx.fillStyle = C('ink'); for (let y = 0; y < VH; y += 8) for (let x = 0; x < VW; x += 8) { const d = ((x >> 3) * 3 + (y >> 3) * 5) % 8 / 8; const k = clamp(FADE * 2 - d, 0, 1); if (k > 0) { const s = Math.ceil(8 * k); ctx.fillRect(x + ((8 - s) >> 1), y + ((8 - s) >> 1), s, s); } } }
function drawFlash() { if (!G.flash) return; ctx.fillStyle = C(G.flashC); if (G.flash === 2) ctx.fillRect(0, 0, VW, VH); else for (let y = 0; y < VH; y += 2) ctx.fillRect(0, y, VW, 1); }
// lingkaran bertangga untuk pergantian musim
function circleClip(cx, cy, r) { ctx.beginPath(); cx = R(cx); cy = R(cy); const y0 = Math.max(0, cy - r), y1 = Math.min(VH, cy + r); for (let y = R(y0); y < y1; y += 2) { const d = y - cy, w = Math.sqrt(Math.max(0, r * r - d * d)) | 0; if (w) ctx.rect(cx - w, y, w * 2, 2); } ctx.clip(); }
// gabungan beberapa lingkaran sekaligus (kolam cahaya lampu)
function circlesClip(L) { ctx.beginPath(); for (let [cx, cy, r] of L) { cx = R(cx); cy = R(cy); for (let y = cy - r; y < cy + r; y += 2) { const d = y - cy, w = Math.sqrt(Math.max(0, r * r - d * d)) | 0; if (w) ctx.rect(cx - w, y, w * 2, 2); } } ctx.clip(); }
function ring(cx, cy, r, c) { ctx.fillStyle = C(c); const n = Math.max(12, R(r * 6.3)); let px = 1e9, py = 1e9; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = R(cx + Math.cos(a) * r), y = R(cy + Math.sin(a) * r); if (x !== px || y !== py) ctx.fillRect(x, y, 1, 1); px = x; py = y; } }
