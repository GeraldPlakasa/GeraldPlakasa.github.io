// Peta: mini map di pojok dan peta besar. Yang tergambar hanya tempat yang pernah didatangi.
// Peta kecil terbuka saat Upik memberi gambarnya (Prolog). Istirahat di lampu membuka daerah sekitarnya.
'use strict';
const MAPIDS = ['layo', 'hilir', 'darat', 'lebak', 'muara', 'talang', 'akar', 'lebung', 'padang', 'gudang'];
// warna tiap petak: satu nilai, atau [hujan, kemarau]
const TC = { '.': 'gr2', ':': 'pt2', '~': 'wa0', '=': ['wa1', 'mu2'], r: ['wa1', 'mu2'], '%': 'lf2', '&': ['wa2', 'wa1'], '#': 'lf0', '-': 'wd3', '^': 'gr0', T: 'lf1', t: 'lf1', p: 'lf1', q: 'lf1', b: 'lf2', o: 'gy1', s: 'wd1', u: ['wa1', 'mu1'], v: ['wa1', 'gn2'], W: 'wd0', f: 'wd2', '+': ['wd3', 'mu0'], ' ': 'ink' };
const ROOF = { house_a: 'rf2', house_a2: 'rf2', house_a3: 'rf2', house_a4: 'rf2', house_b: 'th2', house_b2: 'th2', snail: 'wh', langgar: 'gn2', shrine: 'yl2', stall: 'rd2', stall2: 'gn2', forge: 'gy1', hut: 'th2', hut2: 'th2', rainhouse: 'wh', sunk: 'rf1', bigtree: 'lf3', house_h1: 'th2', house_h2: 'rf2', house_h3: 'th2', hut3: 'th2', hut4: 'th2', lapak_minyak: 'rd2', lapak_sayur: 'gn2', lapak_kain: 'mg2', panglong: 'th2', salai: 'th1', pondok: 'gn1', lumbung: 'yl1', lumbung2: 'yl2', sekolah: 'rf2', sumur: 'bl2', beringin: 'lf3' };
const POI = {
  // [x, y, nama, ikon, gunanya]. Gunanya muncul sekali saat pertama kali lewat, dan bisa dibaca lagi di peta
  layo: [[34.5, 11.4, 'Rumah Nek', 'heal', 'Tempat pulang. Tidur di sini memulihkan HP dan MP.'], [22.6, 10.8, 'Rumah Siput', 'palu', 'Tempat lelang dan rapat sekampung.'], [15, 17.6, 'Warung Bik Yah', 'kemplang', 'Makanan dan bekal untuk di jalan.'], [26.6, 17.6, 'Bengkel Wak Besi', 'galah', 'Beli dan perkuat Weapon.'], [34, 4, 'Makam Sang Pendiri', 'light', 'Lampunya dinyalakan tiap magrib.'], [5.6, 10.8, 'Langgar', 'pip', 'Tempat Wak Karim. Bedugnya terdengar sampai ke rawa.'], [37.6, 15.6, 'Dermaga', 'perahu', 'Tempat Mang Baung dan perahunya.'], [39.4, 24, 'Rumah Cek Ayu', 'baju', 'Beli dan perkuat Armor.'], [4.6, 16.6, 'Kandang Ujang', 'susu', 'Tiga kerbau. Dua baik, satu gigit.'], [15.4, 7.6, 'Rumah Juru Lelang', 'kertas', 'Semua surat lelang disalin di sini.'], [16.6, 24.6, 'Rumah Bu Rukiah', 'talk', 'Ibunya Upik. Kolongnya penuh barang jatuh.'], [11, 3.6, 'Jembatan Kuning', 'enter', 'Jalan ke Padang Kering.']],
  hilir: [[19, 7, 'Pasar Terapung', 'koin', 'Kak Mina menjual obat dan bahan upgrade.'], [40.4, 6.6, 'Panglong Cik Dolah', 'perahu', 'Bengkel perahu. Semua perahu Layo lahir di sini.'], [4.8, 15.6, 'Rumah Salai Bik Nona', 'salai', 'Tempat ikan diasap.'], [10.6, 24.4, 'Pondok Obat Mak Itam', 'daun', 'Mak Itam bisa memulihkan semua luka.'], [16.3, 8, 'Papan Buruan', 'kertas', 'Makhluk yang dicari orang pasar, dan upahnya.']],
  darat: [[10, 7, 'Lumbung', 'beras', 'Beras sekampung, dijaga Wak Timah.'], [35, 8, 'Sekolah', 'buku', 'Bu Halimah tahu kelemahan banyak makhluk.'], [23, 16.4, 'Sumur Tua', 'timba', 'Satu-satunya air yang tidak pernah kering.'], [21, 26, 'Sawah Lebak', 'padi', 'Ditanami justru waktu airnya turun.']],
  muara: [[21.6, 28.4, 'Pulau Antu Banyu', 'water']], akar: [[20, 4, 'Jantung pohon', 'wind']],
  lebak: [[57.5, 7.6, 'Muara Berkabut', 'water'], [47.5, 38.4, 'Jalan ke lubuk', 'look']],
  talang: [[8.5, 6, 'Pohon tua', 'wind'], [30.6, 30.6, 'Warung Kebun', 'koin']],
  lebung: [[21.5, 20.6, 'Tengah lubuk', 'mud']], padang: [[16, 8.6, 'Gudang Hujan', 'enter']], gudang: [[14, 2.6, 'Tangga ke atas', 'enter']]
};
// ---- yang sudah dilihat: satu bit tiap petak ----
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const seenEnc = a => { let s = ''; for (let i = 0; i < a.length; i += 6) { let v = 0; for (let j = 0; j < 6; j++) if (a[i + j]) v |= 1 << j; s += B64[v]; } return s; };
const seenDec = (s, n) => { const a = new Uint8Array(n); if (s) for (let i = 0; i < n; i++) if (B64.indexOf(s[i / 6 | 0]) >> (i % 6) & 1) a[i] = 1; return a; };
const mapWH = id => [MAPS[id].w / 16, MAPS[id].h / 16];
function seenSave() { if (S && W.seen && ASC[W.id]) S.seen[W.id] = seenEnc(W.seen); }
function seenLoad(id) { W.seen = null; W.cell = -1; if (!ASC[id]) return; const [w, h] = mapWH(id); W.seen = seenDec(S.seen[id], w * h); W.mmk = ''; }
function reveal(x, y, r) { if (!W.seen) return; const [w, h] = mapWH(W.id), x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(w - 1, Math.ceil(x + r)), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(h - 1, Math.ceil(y + r)); let n = 0; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (!W.seen[j * w + i] && (i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r) { W.seen[j * w + i] = 1; n++; } if (n) W.mmk = ''; }
function seenStep() { if (!W.seen) return; const c = (P.y >> 4) * 1000 + (P.x >> 4); if (c === W.cell) return; W.cell = c; reveal(P.x / 16, P.y / 16, 7); }
// ---- gambar peta, 1 petak = 1 piksel ----
const MB = {}; // warna dasar per petak
function mapCols(id, se) {
  const k = id + se; if (MB[k]) return MB[k]; const [w, h] = mapWH(id), a = new Array(w * h);
  ASC[id].forEach((r, y) => { for (let x = 0; x < w; x++) { const c = r[x], v = TC[c] || 'gr2'; a[y * w + x] = c === '-' && (id === 'padang' || id === 'layo' && y < 6) ? 'gold' : Array.isArray(v) ? v[se] : v; } });
  for (const [n, X, Y] of MAPS[id].obj) { const c = ROOF[n]; if (!c) continue; const bw = Math.max(2, R(SOLID[n][0] / 16)), bx = R(X / 16 - bw / 2), by = R(Y / 16) - 2; for (let j = 0; j < 2; j++) for (let i = 0; i < bw; i++) if (bx + i >= 0 && bx + i < w && by + j >= 0 && by + j < h) a[(by + j) * w + bx + i] = c; }
  return MB[k] = a;
}
function mapPic(id, seen, se) { const [w, h] = mapWH(id), a = mapCols(id, se), c = mk(w, h), q = c.getContext('2d'), D = q.createImageData(w, h), W3 = {}; for (let i = 0; i < w * h; i++) if (seen[i]) { const [r, g, b] = W3[a[i]] ||= RGB(PAL[se][a[i]] || a[i]); D.data.set([r, g, b, 255], i * 4); } q.putImageData(D, 0, 0); return c; }
// ruangan dalam: ditandai di pintunya
const LUARNYA = { home: ['layo', 34.5, 12.6], snail: ['layo', 22.6, 13], aula: ['gudang', 14, 3], kelas: ['darat', 35, 9.6], lumbungd: ['darat', 10, 8.8], obat: ['hilir', 10.6, 25.8], sdalam: ['layo', 22.6, 13], rbaung: ['layo', 4.6, 27.2], rrukiah: ['layo', 16.6, 26.2], rayu: ['layo', 37, 24.2], rjuru: ['layo', 15.4, 9], dlanggar: ['layo', 5.6, 12], rrusli: ['darat', 28.8, 15.2] };
const dot = (x, y, c, s = 3) => { x = R(x); y = R(y); const h = s >> 1; box(x - h - 1, y - h, s + 2, s, 'ink'); box(x - h, y - h - 1, s, s + 2, 'ink'); box(x - h, y - h, s, s, c); };
const gem = (x, y) => { x = R(x); y = R(y); for (let j = -4; j <= 4; j++) { const w = 4 - Math.abs(j); box(x - w, y + j, w * 2 + 1, 1, 'ink'); } for (let j = -3; j <= 3; j++) { const w = 3 - Math.abs(j); box(x - w, y + j, w * 2 + 1, 1, (G.t * 3 | 0) % 3 ? 'gold' : 'wh'); } };
// ---- mini map ----
const miniOn = () => has('peta') && ASC[W.id];
const miniR = () => S.opt.map ? [VW - 53, 26, 48, 38] : [VW - 24, 26, 19, 19];
const inMini = (x, y) => { if (!miniOn()) return false; const [a, b, w, h] = miniR(); return x >= a - 4 && y >= b - 2 && y < b + h + 4; };
function drawMini(g) {
  if (!miniOn()) return; const [X, Y, w, h] = miniR(); if (!S.opt.map) { panel(X, Y, w, h); icon('peta', X + 4, Y + 4); if (!G.touch) cap('M', X - 12, Y + 4); return; }
  const k = W.id + SEA; if (W.mmk !== k) { W.mm = mapPic(W.id, W.seen, SEA); W.mmk = k; }
  const [mw, mh] = mapWH(W.id), z = 2, off = (p, s, m) => m * z <= s ? R((m * z - s) / 2) : clamp(R(p * z - s / 2), 0, m * z - s), ox = off(P.x / 16, w, mw), oy = off(P.y / 16, h, mh), at = (x, y) => [X + x * z - ox, Y + y * z - oy];
  panel(X - 2, Y - 2, w + 4, h + 4, { f: 'ink2', b: G.t - (W.mapNew ?? -99) < 9 && (G.t * 4 | 0) % 2 ? 'gold' : 'wh' }); ctx.save(); ctx.beginPath(); ctx.rect(X, Y, w, h); ctx.clip(); ctx.drawImage(W.mm, X - ox, Y - oy, mw * z, mh * z);
  const see = (x, y) => W.seen[(y | 0) * mw + (x | 0)];
  for (const q of W.lamps) if (see(q.x / 16, q.y / 16 - .1)) { const [x, y] = at(q.x / 16, q.y / 16); box(x - 1, y - 2, 2, 2, 'gold'); } if (S.f.turn) for (const q of W.posts) if (see(q.x / 16, q.y / 16 - .1)) { const [x, y] = at(q.x / 16, q.y / 16); box(x - 1, y - 3, 2, 1, 'wh'); box(x - 1, y - 2, 2, 2, 'rd1'); }
  for (const e of W.ents) if (e.kind === 'npc') { const k = markOf(e); if (k !== 1 && k !== 3) continue; const [x, y] = at(e.x / 16, e.y / 16); dot(x, y - 1, 'or1', 2); if (k === 3 && (G.t * 2 | 0) % 2) box(R(x), R(y) - 1, 1, 1, 'wh'); }
  const [px, py] = at(P.x / 16, P.y / 16); ctx.restore(); const t = goalAt(g); if (t) { const [x, y] = at(t[0], t[1]); gem(clamp(x, X + 4, X + w - 5), clamp(y, Y + 4, Y + h - 5)); } dot(px, py - 1, 'wh'); if (G.touch) text('Peta', X + w + 2, Y + h + 4, 'wh', { al: 'r', ol: 1 }); else cap('M', X - 11, Y + h - 9);
}
// ---- peta besar ----
function openMap() {
  if (UI.L.length || G.mode !== 'world' || W.lock || !has('peta')) return; AU.sfx('ok'); seenSave(); const ids = MAPIDS.filter(k => S.seen[k] && ASC[k]), here = ASC[W.id] ? W.id : LUARNYA[W.id][0]; let at = Math.max(0, ids.indexOf(here)), first = 1; const pics = {};
  const pic = id => { const se = WORLD[id].sea ?? S.sea, k = id + se; if (!pics[k]) { const [w, h] = mapWH(id), a = seenDec(S.seen[id], w * h); pics[k] = { a, c: mapPic(id, a, se) }; } return pics[k]; };
  const go = d => { at = (at + d + ids.length) % ids.length; first = 1; AU.sfx('move'); }, buka = (id, dari) => { if (!ids.includes(id)) { AU.sfx('no'); return; } at = ids.indexOf(id); first = 1; asal = dari; AU.sfx('ok'); }; let asal = null, pinL = [], kx = null, ky = 0;
  const l = new Layer({
    cls: 'map', bebas: 1, geser: d => { if (ids.length > 1) go(d); }, tepi(k) { const q = pinL[l.f]; if (q && q.to && q.arah === k) buka(q.to, ids[at]); }, step(dt) { const q = l.z[l.f]; if (!q) return; const x = q.x + q.w / 2, y = q.y + q.h / 2, e = 1 - Math.exp(-dt * 20); if (kx === null) { kx = x; ky = y; } else { kx = lerp(kx, x, e); ky = lerp(ky, y, e); } }, draw() { pinL = [];
      const id = ids[at], [mw, mh] = mapWH(id), bh = G.touch ? 20 : 16, room = VH - 8 - bh - 61, z = Math.max(1, Math.floor(Math.min((Math.min(VW - 6, 330) - 8) / mw, room / mh))), fw = mw * z, w = Math.min(VW - 6, Math.max(fw + 40, 214)), fh = mh * z, h = fh + bh + 61, x = R((VW - w) / 2), y = R((VH - h) / 2), X = R((VW - fw) / 2), Y = y + bh + 14, { a, c } = pic(id), here2 = id === here;
      panel(x, y, w, h); mat(x + 4, y + 3, w - 8); text(WORLD[id].name, VW / 2, y + 8 + ((bh - 9) >> 1), 'yl2', { al: 'c' });
      if (ids.length > 1) { const D = { al: 'c', bg: 'ink2', diam: 1 }, kb = !G.touch; btn(l, x + 6, y + 7, 22, bh, kb ? '' : '<', () => go(-1), D); btn(l, x + 30, y + 7, 22, bh, kb ? '' : '>', () => go(1), D); if (kb) { cap('Q', x + 12, y + 9); cap('E', x + 36, y + 9); } } btn(l, x + w - 28, y + 7, 22, bh, G.touch ? 'x' : '', () => l.close(), { al: 'c', bg: 'ink2', diam: 1 }); if (!G.touch) cap('X', x + w - 23, y + 9); l.g = 'pin';
      // kertas gambar Upik: bagian kosong masih kertas
      box(X - 3, Y - 2, fw + 6, fh + 4, 'yl0'); box(X - 2, Y - 3, fw + 4, fh + 6, 'yl0'); box(X - 2, Y - 2, fw + 4, fh + 4, 'gy2'); for (let j = 0; j < fh; j += 8) for (let i = (j >> 3) % 2 * 5; i < fw; i += 10) box(X + i, Y + j, 2, 1, 'gy1'); ctx.drawImage(c, X, Y, fw, fh);
      const see = (i, j) => a[clamp(j | 0, 0, mh - 1) * mw + clamp(i | 0, 0, mw - 1)];
      for (const [n, ox, oy] of MAPS[id].obj) { const i = ox / 16, j = oy / 16; if (n !== 'lamp' && !(n === 'wpost' && S.f.turn) || !see(i, j - .1)) continue; if (n === 'lamp') dot(X + i * z, Y + j * z - 2, 'gold', 2); else { const u = R(X + i * z), v = R(Y + j * z); box(u - 2, v - 6, 4, 7, 'ink'); box(u - 1, v - 5, 2, 5, 'wh'); box(u - 1, v - 4, 2, 1, 'rd1'); box(u - 1, v - 2, 2, 1, 'rd1'); } }
      const pins = POI[id].filter(q => see(q[0], q[1])).map(q => [q[0], q[1], q[2] + (q[4] ? '. ' + q[4] : ''), q[3]]); for (const e of WORLD[id].exits || []) { if (!e.to || !MAPS[e.to[0]].out && e.to[0] !== 'aula' || e.if && !e.if()) continue; const i = clamp((e.r[0] + e.r[2]) / 2, 1.2, mw - 1.2), j = clamp((e.r[1] + e.r[3]) / 2, 1.2, mh - 1.2); if (see(i, j)) pins.push([i, j, 'Ke ' + WORLD[e.to[0]].name, i < 2 ? 'L' : i > mw - 2 ? 'cur' : j < 2 ? 'upa' : 'more', ids.includes(e.to[0]) && e.to[0] !== id ? e.to[0] : null]); }
      for (const e of WORLD[id].npcs || []) if (!e.if || e.if()) { const k = markOf(e, id); if ((k === 1 || k === 3) && see(e.x, e.y - .1)) pins.push([e.x, e.y - 1.2, (k === 3 ? 'Ada yang butuh bantuan: ' : 'Sudah bisa diselesaikan: ') + (e.nm || WHOS[e.spr] || 'Side Quest'), MIC[k]]); }
      let foot = '', gi = -1, balik = -1; for (const [i, j, n, ic, to] of pins) { const u = R(X + i * z), v = R(Y + j * z), on = l.zone(u - 9, v - 9, 18, 18, () => to ? buka(to, id) : AU.sfx('move'), to && G.touch); pinL[l.z.length - 1] = { to, arah: { L: 'left', cur: 'right', upa: 'up', more: 'down' }[ic] }; if (asal && to === asal && first) balik = l.z.length - 1; if (on) { box(u - 8, v - 7, 16, 14, 'yl2'); box(u - 7, v - 8, 14, 16, 'yl2'); foot = to ? n + (G.touch ? '. Ketuk lagi untuk lihat petanya.' : '. Z untuk lihat petanya.') : n; } if (ic === 'L') spr('i_cur', u + 4, v - 4, { flip: true }); else if (ic === 'pip') dot(u, v, 'gn2', 5); else icon(ic, u - (ic === 'cur' ? 4 : ic === 'upa' || ic === 'more' ? 3 : 5), v - (ic === 'cur' ? 4 : ic === 'upa' || ic === 'more' ? 2 : 5)); }
      const g = goal(), t = here2 && ASC[W.id] ? goalAt(g) : g.at && g.at[0] === id ? [g.at[1], g.at[2]] : null; if (t) { const u = R(X + clamp(t[0], 1, mw - 1) * z), v = R(Y + clamp(t[1], 1, mh - 1) * z), tp = l.z.findIndex(q => q.g === 'pin' && Math.abs(q.x + 9 - u) < 8 && Math.abs(q.y + 9 - v) < 8); if (tp >= 0) { gi = tp; if (l.f === tp) foot = `${g.s}. ${foot}`; } else { const on = l.zone(u - 7, v - 7, 14, 14, () => AU.sfx('move')); gi = l.z.length - 1; if (on) foot = g.s; } gem(u, v); }
      if (here2) { const u = ASC[W.id] ? P.x / 16 : LUARNYA[W.id][1], v = ASC[W.id] ? P.y / 16 : LUARNYA[W.id][2]; person('damar', 'd', 0, R(X + u * z), R(Y + v * z) + 5 + (G.t * 2 % 2 | 0), { cut: 8 }); }
      if (first && l.z.length) { l.f = balik >= 0 ? balik : gi >= 0 ? gi : l.z.length - 1; first = 0; asal = null; l.jejak = null; kx = null; } else if (kx !== null && l.z[l.f]) { const a = R(kx), b = R(ky), s = 10 + (G.t * 3 % 2 | 0); for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const U = a + p * s, V = b + q * s; box(Math.min(U, U - p * 4), V - 1, 5, 3, 'ink'); box(U - 1, Math.min(V, V - q * 4), 3, 5, 'ink'); box(Math.min(U, U - p * 3), V, 4, 1, 'wh'); box(U, Math.min(V, V - q * 3), 1, 4, 'wh'); } }
      const F = Y + fh + 8; wrap(foot || g.s, w - 16).slice(0, 2).forEach((q, i) => text(q, VW / 2, F + i * 11, 'wh', { al: 'c' })); let lx = R(VW / 2) - (S.f.turn ? 66 : 48); const lg = (c, s) => { c(lx + 3, F + 28); lx += 10 + text(s, lx + 10, F + 24, 'gy1') + 8; }; lg((u, v) => gem(u, v), 'Tujuan'); lg((u, v) => dot(u, v, 'gold', 2), 'Lampu'); if (S.f.turn) lg((u, v) => { box(u - 2, v - 3, 4, 7, 'ink'); box(u - 1, v - 2, 2, 5, 'wh'); box(u - 1, v - 1, 2, 1, 'rd1'); box(u - 1, v + 1, 2, 1, 'rd1'); }, 'Tiang');
    }, back() { l.close(); }
  });
  const k0 = l.key.bind(l); l.key = (k, r) => k === 'map' ? l.back() : k0(k, r);
}
