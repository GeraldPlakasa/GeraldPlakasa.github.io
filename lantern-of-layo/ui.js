// Antarmuka di kanvas: lapisan, zona fokus, dialog, menu, toko
'use strict';
const UI = { L: [] }; const topL = () => UI.L[UI.L.length - 1];
class Layer {
  constructor(o) { this.z = []; this.f = 0; this.t = 0; Object.assign(this, o); UI.L.push(this); }
  close() { const i = UI.L.indexOf(this); if (i >= 0) UI.L.splice(i, 1); }
  render() { this.z = []; this.draw(this); if (this.f >= this.z.length) this.f = Math.max(0, this.z.length - 1); }
  zone(x, y, w, h, fn, two) { this.z.push({ x, y, w, h, fn, two }); return this.f === this.z.length - 1; }
  key(k) {
    if (k === 'ok') { const q = this.z[this.f]; if (q && q.fn) q.fn(); return; } if (k === 'back') { if (this.back) { AU.sfx('back'); this.back(); } return; }
    const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k], c = this.z[this.f]; if (!D || !c) return; const cx = c.x + c.w / 2, cy = c.y + c.h / 2; let b = -1, bd = 1e9;
    this.z.forEach((q, i) => { if (i === this.f) return; const dx = q.x + q.w / 2 - cx, dy = q.y + q.h / 2 - cy, al = dx * D[0] + dy * D[1], pr = Math.abs(dx * D[1] + dy * D[0]); if (al < 3) return; const d = al + pr * 2.2; if (d < bd) { bd = d; b = i; } });
    if (b < 0 && (k === 'up' || k === 'down')) { this.z.forEach((q, i) => { const dx = Math.abs(q.x + q.w / 2 - cx), d = (k === 'down' ? q.y : -q.y) + dx * 3; if (d < bd && i !== this.f) { bd = d; b = i; } }); }
    if (b >= 0) { this.f = b; AU.sfx('move'); }
  }
  tap(x, y) { for (let i = this.z.length - 1; i >= 0; i--) { const q = this.z[i]; if (x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) { const was = this.f; this.f = i; if (q.two && was !== i) { AU.sfx('move'); return true; } if (q.fn) q.fn(); return true; } } if (this.out) this.out(); return false; }
}
const RH = () => G.touch ? 21 : 14; // tinggi baris
function btn(l, x, y, w, h, label, fn, o = {}) { const f = l.zone(x, y, w, h, o.off ? () => AU.sfx('no') : fn, o.two); if (f) { box(x + 1, y, w - 2, h, 'yl2'); box(x, y + 1, w, h - 2, 'yl2'); } else if (o.bg) { box(x + 1, y, w - 2, h, o.bg); box(x, y + 1, w, h - 2, o.bg); } const col = f ? 'ink' : o.off ? 'gy0' : o.c || 'wh'; let X = x + 5; if (o.ic) { icon(o.ic, X - 1, y + ((h - 11) >> 1)); X += 14; } text(label, o.al === 'c' ? x + w / 2 : X, y + ((h - 9) >> 1) + 1, col, o.al === 'c' ? { al: 'c' } : {}); if (o.r !== undefined) text(o.r, x + w - 5, y + ((h - 9) >> 1) + 1, col, { al: 'r' }); return f; }
// ---- tokoh bicara ----
const WHOS = { damar: 'Damar', seroja: 'Seroja', tapah: 'Tapah', nek: 'Nek Telepuk', tuan: 'Tuan Kemarau', pesirah: 'Pesirah', baung: 'Mang Baung', yah: 'Bik Yah', ayu: 'Cek Ayu', ujang: 'Ujang', wak: 'Wak Besi', karim: 'Wak Karim', gadis: 'Upik', roh: 'Warga Layo Lama', banyu: 'Antu Banyu', belang: 'Kakek', putih: 'Nyai Putih', ayah: 'Bapak', kemarau: 'Sang Kemarau', tani: 'Pak Tani', ibu: 'Bu Rukiah', founder: 'Sang Pendiri' };
const FACE = { tani: 'baung', ibu: 'yah' };
// semua yang bicara menunggu layar barang baru selesai dulu
let SHOWP = null; const later = f => (...a) => SHOWP ? SHOWP.then(() => later(f)(...a)) : f(...a);
const say = later(say_), choose = later(choose_), card = later(card_), shop = later(shop_);
function say_(who, s, ex = 'n', o = {}) {
  live.textContent = (who ? (o.name || WHOS[who] || '') + ': ' : '') + s; return new Promise(done => {
    const W = Math.min(VW - 6, 310), pk = who && 'p_' + (FACE[who] || who) + '_' + ex, pt = pk && SPR[pk] ? pk : who && SPR['p_' + who + '_n'] ? 'p_' + who + '_n' : null, tx = pt ? 56 : 9, L = wrap(s, W - tx - 9), per = 4; let pg = 0, n = 0, tick = 0;
    const l = new Layer({
      cls: 'say', draw() {
        const x = R((VW - W) / 2), h = 57, y = o.top ? 5 : VH - h - 4; l.y = y; panel(x, y, W, h); mat(x + 4, y + 3, W - 8);
        if (pt) { box(x + 5, y + 8, 44, 44, 'bl0'); box(x + 5, y + 30, 44, 22, 'gn0'); const f = SPR[pt]; ctx.drawImage(im('atlas'), f[0], f[1], f[2], f[3], x + 5 - f[4], y + 8 - f[5], f[2], f[3]); }
        const nm = who && (o.name || WHOS[who]); if (nm) { const w = tw_(nm) + 10; panel(x + (pt ? 52 : 6), y - 8, w, 13, { f: 'mg0' }); text(nm, x + (pt ? 57 : 11), y - 6, 'yl2'); }
        const ln = L.slice(pg, pg + per); let c = Math.floor(n); ln.forEach((q, i) => { if (c > 0) text(q.slice(0, c), x + tx, y + 9 + i * 11 + (nm ? 1 : 0)); c -= q.length; });
        if (n >= ln.join('').length) spr('i_more', x + W - 10, y + h - 7 + (G.t * 3 % 2 | 0));
      }, step(dt) { const len = L.slice(pg, pg + per).join('').length; if (n < len) { n += dt * [0, 32, 58, 110][S?.opt.text || 2]; tick += dt; if (tick > .06) { tick = 0; AU.sfx('blip'); } } },
      key(k) { if (k !== 'ok' && k !== 'back') return; const len = L.slice(pg, pg + per).join('').length; if (n < len) { n = len; return; } pg += per; n = 0; if (pg >= L.length) { l.close(); done(); } }, tap() { l.key('ok'); return true; }
    });
  });
}
const tell = (s, o) => say(null, s, 'n', o);
async function talk(lines) { for (const q of lines) await say(...q); }
function choose_(opts, o = {}) {
  return new Promise(done => {
    const w = Math.min(VW - 12, Math.max(...opts.map(tw_), o.q ? tw_(o.q) - 8 : 0) + 26, 240), h = RH(), q0 = o.q ? 13 : 0; const end = i => { AU.sfx(i < 0 ? 'back' : 'ok'); l.close(); done(i); };
    const l = new Layer({ draw() { const H = opts.length * (h + 1) + 9 + q0, x = o.mid ? R((VW - w) / 2) : VW - w - 6, y = R(o.mid ? (VH - H) / 2 : VH - 66 - H); panel(x, y, w, H, { b: 'yl2' }); if (o.q) text(o.q, x + 9, y + 6, 'yl2'); opts.forEach((q, i) => btn(l, x + 4, y + 5 + q0 + i * (h + 1), w - 8, h, q, () => end(i))); }, back: o.no === undefined ? null : () => end(o.no) }); l.opts = opts; l.end = end;
  });
}
function card_(lines, o = {}) { // layar hitam bercerita
  return new Promise(done => { let i = 0, n = 0; const l = new Layer({ cls: 'card', draw() { box(0, 0, VW, VH, 'ink'); if (o.pic) o.pic(i); const L = wrap(lines[i], Math.min(VW - 30, 230)); let c = n | 0; const y = (o.y ? o.y() : VH / 2) - L.length * 6; L.forEach((q, j) => { if (c > 0) text(q.slice(0, c), VW / 2 - tw_(q) / 2, y + j * 13); c -= q.length; }); if (n > lines[i].length) spr('i_more', VW / 2, y + L.length * 13 + 8 + (G.t * 3 % 2 | 0)); }, step(dt) { n += dt * 40; }, key(k) { if (k !== 'ok' && k !== 'back') return; if (n < lines[i].length) { n = 999; return; } if (++i >= lines.length) { l.close(); done(); } else n = 0; }, tap() { l.key('ok'); return true; } }); });
}
// ---- pesan singkat ----
const TOAST = []; function toast(s, ic, d = 2.6) { TOAST.push({ s, ic, d, t: 0 }); }
function drawToast(dt) { const q = TOAST[0]; if (!q) return; q.t += dt; const L = wrap(q.s, Math.min(VW - 40, 220)), w = Math.max(...L.map(tw_)) + (q.ic ? 16 : 0) + 14, h = L.length * 11 + 8, k = Math.min(1, q.t * 7, (q.d - q.t) * 7), y = R(-h + (h + 19) * k); panel(R((VW - w) / 2), y, w, h, { b: 'yl2' }); if (q.ic) icon(q.ic, R((VW - w) / 2) + 5, y + ((h - 11) >> 1)); L.forEach((s, i) => text(s, R((VW - w) / 2) + (q.ic ? 21 : 7), y + 5 + i * 11)); if (q.t > q.d) TOAST.shift(); }
// ---- menu utama ----
const ALLTABS = [['Party', 'heal', 'galah'], ['Tas', 'bag', 'tas'], ['Equip', 'galah', 'galah'], ['Quest', 'kertas', 'tas'], ['Opsi', 'turn']];
// sistem dibuka satu per satu lewat Prolog. Simpanan yang sudah lewat Prolog punya semuanya.
const has = k => !k || S.st >= 0 || !!S.f[k];
function openMenu() {
  if (UI.L.length || G.mode !== 'world' || W.lock) return; AU.sfx('ok'); const TABS = ALLTABS.filter(q => has(q[2])), PG = { Party: tParty, Tas: tBag, Equip: tGear, Quest: tTasks, Opsi: tSys }; let tab = 0, sub = null;
  const l = new Layer({
    cls: 'menu', draw() {
      const w = Math.min(VW - 6, 330), h = Math.min(VH - 6, w > 250 ? 236 : 280), x = R((VW - w) / 2), y = R((VH - h) / 2); panel(x, y, w, h); mat(x + 4, y + 3, w - 8);
      const n = TABS.length, th = G.touch ? 20 : 16, cw = w > 250 ? R((w - 40) / n) - 1 : 22, sp = w > 250 ? cw + 1 : Math.min(32, R((w - 32) / n));
      TABS.forEach(([a, ic], i) => { const X = x + 5 + i * sp, f = l.zone(X, y + 7, cw, th, () => { tab = i; sub = null; AU.sfx('ok'); }); box(X, y + 7, cw, th, tab === i ? 'mg0' : 'ink2'); if (f) { box(X, y + 7 + th - 2, cw, 2, 'yl2'); } icon(ic, X + (cw > 30 ? 4 : 5), y + 7 + ((th - 11) >> 1)); if (cw > 42) text(a, X + 18, y + 7 + ((th - 9) >> 1) + 1, tab === i ? 'yl2' : 'gy2'); });
      { const X = x + w - 27; const f = l.zone(X, y + 7, 22, th, () => l.close()); box(X, y + 7, 22, th, f ? 'yl2' : 'ink2'); text('x', X + 11, y + 7 + ((th - 9) >> 1), f ? 'ink' : 'wh', { al: 'c' }); }
      const Y = y + 13 + th, H = h - th - 18; PG[TABS[tab][0]](l, x + 6, Y, w - 12, H, sub, v => { sub = v; });
    }, back() { if (sub) sub = null; else l.close(); }
  });
}
function heroRow(l, m, x, y, w, fn, small) { const st = statOf(m), f = fn && l.zone(x, y, w, small ? 24 : 46, fn); if (f) { box(x, y, w, small ? 24 : 46, 'mg0'); } if (!small) { box(x + 1, y + 1, 44, 44, 'bl0'); const p = SPR['p_' + m.id + '_n']; ctx.drawImage(im('atlas'), p[0], p[1], p[2], p[3], x + 1 - p[4], y + 1 - p[5], p[2], p[3]); } const X = x + (small ? 4 : 50), bw = Math.min(88, w - (X - x) - 34); text(HERO[m.id].n, X, y + (small ? 1 : 3), 'yl2'); text('Lv ' + m.lv, X + 40, y + (small ? 1 : 3), 'gy1'); const Y = y + (small ? 12 : 16); bar(X, Y + 1, bw, 3, m.hp / st.hp, m.hp / st.hp < .3 ? 'rd1' : 'gn2'); text(R(m.hp) + '', X + bw + 4, Y - 3); bar(X, Y + 7, bw, 2, m.jp / st.jp, 'bl2'); if (!small) { text(R(m.jp) + '', X + bw + 4, Y + 5, 'bl2'); text(`ATK ${st.atk} MAG ${st.mag} DEF ${st.def} SPD ${st.spd}`, X, y + 34, 'gy1'); } }
function tParty(l, x, y, w, h) { S.party.forEach((m, i) => heroRow(l, m, x, y + i * 49, w)); const lo = h > 162, cx = lo ? x + 2 : x + w - 40, cy = lo ? y + 152 : y + 1; icon('koin', cx, cy); text(S.coin, cx + 14, cy + 2, 'yl2'); const sl = S.f.seal || 0; for (let i = 0; i < 3; i++) icon('water', lo ? x + w - 40 + i * 13 : cx + i * 13, lo ? cy : cy + 16, i < sl ? {} : { tint: 'ink2' }); }
function listItems(f) { return Object.entries(S.bag).filter(([k, n]) => n > 0 && IT[k] && f(IT[k])); }
function tBag(l, x, y, w, h, sub, set) {
  if (sub) { const it = IT[sub]; text(it.n + ' untuk siapa?', x + 2, y, 'gy1'); S.party.forEach((m, i) => heroRow(l, m, x, y + 12 + i * 27, w, () => { if (useItem(sub, m)) { AU.sfx('heal'); if (!S.bag[sub]) set(null); } else AU.sfx('no'); }, true)); btn(l, x, y + 14 + S.party.length * 27, 74, RH(), 'Kembali', () => { AU.sfx('back'); set(null); }, { ic: 'back', bg: 'ink2' }); return; }
  const L = listItems(i => i.t === 'use' || i.t === 'bomb' || i.t === 'key'), rh = RH(), col = w > 250 ? 2 : 1, cw = R(w / col); if (!L.length) text('Tas masih kosong.', x + 2, y + 2, 'gy1');
  L.forEach(([k, n], i) => { const it = IT[k], f = btn(l, x + (i % col) * cw, y + (i / col | 0) * rh, cw - 2, rh, it.n, () => { if (it.t === 'use') { AU.sfx('ok'); set(k); l.f = 6; } else if (it.f) { AU.sfx('ok'); it.f(); } else AU.sfx('no'); }, { ic: it.ic, r: it.t === 'key' ? '' : n }); if (f) wrap(it.d, w - 4).forEach((q, j) => text(q, x + 2, y + h - 22 + j * 11, 'gy2')); });
}
const SLOT = { w: 'Weapon', a: 'Armor', c: 'Accessory' };
function tGear(l, x, y, w, h, sub, set) {
  if (!sub) { const nr = G.touch ? 17 : 12, bl = w > 250 ? 48 : 12 + nr * 3; S.party.forEach((m, i) => { const Y = y + i * bl; text(HERO[m.id].n, x + 2, Y, 'yl2'); ['w', 'a', 'c'].forEach((s, j) => { const it = m.eq[s] && IT[m.eq[s]], wd = w > 250 ? R(w / 3) : w; btn(l, x + (w > 250 ? j * wd : 0), Y + 11 + (w > 250 ? 0 : j * nr), wd - 2, w > 250 ? RH() : nr, it ? it.n : SLOT[s] + ': kosong', () => { AU.sfx('ok'); set([m, s]); l.f = 6; }, { ic: w > 250 ? (it ? it.ic : 'lock') : null, c: it ? 'wh' : 'gy0' }); }); }); return; }
  const [m, s] = sub, now = statOf(m), rh = RH(), L = listItems(i => i.t === s && (!i.who || i.who === m.id)); text(`${HERO[m.id].n}: ganti ${SLOT[s]}`, x + 2, y, 'gy1');
  const opts = [...L.map(([k]) => k), ...(s === 'w' ? [] : [null])]; if (!L.length && s === 'w') text('Belum ada Weapon lain.', x + 2, y + 14, 'gy0'); opts.forEach((k, i) => { const it = k && IT[k], t = { ...m, eq: { ...m.eq, [s]: k } }, st = statOf(t), df = ['atk', 'mag', 'def', 'hp', 'spd'].map(q => [q, st[q] - now[q]]).filter(q => q[1]); const f = btn(l, x, y + 12 + i * rh, w - 2, rh, it ? it.n : 'Lepas', () => { AU.sfx('ok'); if (k || s !== 'w') { if (m.eq[s]) S.bag[m.eq[s]] = (S.bag[m.eq[s]] || 0) + 1; m.eq[s] = k; if (k) S.bag[k]--; const q = statOf(m); m.hp = Math.min(m.hp, q.hp); m.jp = Math.min(m.jp, q.jp); } set(null); }, { ic: it ? it.ic : null }); if (f) { let X = x + 2; df.slice(0, 4).forEach(([q, v]) => { X += text(`${q.toUpperCase()} ${v > 0 ? '+' : ''}${v}`, X, y + h - 10, v > 0 ? 'gn2' : 'rd2') + 8; }); if (it) wrap(it.d, w - 4).forEach((q, j) => text(q, x + 2, y + h - 33 + j * 11, 'gy2')); } });
  btn(l, x, y + 14 + Math.max(1, opts.length) * rh, 74, rh, 'Kembali', () => { AU.sfx('back'); set(null); }, { ic: 'back', bg: 'ink2' });
}
function tTasks(l, x, y, w, h) { const g = goal(), rh = RH(), bk = babakNow(), wd = w > 250; let Y = y; const rc = (X, Y_, W_) => btn(l, X, Y_, W_, rh, 'Cerita sejauh ini', async () => { AU.sfx('ok'); await card(recap()); }, { al: 'c', bg: 'ink2' }); if (wd) rc(x + w - 104, y, 102); text((bk ? `Babak ${bk}: ` : 'Prolog: ') + BABAK[bk][0], x + 2, Y + (wd ? 2 : 0), 'gy1'); Y += wd ? rh + 1 : 13; icon('quest', x, Y - 1); text(g.s, x + 13, Y, 'yl2'); Y += 11; wrap(g.t, w - 16).forEach(q => { text(q, x + 13, Y, 'gy2'); Y += 10; }); Y += 3; if (pro()) { if (!wd) { rc(x + 11, Y, Math.min(120, w - 14)); Y += rh + 6; } for (const [n, k] of cekList()) { if (k) for (let i = 0; i < 7; i++) box(x + 2 + i, Y + 5 + (i < 3 ? i : 4 - i) - 1, 1, 2, 'gn2'); else icon('pip0', x + 4, Y + 2); text(n, x + 16, Y + 1, k ? 'gn2' : 'wh'); Y += 13; } return; } if (!wd) { rc(x + 11, Y, Math.min(120, w - 14)); Y += rh + 5; } box(x + 2, Y, w - 4, 1, 'ink2'); Y += 4; const A = questList(), room = y + h - Y - 34, hh = Math.max(11, Math.min(rh, Math.floor(room / Math.max(1, A.length)))); if (!A.length) { text('Belum ada Side Quest. Ngobrol dulu sama tetangga di Layo.', x + 2, Y, 'gy0'); return; }
  A.forEach((q, i) => { const Q = Y + i * hh, f = l.zone(x, Q, w, hh, () => AU.sfx('move')); if (f) box(x, Q, w, hh, 'mg0'); const ty = Q + ((hh - 9) >> 1) + 1; icon(q.ic, x + 3, Q + ((hh - 11) >> 1)); text(q.n, x + 17, ty, q.done ? 'gn2' : 'wh'); text(q.done ? 'Selesai' : q.p, x + w - 4, ty, q.done ? 'gn2' : 'gy1', { al: 'r' }); if (f) wrap(q.d, w - 8).slice(0, 3).forEach((z, j) => text(z, x + 4, y + h - 31 + j * 10, 'gy2')); }); }
function tSys(l, x, y, w) { const o = S.opt, rh = RH(), row = (i, n, opts, k, cb) => { const Y = y + i * (rh + 2), bw = Math.min(38, R((w - 66) / opts.length)); text(n, x + 2, Y + ((rh - 9) >> 1) + 1, 'gy2'); opts.forEach(([v, t], j) => btn(l, x + 64 + j * bw, Y, bw - 2, rh, t, () => { o[k] = v; AU.sfx('ok'); cb && cb(); }, { al: 'c', bg: o[k] === v ? 'mg1' : 'ink2' })); }; const vol = () => AU.vol(o.m, o.s);
  row(0, 'Musik', [[0, 'Mati'], [.5, 'Pelan'], [1, 'Penuh']], 'm', vol); row(1, 'Suara', [[0, 'Mati'], [.5, 'Pelan'], [1, 'Penuh']], 's', vol); row(2, 'Timing', [['normal', 'Biasa'], ['easy', 'Mudah'], ['auto', 'Auto']], 'tap'); row(3, 'Teks', [[1, 'Pelan'], [2, 'Biasa'], [3, 'Cepat']], 'text'); row(4, 'Mini map', [[1, 'Nyala'], [0, 'Mati']], 'map');
  if (!G.touch) { let X = x + 2; const Z = y + 5 * (rh + 2) + rh + 12; for (const [k, s] of [['Panah', 'jalan'], ['Z', 'bicara'], ['X', 'Tas'], ['M', 'Peta']]) { X += cap(k, X, Z) + 4; X += text(s, X, Z + 1, 'gy2') + 9; } }
  const Y = y + 5 * (rh + 2) + 4; btn(l, x, Y, 60, rh, 'Save', async () => { AU.sfx('save'); await save(); toast(CLOUD.db ? 'Tersimpan di akunmu' : 'Tersimpan di browser ini', 'kertas'); }, { al: 'c', bg: 'ink2' }); btn(l, x + 64, Y, 76, rh, 'Ke judul', async () => { await save(); l.close(); toTitle(); }, { al: 'c', bg: 'ink2' }); }
function useItem(k, m) { const it = IT[k], st = statOf(m); if (!S.bag[k]) return false; if (it.rev) { if (m.hp > 0) return false; m.hp = R(st.hp * .5); } else { if (m.hp <= 0) return false; if (it.hp && m.hp >= st.hp && !it.jp) return false; if (it.jp && !it.hp && m.jp >= st.jp) return false; if (it.cure && !it.hp && !it.jp) return false; const T = it.all ? S.party.filter(q => q.hp > 0) : [m]; for (const q of T) { const s2 = statOf(q); q.hp = Math.min(s2.hp, q.hp + (it.hp || 0)); q.jp = Math.min(s2.jp, q.jp + (it.jp || 0)); } } S.bag[k]--; return true; }
// ---- toko ----
function shop_(title, stock) { return new Promise(done => { const l = new Layer({ cls: 'shop', draw() { const rh = RH(), L = stock.filter(k => { const i = IT[k]; return !i.who || S.party.some(m => m.id === i.who); }), col = 22 + (L.length + 1) * rh + 40 > VH - 6 ? 2 : 1, rows = Math.ceil(L.length / col), w = Math.min(VW - 6, col === 2 ? 320 : 290), cw = R((w - 10) / col), h = Math.min(VH - 6, 22 + (rows + 1) * rh + 40), x = R((VW - w) / 2), y = R((VH - h) / 2); panel(x, y, w, h); mat(x + 4, y + 3, w - 8); text(title, x + 8, y + 9, 'yl2'); icon('koin', x + w - 52, y + 7); text(S.coin, x + w - 38, y + 9, 'yl2');
  L.forEach((k, i) => { const it = IT[k], own = (S.bag[k] || 0) + S.party.filter(m => Object.values(m.eq).includes(k)).length, f = btn(l, x + 5 + (i % col) * cw, y + 21 + (i / col | 0) * rh, cw - (col - 1) * 2, rh, it.n, () => { if (S.coin < it.price) { AU.sfx('no'); toast('Koinmu kurang', 'koin', 1.4); return; } S.coin -= it.price; give(k, 1, true); AU.sfx('coin'); }, { ic: it.ic, r: it.price, two: G.touch, off: false, c: S.coin < it.price ? 'gy0' : 'wh' }); if (f) { const sx = ['atk', 'mag', 'def', 'hp', 'spd'].filter(q => it.t !== 'use' && it.t !== 'bomb' && it[q]).map(q => `${q.toUpperCase()} +${it[q]}`).join(' '); (sx ? [sx + (it.who ? ` (${HERO[it.who].n})` : ''), it.d] : wrap(it.d, w - 60).slice(0, 2)).forEach((q, j) => text(q, x + 8, y + h - 26 + j * 11, 'gy2')); text('Punya ' + own, x + w - 8, y + h - 26, 'gy1', { al: 'r' }); } });
  btn(l, x + 5, y + 22 + rows * rh, 74, rh, 'Keluar', () => { AU.sfx('back'); l.close(); done(); }, { ic: 'back', bg: 'ink2' }); }, back() { l.close(); done(); } }); }); }
// ---- barang baru: yang langka atau barang quest dipamerkan dulu di layar ----
const kelas = k => { const i = IT[k]; return !i || !SPR['b_' + k] ? 0 : i.t === 'key' ? 1 : i.t === 'use' || i.t === 'bomb' ? 0 : i.price ? 3 : 2; }; // 1 quest, 2 langka, 3 Equip biasa
const KLS = [null, ['Barang Quest', 'bl2', ['bl1', 'bl0'], 'quest'], ['Barang Langka', 'gold', ['yl1', 'yl0'], 'langka'], ['Equip baru', 'wh', ['gy0', 'ink2'], 'item']];
const statLine = it => ['atk', 'mag', 'def', 'hp', 'jp', 'spd'].filter(q => it[q]).map(q => `${q === 'jp' ? 'MP' : q.toUpperCase()} +${it[q]}`).join('  ') + (it.who ? `  (${HERO[it.who].n})` : '');
function dapat(k, n = 1) { const p = (SHOWP || Promise.resolve()).then(() => pamer(k, n)); SHOWP = p; p.then(() => { if (SHOWP === p) SHOWP = null; }); return p; }
function pamer(k, n) {
  const it = IT[k], [lab, col, ray, sf] = KLS[kelas(k)], key = 'b_' + k; live.textContent = `${lab}: ${it.n}. ${it.d}`; AU.sfx(sf); return new Promise(done => {
    const l = new Layer({ cls: 'pamer', draw() {
      const t = l.t, a = Math.min(1, t / .22), cx = R(VW / 2), cy = R(VH * (wide() ? .36 : .38)), up = t < .5 ? R((1 - ease.out(t / .5)) * 60) : 0, bob = t > .5 ? R(Math.sin((t - .5) * 2.6) * 2) : 0; ctx.globalAlpha = .78 * a; box(0, 0, VW, VH, 'ink'); ctx.globalAlpha = 1;
      const R1 = Math.min(1, Math.max(0, (t - .18) / .35)) * Math.min(88, VW * .44); for (let i = 0; i < 12; i++) { const g = i / 12 * 6.2832 + t * .45; for (let q = 20; q < R1; q += 2) { const w = 1 + (q >> 4), x = cx + Math.cos(g) * q, y = cy + Math.sin(g) * q * .92; box(x - w / 2, y - w / 2, w, w, ray[i % 2]); } }
      if (t > .2) for (let i = 0; i < 9; i++) { const f = (t * .7 + i * .37) % 1, g = i * 2.4 + (t * .2), q = 26 + f * 34, x = cx + Math.cos(g) * q, y = cy + Math.sin(g) * q; if (f < .8) { box(x, y - 1, 1, 3, f < .5 ? 'wh' : col); box(x - 1, y, 3, 1, f < .5 ? 'wh' : col); } }
      const f = SPR[key]; spr(key, cx, cy + up + bob, t > .46 && t < .56 ? { tint: 'wh' } : {}); if (t < .42) return; const w = Math.min(VW - 14, 214), D = wrap(it.d, w - 20), st = it.t === 'key' ? '' : statLine(it), h = 32 + D.length * 11 + (st ? 13 : 0), x = R((VW - w) / 2), y = R(cy + 44); panel(x, y, w, h, { b: col }); const lw = tw_(lab) + 14; panel(x + (w - lw) / 2, y - 7, lw, 14, { b: col, f: 'mg0' }); text(lab, VW / 2, y - 4, col, { al: 'c' }); text(it.n + (n > 1 ? ' x' + n : ''), VW / 2, y + 12, 'yl2', { al: 'c' }); D.forEach((q, i) => text(q, VW / 2, y + 25 + i * 11, 'gy2', { al: 'c' })); if (st) text(st, VW / 2, y + 27 + D.length * 11, 'gn2', { al: 'c' }); if (t > .9) spr('i_more', VW / 2, y + h - 3 + (G.t * 3 % 2 | 0));
    }, key(q) { if (l.t > .75 && (q === 'ok' || q === 'back')) { AU.sfx('ok'); l.close(); done(); } }, tap() { l.key('ok'); return true; } });
  });
}
function give(k, n = 1, quiet) { if (k === 'coin') { S.coin += n; if (!quiet) toast(`Dapat ${n} koin`, 'koin'); return Promise.resolve(); } S.bag[k] = (S.bag[k] || 0) + n; if (quiet) return Promise.resolve(); if (kelas(k)) return dapat(k, n); AU.sfx('item'); toast('Dapat ' + IT[k].n + (n > 1 ? ' x' + n : ''), IT[k].ic); return Promise.resolve(); }
