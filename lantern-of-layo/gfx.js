// Satu piksel gambar = SC x SC piksel layar (bilangan bulat). Menu dan teks selalu di grid itu.
// Dunia boleh bergeser per piksel LAYAR (SUB = true) supaya kamera dan tokoh tidak bergetar.
'use strict';
const cv = document.getElementById('cv'); let ctx = cv.getContext('2d', { alpha: false });
let VW = 320, VH = 180, SC = 4, DPR = 1, SEA = 0; // SEA: 0 hujan, 1 kemarau
let SW = 4, SB = 4; // skala dunia dan skala laga. Di ponsel lebih besar dari skala menu, supaya tokohnya tidak kejauhan
const LEBAR = s => [Math.ceil(cv.width / s), Math.ceil(cv.height / s)];
// menggambar dengan skala lain: VW, VH, SC sementara mengikuti skala itu
function pakai(s, f) { const a = [VW, VH, SC]; [VW, VH] = LEBAR(s); SC = s; ctx.setTransform(s, 0, 0, s, 0, 0); try { return f(); } finally { [VW, VH, SC] = a; ctx.setTransform(SC, 0, 0, SC, 0, 0); } }
const zw = () => LEBAR(SW)[0], zh = () => LEBAR(SW)[1];
const IMG = {}, G = { mode: 'boot', t: 0, speed: 1, parts: [], tw: [], shake: 0, sx: 0, sy: 0, flash: 0, flashC: 'wh', touch: false };
let S = null;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)];
let SUB = false; const Q = v => SUB ? Math.round(v * SC) / SC : Math.round(v), snap = v => Math.round(v * SC) / SC;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, R = Math.round;
const ease = { lin: t => t, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 };
const ponsel = () => Math.min(innerWidth, innerHeight) < 540 && matchMedia('(pointer:coarse)').matches;
function aturSkala() { // jarak kamera: -1 jauh, 0 pas, 1 dekat (Opsi)
  const o = S?.opt?.zoom ?? 0, sisi = Math.min(cv.width, cv.height), hp = ponsel(); let d = hp ? Math.max(SC, R(sisi / 150)) : SC; d = Math.max(2, d + (o > 0 ? 1 : o < 0 ? hp ? -2 : -1 : 0));
  // ruangan kecil dibesarkan sampai mengisi layar, tapi tidak pernah lebih kecil dari jarak biasa
  const m = W_IN(); if (m) { const s = Math.floor(Math.min(cv.width / (m.w + 6), cv.height / (m.h + 40))); d = clamp(s, d, d + 2); }
  // laga di layar tegak: sekitar 215 piksel gambar, supaya tiga musuh dan tiga pahlawan tidak berdesakan
  SW = d; SB = Math.max(2, hp && cv.height > cv.width ? R(sisi / 215) + (o > 0 ? 1 : o < 0 ? -1 : 0) : SC - (hp ? 1 : 0) + (o < 0 ? -1 : hp && o > 0 ? 1 : 0));
}
const W_IN = () => typeof W !== 'undefined' && W.m && !W.m.out && W.id !== 'gudang' && W.id !== 'akar' ? W.m : null;
function resize() {
  DPR = window.devicePixelRatio || 1; const vv = window.visualViewport, iw = vv && Math.abs(vv.scale - 1) < .01 ? Math.min(innerWidth, vv.width) : innerWidth, ih = vv && Math.abs(vv.scale - 1) < .01 ? Math.min(innerHeight, vv.height) : innerHeight, w = Math.max(1, iw * DPR), h = Math.max(1, ih * DPR), l = w > h;
  SC = Math.max(1, Math.floor(Math.min(w / (l ? 300 : 178), h / (l ? 176 : 300)))); VW = Math.ceil(w / SC); VH = Math.ceil(h / SC);
  cv.width = VW * SC; cv.height = VH * SC; cv.style.width = VW * SC / DPR + 'px'; cv.style.height = VH * SC / DPR + 'px'; ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false; aturSkala(); LAPIS.length = 0;
}
const wide = () => VW > VH * 1.1;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImg = (k, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; i.decode ? i.decode().then(ok, ok) : ok(); }; i.onerror = () => no(Error('Could not load ' + src)); i.src = src; });
// palet dunia: 0 biasa, 1 gelap (malam, gua), 2 kabut, 3 dan 4 kena lampu (tengah, terang), 5 kabut yang mulai tersibak. Menu selalu palet biasa
let NT = 0; const PSUF = [null, ['n', 'nd'], ['k', 'kd'], ['nm', 'ndm'], ['nl', 'ndl'], ['km', 'kdm']], PNO = [[0, 1], [2, 3], [4, 5], [6, 8], [7, 9], [10, 11]];
const im = (k, se = SEA) => (NT && IMG[k + '_' + PSUF[NT][se]]) || (NT === 3 || NT === 5 ? IMG[k + '_' + PSUF[NT === 3 ? 1 : 2][se]] : null) || IMG[k + '_' + 'rd'[se]];
const C = (n, se = SEA) => PAL[PNO[NT][se]][n] || n;
const lembar = (f, se) => f[6] ? IMG['laga_' + 'rd'[se]] : im('atlas', se);
const raw = (n, x, y) => { const f = SPR[n]; ctx.drawImage(lembar(f, SEA), f[0], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); }; // titik nol gambar di (x, y), untuk potret
const box = (x, y, w, h, c) => { ctx.fillStyle = C(c); ctx.fillRect(Q(x), Q(y), R(w), R(h)); };
function spr(n, x, y, o = {}) {
  const f = SPR[n]; if (!f) return; x = Q(x); y = Q(y); const c = o.c || ctx, se = o.se ?? SEA, src = o.tint ? tinted(n, o.tint, se) : o.teduh ? diteduhkan(n, se) : lembar(f, se), sx = o.tint || o.teduh ? 0 : f[0], sy = o.tint || o.teduh ? 0 : f[1];
  let h = f[3]; if (o.cut) h = Math.max(1, h - o.cut);
  if (o.a !== undefined) c.globalAlpha = o.a;
  if (o.flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(src, sx, sy, f[2], h, -f[4], y - f[5], f[2], h); c.restore(); }
  else if (o.sq) { const k = R(f[3] * o.sq), t = f[3] - k; c.drawImage(src, sx, sy, f[2], t, x - f[4], y - f[5] + 1, f[2], t); c.drawImage(src, sx, sy + t, f[2], k, x - f[4], y - f[5] + t, f[2], k); }
  else c.drawImage(src, sx, sy, f[2], h, x - f[4], y - f[5], f[2], h);
  if (o.a !== undefined) c.globalAlpha = 1;
}
const TINT = new Map();
function tinted(n, col, se) { const k = n + col + se + NT; let w = TINT.get(k); if (w) return w; const f = SPR[n]; w = mk(f[2], f[3]); const c = w.getContext('2d'); c.drawImage(lembar(f, se), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.globalCompositeOperation = 'source-in'; c.fillStyle = C(col); c.fillRect(0, 0, f[2], f[3]); if (TINT.size > 90) TINT.clear(); TINT.set(k, w); return w; }
// tokoh yang berdiri di dalam bayangan ikut lebih gelap
const TEDUH = new Map(); function diteduhkan(n, se) { const k = n + se + NT; let w = TEDUH.get(k); if (w) return w; const f = SPR[n]; w = mk(f[2], f[3]); const c = w.getContext('2d'); c.drawImage(lembar(f, se), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .62; c.fillStyle = BAYANG[se]; c.fillRect(0, 0, f[2], f[3]); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(lembar(f, se), f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); muat(TEDUH, 160); TEDUH.set(k, w); return w; }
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
// ---- lingkaran pergantian musim ----
// Adegan kedua digambar di lapisan sendiri, dipotong cakram, lalu ditempel sekali. Jauh lebih ringan daripada clip() berisi ratusan kotak.
function lajur(q, cx, cy, r) { for (let y = Math.max(cy - r, (cy - r) & 1 ? -1 : 0); y < Math.min(VH, cy + r); y += 2) { const d = y + 1 - cy, w = Math.sqrt(Math.max(0, r * r - d * d)) | 0, a = Math.max(0, cx - w), b = Math.min(VW, cx + w); if (b > a) q.fillRect(a, y, b - a, 2); } }
const POLA = {}; const pola = c => POLA[c] ||= ctx.createPattern(cak('pola' + c, 2, 2, q => { q.fillStyle = c; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); }), 'repeat');
// f = menggambar adegan di dalam lingkaran. tepi: 0 air datang, 1 kering datang, tanpa nilai = tanpa bibir
function bukaan(x, y, r, f, tepi) {
  x = R(x); y = R(y); r = R(r); if (r < 2) return; const k = SC;
  if (tepi !== undefined) { const c = PAL[0][tepi ? 'gold' : 'bl2']; ctx.fillStyle = pola(c); lajur(ctx, x, y, r + 10); ctx.fillStyle = c; lajur(ctx, x, y, r + 5); ctx.fillStyle = PAL[0].wh; lajur(ctx, x, y, r + 2); }
  const x0 = clamp(x - r, 0, VW), y0 = clamp(y - r, 0, VH), w = clamp(x + r, 0, VW) - x0, h = clamp(y + r, 0, VH) - y0; if (w < 1 || h < 1) return;
  const main = ctx, A = lapis(4, VW * k, VH * k), M = lapis(5, VW, VH), m = M.getContext('2d'), a = A.getContext('2d');
  m.clearRect(0, 0, VW, VH); m.fillStyle = '#fff'; lajur(m, x, y, r);
  a.imageSmoothingEnabled = false; a.setTransform(k, 0, 0, k, 0, 0); a.save(); a.beginPath(); a.rect(x0, y0, w, h); a.clip(); ctx = a; try { f(); } finally { ctx = main; }
  a.globalCompositeOperation = 'destination-in'; a.drawImage(M, x0, y0, w, h, x0, y0, w, h); a.restore(); a.globalCompositeOperation = 'source-over';
  ctx.drawImage(A, x0 * k, y0 * k, w * k, h * k, x0, y0, w, h);
}
// pergantian musim: adegan lama cukup digambar di atas dan di bawah lingkaran kalau lingkarannya sudah selebar layar
function ganti(o, lama, baru) {
  const jauh = Math.max(o.x, VW - o.x), h = o.r - 13 > jauh ? Math.floor(Math.sqrt((o.r - 13) ** 2 - jauh * jauh)) : 0, a = R(o.y) - h, b = R(o.y) + h;
  if (!h) lama(); else if (a > 0 || b < VH) { ctx.save(); ctx.beginPath(); if (a > 0) ctx.rect(0, 0, VW, a); if (b < VH) ctx.rect(0, b, VW, VH - b); ctx.clip(); lama(); ctx.restore(); }
  bukaan(o.x, o.y, o.r, baru, o.to);
}
function ring(cx, cy, r, c) { ctx.fillStyle = C(c); const n = Math.max(12, R(r * 6.3)); let px = 1e9, py = 1e9; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = R(cx + Math.cos(a) * r), y = R(cy + Math.sin(a) * r); if (x !== px || y !== py) ctx.fillRect(x, y, 1, 1); px = x; py = y; } }

// ---- cahaya dan bayangan ----
// Bayangan = warna tanah dikali BAYANG (sama dengan art/pix.py), jadi motif tanahnya tetap kelihatan. Cahaya = beberapa anak tangga dengan tepi bertitik 4x4, bukan gradasi halus.
const BAYANG = ['#b3c4eb', '#a899cc'], BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), CK = new Map();
// simpanan yang penuh membuang yang paling lama saja, supaya tidak semuanya dibuat ulang di satu bingkai
const muat = (m, n) => { if (m.size > n) { let i = n >> 2; for (const k of m.keys()) { m.delete(k); if (--i <= 0) break; } } };
const cak = (k, w, h, f) => { let c = CK.get(k); if (!c) { c = mk(w, h); f(c.getContext('2d')); muat(CK, 400); CK.set(k, c); } return c; };
// gambar kecil bertitik: pikselnya diisi langsung, puluhan kali lebih cepat daripada fillRect satu-satu
const RGB = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const cakT = (k, w, h, c, isi) => cak(k, w, h, q => { const [r, g, b] = RGB(c), D = q.createImageData(w, h), d = D.data; isi((x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }); q.putImageData(D, 0, 0); });
// cakram bertitik: penuh sampai r0, lalu titik-titiknya menipis sampai r1. pipih = sudut pandang dari atas
const cakram = (r0, r1, c, pipih = .8) => cakT(`c${r0},${r1},${c},${pipih}`, r1 * 2 + 2, Math.ceil(r1 * pipih) * 2 + 2, c, t => { const h = Math.ceil(r1 * pipih); for (let y = -h; y <= h; y++) for (let x = -r1; x <= r1; x++) { const d = Math.hypot(x, y / pipih), k = d <= r0 ? 1 : (r1 - d) / (r1 - r0); if (k > BY[((y + 400) & 3) * 4 + ((x + 400) & 3)]) t(x + r1, y + h); } });
const tempelT = (c, x, y) => ctx.drawImage(c, Q(x) - (c.width >> 1), Q(y) - (c.height >> 1));
const padu = (op, f) => { ctx.globalCompositeOperation = op; f(); ctx.globalCompositeOperation = 'source-over'; };
// bayangan tokoh: siluet direbahkan ke arah (ax, ay). lebar per tinggi: kaki, badan, kepala
const LBR = h => h < 2 ? 5 : h < 9 ? 4 : h < 11 ? 5 : h < 19 ? 6 : h < 21 ? 4 : 0;
function siluet(dir, pj, se, bs = 1) { // dir 0..15, pj panjang per 10
  const n = Math.ceil(24 * bs), w = n * 2 + 14; return cakT(`s${dir},${pj},${se},${bs}`, w, w, BAYANG[se], t => { const a = dir / 16 * 6.2832, ux = Math.cos(a) * pj / 10, uy = Math.sin(a) * pj / 10 * .62, o = w >> 1, px = -Math.sin(a), py = Math.cos(a) * .55; for (let h = 0; h < 21 * bs; h += .5) { const l = LBR(h / bs) * bs; for (let i = -l; i <= l; i += .5) t(R(o + ux * h + px * i), R(o + uy * h + py * i)); } });
}
// lapisan luar layar untuk bagian yang kena lampu
const LAPIS = []; const lapis = (i, w, h) => { let c = LAPIS[i]; if (!c || c.width < w || c.height < h) c = LAPIS[i] = mk(Math.max(w, c ? c.width : 0), Math.max(h, c ? c.height : 0)); return c; };
const kisi = s => KASAR ? s : Math.min(s, G.hemat ? 2 : Math.max(2, Math.ceil(s / 2)));
// Menggambar adegan di kanvas kecil (k petak per piksel gambar), lalu dibesarkan sekali ke layar. Gambarnya persis sama karena semua benda ada di grid piksel,
// tapi HP hanya mengisi sebagian kecil piksel layarnya. buang = hanya memanaskan simpanan gambar, tidak ditampilkan
let KASAR = 0; const inti = s => G.hemat ? Math.min(s, 2) : s >= 6 ? Math.ceil(s / 2) : s;
function lukis(s, f, k = inti(s), buang) {
  if (k >= s && !buang) return pakai(s, f); const main = ctx, a = [VW, VH, SC], ks = KASAR; [VW, VH] = LEBAR(s); const w = VW, h = VH, c = lapis(3, w * k, h * k); ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.setTransform(k, 0, 0, k, 0, 0); SC = k; KASAR = 1;
  try { return f(); } finally { ctx = main; KASAR = ks; [VW, VH, SC] = a; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (buang) ctx.drawImage(c, 0, 0, 1, 1, 0, 0, 1, 1); else ctx.drawImage(c, 0, 0, w * k, h * k, 0, 0, w * s, h * s); ctx.restore(); }
}
