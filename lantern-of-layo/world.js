// Dunia: peta, musim, pemain, perahu, penduduk, penanda musuh
'use strict';
const W = { id: null, lock: 0, ents: [], cam: { x: 0, y: 0, to: null }, turn: null, trail: [], birds: [], rain: [], lbl: 0 };
const P = { x: 0, y: 0, dir: 'd', walk: 0, boat: false, inv: 0, spd: 80 };
const INP = { x: 0, y: 0, k: new Set() };
const isOut = () => MAPS[W.id].out;
function decode(m) { if (m.g) return m.g; const g = new Uint8Array((m.w / 8) * (m.h / 8)); let i = 0; for (const r of m.col.split(',')) { const n = parseInt(r.slice(1), 36); g.fill(+r[0], i, i + n); i += n; } return m.g = g; }
const RUMPUT = {}; function rumput(id) { if (RUMPUT[id]) return RUMPUT[id]; const L = [], a = ASC[id]; if (!a || !MAPS[id].out) return RUMPUT[id] = L; const h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }; a.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '.' && h(x, y, 1) < .16) for (let i = 0; i < 1 + h(x, y, 2) * 2.4; i++) { const X = x * 16 + 3 + h(x, y, 5 + i) * 10, Y = y * 16 + 6 + h(x, y, 9 + i) * 9; if (!MAPS[id].obj.some(o => Math.abs(o[1] - X) < 9 && Math.abs(o[2] - Y) < 7)) L.push([R(X), R(Y)]); } }); return RUMPUT[id] = L; }
function enter(id) {
  if (W.id && W.seen) seenSave(); W.dry = []; W.lit = 99;
  const m = MAPS[id], d = WORLD[id]; decode(m); W.id = id; W.m = m; W.d = d; if (d.sea !== undefined) SEA = d.sea; else SEA = S.sea; W.solid = []; W.posts = []; W.lamps = []; W.obj = [];
  for (const [n, x, y] of m.obj) { const s = SOLID[n]; if (s) W.solid.push([x - s[0] / 2, y - s[1], s[0], s[1], n]); if (n === 'wpost') W.posts.push({ x, y }); if (n === 'lamp' || n === 'lampin') W.lamps.push({ x, y }); W.obj.push({ n, x, y }); }
  W.ents = []; for (const e of d.npcs || []) W.ents.push({ ...e, kind: 'npc', x: e.x * 16, y: e.y * 16, hx: e.x * 16, hy: e.y * 16, dir: e.dir || 'd', walk: 0, tm: rnd(3) });
  for (const [i, x, y, it, n] of d.baskets || []) W.ents.push({ kind: 'basket', id: i, x: x * 16, y: y * 16, it, n: n || 1 });
  for (const f of d.foes || []) W.ents.push({ kind: 'foe', ...f, x: f.x * 16, y: f.y * 16, hx: f.x * 16, hy: f.y * 16, tm: rnd(2), dx: 0, dy: 0 });
  W.rum = rumput(id); aturSkala(); W.jl = null; W.tuntun = 5; seenLoad(id); W.birds = []; if (m.out && id !== 'talang') for (let i = 0; i < 7; i++) W.birds.push({ x: rnd(m.w), y: rnd(m.h * .3, m.h), fly: 0, vx: 0, vy: 0 }); G.parts.length = 0; W.lbl = 2.6; AU.music(d.music); AU.amb(m.out ? 'out' : null);
}
const code = (x, y) => { const m = W.m, X = x >> 3, Y = y >> 3, cw = m.w / 8; return X < 0 || Y < 0 || X >= cw || Y >= m.h / 8 ? 1 : m.g[Y * cw + X]; };
const okCode = (c, boat = S.f.boat) => c === 0 ? true : c === 1 ? false : c === 2 ? SEA === 1 || boat : c === 3 ? SEA === 0 && boat : c === 4 ? SEA === 1 : c === 5 ? SEA === 0 && boat : c === 6 ? SEA === 1 : SEA === 0;
function free(x, y, self, boat) { for (const [a, b] of [[-5, -4], [5, -4], [-5, 1], [5, 1]]) if (!okCode(code(R(x + a), R(y + b)), boat)) return false; for (const s of W.solid) if (x + 5 > s[0] && x - 5 < s[0] + s[2] && y + 1 > s[1] && y - 4 < s[1] + s[3]) return false; for (const e of W.ents) if (e.dorong) { if (e !== self && (!e.if || e.if()) && Math.abs(e.x - x) < 12 && y + 1 > e.y - 12 && y - 4 < e.y) return false; } else if (e !== self && (e.kind === 'npc' && (!e.if || e.if()) || e.kind === 'basket') && !e.soft) { const r = e.rx || 9; if (Math.abs(e.x - x) < r && Math.abs(e.y - y) < 7) return false; } if (self && self !== P && Math.abs(P.x - x) < 11 && Math.abs(P.y - y) < 8) return false; return true; }
function place(x, y, dir) { P.x = x * 16; P.y = y * 16; if (dir) P.dir = dir; P.walk = 0; W.trail = []; P.boat = SEA === 0 && [2, 3, 5].includes(code(P.x, P.y - 2)); snapCam(); }
// simpanan lama bisa menunjuk tempat yang sekarang ada bangunannya: geser ke titik bebas terdekat
function unstick() { if (free(P.x, P.y, P)) return; for (let r = 4; r < 160; r += 4) for (let a = 0; a < 6.28; a += .4) { const x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (free(x, y, P)) { P.x = x; P.y = y; P.boat = SEA === 0 && [2, 3, 5].includes(code(R(P.x), R(P.y - 2))); W.trail = []; snapCam(); return; } } }
// airnya berubah waktu pemain berdiri di tempat yang jadi tidak bisa diinjak: pindah sendiri ke pinggir
async function menepi() { if (free(P.x, P.y, P)) return; const a = { x: P.x, y: P.y }; unstick(); const b = { x: P.x, y: P.y }; AU.sfx('splash'); await tw(420, k => { P.x = lerp(a.x, b.x, k); P.y = lerp(a.y, b.y, k) - Math.sin(k * 3.14) * 8; }, ease.io); P.x = b.x; P.y = b.y; W.trail = []; }
const camGoal = () => { const m = W.m, t = W.cam.to || P, w = zw(), h = zh(), l = topL(), y0 = l && l.cls === 'say' && h < 190 && !l.atas ? 15 : 0, x = t.x - w / 2, y = t.y - 10 + y0 - h / 2; return [m.w <= w ? (m.w - w) / 2 : clamp(x, 0, m.w - w), m.h <= h ? (m.h - h) / 2 : clamp(y, 0, m.h - h + (y0 && m.h > h ? 12 : 0))]; };
function snapCam() { [W.cam.x, W.cam.y] = camGoal(); }
const panTo = async (x, y, ms = 700) => { const a = { ...(W.cam.to || { x: P.x, y: P.y }) }; W.cam.to = { ...a }; await tw(ms, k => { W.cam.to.x = lerp(a.x, x * 16, k); W.cam.to.y = lerp(a.y, y * 16, k); }, ease.io); }; const panBack = async (ms = 500) => { if (!W.cam.to) return; const a = { ...W.cam.to }; await tw(ms, k => { W.cam.to.x = lerp(a.x, P.x, k); W.cam.to.y = lerp(a.y, P.y, k); }, ease.io); W.cam.to = null; };
function axis() { let x = INP.x, y = INP.y; const k = INP.k; if (k.has('left')) x--; if (k.has('right')) x++; if (k.has('up')) y--; if (k.has('down')) y++; const m = Math.hypot(x, y); return m > 1 ? [x / m, y / m] : [x, y]; }
// pintu keluar ruangan: seluruh lebar lubangnya bisa dipakai, juga kalau jalannya menyerempet kusen
const ambang = () => (W.d.exits || []).find(e => e.pt && e.pt[2] !== 'u' && !(e.if && !e.if()) && Math.abs(P.x - e.pt[0] * 16) < 25 && P.y > e.pt[1] * 16 - 9 && P.y < e.pt[1] * 16 + 16);
const dirOf = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : (y > 0 ? 'd' : 'u');
function stepWorld(dt) {
  P.inv = Math.max(0, P.inv - dt); W.lbl = Math.max(0, W.lbl - dt); const busy = W.lock || UI.L.length || W.turn;
  if (!busy) {
    const [ax, ay] = axis(), mv = Math.hypot(ax, ay) > .2;
    if (mv) { const v = P.spd * (P.boat ? S.f.kencang ? 1.75 : 1.25 : 1) * dt, nx = P.x + ax * v, ny = P.y + ay * v; let ok = false; P.dir = dirOf(ax, ay); if (ax && free(nx, P.y, P)) { P.x = nx; ok = true; } if (ay && free(P.x, ny, P)) { P.y = ny; ok = true; }
      if (!ok || (Math.abs(ax) < .25 || Math.abs(ay) < .25) && !(ax && ay)) { if (!ok) { const s = v * .8; if (Math.abs(ax) > Math.abs(ay)) { for (const q of [-7, 7]) if (free(nx, P.y + q, P) && free(P.x, P.y + Math.sign(q) * s, P)) { P.y += Math.sign(q) * s; ok = true; break; } } else for (const q of [-7, 7]) if (free(P.x + q, ny, P) && free(P.x + Math.sign(q) * s, P.y, P)) { P.x += Math.sign(q) * s; ok = true; break; } } }
      if (!ok && W.lock === 0) { const e = ay > .35 && ambang(); if (e) { doExit(e); return; } dorong(ax, ay, dt); } else P.dr = 0;
      if (ok) { const o = P.walk; P.walk += dt * (P.boat ? 3 : 7.5); if (Math.floor(o / 2) !== Math.floor(P.walk / 2)) { if (P.boat) { AU.sfx('row'); part({ x: P.x + rnd(-14, 14), y: P.y + 2, vx: rnd(-8, 8), vy: 4, life: .5, c: 'wa3', s: 2, h: 1 }); } else { AU.sfx(isOut() ? 'step' : 'wood'); if (isOut()) for (let i = 0; i < 2; i++) part(SEA ? { x: P.x + rnd(-3, 3), y: P.y, vx: -ax * 9 + rnd(-6, 6), vy: -rnd(3, 9), life: rnd(.25, .45), c: i ? 'pt2' : 'mu3', s: 2 } : { x: P.x + rnd(-3, 3), y: P.y, vx: rnd(-16, 16), vy: -rnd(12, 24), g: 120, life: .28, c: 'wa3', s: 1 }); } } } else P.walk = 0;
      const c = code(R(P.x), R(P.y - 2)), was = P.boat; P.boat = SEA === 0 && [2, 3, 5].includes(c); if (was !== P.boat) { AU.sfx(P.boat ? 'splash' : 'wood'); W.trail = []; }
      const l = W.trail[0]; if (!l || Math.hypot(l[0] - P.x, l[1] - P.y) > 2) { W.trail.unshift([P.x, P.y, P.dir]); if (W.trail.length > 30) W.trail.pop(); }
    } else P.walk = 0;
    pantau(dt);
    for (const e of W.d.exits || []) if (W.lock) break; else if (!(e.if && !e.if()) && P.x >= e.r[0] * 16 && P.x < e.r[2] * 16 && P.y >= e.r[1] * 16 && P.y < e.r[3] * 16) { doExit(e); break; }
  } seenStep(); if (!W.lock) P.still = busy || P.walk ? 0 : (P.still || 0) + dt; W.tuntun = Math.max(0, (W.tuntun || 0) - (busy ? 0 : dt)); asapDunia(dt);
  for (const e of W.ents) { if (e.kind === 'npc' && !(e.if && !e.if())) stepNpc(e, dt, busy); if (e.kind === 'foe') stepFoe(e, dt, busy); }
  for (const b of W.birds) { if (!b.fly && Math.hypot(b.x - P.x, b.y - P.y) < 46) { b.fly = .01; b.vx = (b.x > P.x ? 1 : -1) * rnd(50, 80); b.vy = -rnd(30, 50); } if (b.fly) { b.fly += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.fly > 6) { b.fly = 0; b.x = rnd(W.m.w); b.y = rnd(W.m.h * .3, W.m.h); } } }
  const g = camGoal(), c = W.cam, k = 1 - Math.exp(-dt * (c.to ? 30 : 9)); c.x = lerp(c.x, g[0], k); c.y = lerp(c.y, g[1], k); if (Math.abs(c.x - g[0]) < .04) c.x = g[0]; if (Math.abs(c.y - g[1]) < .04) c.y = g[1];
}
function asapDunia(dt) { if (!W.id || (W.asp = (W.asp || 0) - dt) > 0) return; W.asp = .42; const w = zw(), h = zh(); for (const o of W.obj) { const a = ASAP[o.n]; if (a && Math.abs(o.x - W.cam.x - w / 2) < w && Math.abs(o.y - W.cam.y - h / 2) < h) part({ x: o.x + a[0] + rnd(-1, 1), y: o.y + a[1], vx: 3 + rnd(3), vy: -rnd(9, 14), life: rnd(1.3, 2.2), spr: 'puff', wob: 2, ph: rnd(6) }); } }
function stepNpc(e, dt, busy) { if (e.go) { const [x, y] = e.go, d = Math.hypot(x - e.x, y - e.y), v = (e.v || 52) * dt; if (d < v + .5) { e.x = x; e.y = y; e.go = null; e.walk = 0; e.done && e.done(); } else { e.x += (x - e.x) / d * v; e.y += (y - e.y) / d * v; e.dir = dirOf(x - e.x, y - e.y); e.walk += dt * 7; } return; } if (!e.wander || busy) { e.walk = 0; return; } e.tm -= dt; if (e.tm < 0) { e.tm = rnd(1, 3.4); e.mv = Math.random() < .5 ? pick([[1, 0], [-1, 0], [0, 1], [0, -1]]) : null; } if (e.mv) { const x = e.x + e.mv[0] * 22 * dt, y = e.y + e.mv[1] * 22 * dt; e.dir = dirOf(...e.mv); if (Math.hypot(x - e.hx, y - e.hy) < e.wander * 16 && free(x, y, e, false)) { e.x = x; e.y = y; e.walk += dt * 5; } else { e.mv = null; e.walk = 0; } } else e.walk = 0; }
const walkTo = (e, x, y, v) => new Promise(r => { e.go = [x * 16, y * 16]; e.v = v; e.done = r; });
const foeOn = e => S.st >= 0 && !S.gone[W.id + e.id] && (!e.hab || (e.hab === 'wet' ? 0 : 1) === SEA) && (!e.if || e.if());
function stepFoe(e, dt, busy) { if (!foeOn(e) || busy) return; e.stun = Math.max(0, (e.stun || 0) - dt); if (e.stun) return; const d = Math.hypot(P.x - e.x, P.y - e.y); if (d < 11 && !P.inv) { meet(e); return; } const ch = d < 62 && !P.inv && Math.hypot(e.x - e.hx, e.y - e.hy) < 90; if (ch) { if (!e.al) { e.al = 1; AU.sfx('alert'); } const v = 47 * dt; go(e, (P.x - e.x) / d * v, (P.y - e.y) / d * v); } else { e.al = 0; e.tm -= dt; if (e.tm < 0) { e.tm = rnd(.8, 2.4); const a = rnd(6.28); [e.dx, e.dy] = Math.random() < .6 ? [Math.cos(a), Math.sin(a)] : [0, 0]; if (Math.hypot(e.x - e.hx, e.y - e.hy) > 40) { const q = Math.hypot(e.hx - e.x, e.hy - e.y); e.dx = (e.hx - e.x) / q; e.dy = (e.hy - e.y) / q; } } go(e, e.dx * 18 * dt, e.dy * 18 * dt); } }
function go(e, dx, dy) { const F = (x, y) => { const c = code(R(x), R(y)); if (e.hab === 'wet') return c === 2 || c === 3 || c === 5; return c === 0 || (SEA === 1 ? c === 2 || c === 4 || c === 6 : false); }; if (F(e.x + dx, e.y)) e.x += dx; else e.dx *= -1; if (F(e.x, e.y + dy)) e.y += dy; else e.dy *= -1; }
async function meet(e) { W.lock++; e.stun = 3; const r = await battle(e.g, { bg: W.d.bg }); if (r === 'win') S.gone[W.id + e.id] = 1; P.inv = 2.2; if (r === 'lose') await wakeUp(); W.lock--; }
async function wakeUp() { const l = S.lamp || ['layo', 34.5, 13.5, 'd']; healAll(); if (l[4] === 0 || l[4] === 1) S.sea = l[4]; enter(l[0]); place(l[1], l[2], 'd'); unstick(); await fade(false); await say(null, 'Kamu terbangun di tempat aman. HP dan MP pulih. Coba lagi kalau sudah siap.'); await petunjukKalah(B.kalah); B.kalah = null; }
// kalah dari boss: kasih tahu kelemahannya, bukan cuma suruh coba lagi
async function petunjukKalah(id) { const e = id && EN[id]; if (!e || !e.boss) return; const A = [`${e.n} lemah terhadap ${e.wk.map(k => EL[k].n).join(' dan ')}.`]; if (e.hab && S.f.turn) A.push(`Pakai Turn waktu airnya ${e.hab === 'wet' ? 'naik' : 'surut'}, dia langsung Break.`); await say(null, A.join(' ')); if (e.ai.some(q => ES[q[1]].charge)) await say(null, 'Kalau dia ancang-ancang, pakai Guard semua. Itu pukulan terberatnya.'); if ((S.kl || {})[id]) await say(null, 'Lukanya juga belum sembuh. Kalau kamu balik sekarang, dia sedikit lebih lemah.'); for (const k of e.wk) if (!known(id).includes(k)) known(id).push(k); }
const healAll = () => S.party.forEach(m => { const s = statOf(m); m.hp = s.hp; m.jp = s.jp; });
async function doExit(e) { if (e.block) { const b = e.block(); if (b) { W.lock++; P.x -= Math.sign(axis()[0]) * 8; P.y -= Math.sign(axis()[1]) * 8; if (!free(P.x, P.y, P)) { P.x = (W.trail[6] || W.trail[W.trail.length - 1] || [P.x])[0]; P.y = (W.trail[6] || W.trail[W.trail.length - 1] || [0, P.y])[1]; } await b(); W.lock--; return; } } await travel(...e.to); }
async function travel(id, x, y, dir) { W.lock++; AU.sfx('door'); await fade(true, 260); for (const k in S.gone) if (k.startsWith(id)) delete S.gone[k]; enter(id); place(x, y, dir); P.inv = 1; if (S.st >= 0 && (!S.lamp || S.lamp[0] !== id)) S.lamp = [id, x, y, dir, S.sea]; if (W.d.on) W.d.on(); save(); await fade(false, 260); W.lock--; if (W.d.enter) await cut(W.d.enter); }
async function cut(f) { W.lock++; try { await f(); } catch (e) { console.error(e); } W.lock--; }
// ---- balik musim ----
async function turnWater(x, y, to = 1 - SEA, ms = 1100) { AU.sfx(to ? 'drain' : 'flood'); const from = SEA, o = { x, y, r: 0, to }; W.turn = o; const mx = Math.hypot(VW, VH) * 1.05; await tw(ms, k => { o.r = R(mx * k); }, ease.io); W.turn = null; SEA = to; if (W.d.sea === undefined) S.sea = to; P.boat = SEA === 0 && [2, 3, 5].includes(code(P.x, P.y - 2)); AU.music(W.d.music); for (const e of W.ents) if (e.kind === 'foe') { e.x = e.hx; e.y = e.hy; } }
// ---- interaksi ----
// ikon petunjuk mengikuti bendanya: orang = obrolan, pintu = masuk, papan = kaca pembesar, barang = tangan
const hint = e => e.kind === 'npc' ? e.ic || 'talk' : e.kind === 'post' ? 'turn' : e.kind === 'lamp' ? 'light' : e.kind === 'use' ? e.u.ic || (e.u.to ? 'enter' : 'look') : 'hand';
function near() { let b = null, bd = 24; const f = { u: [0, -10], d: [0, 10], l: [-11, -2], r: [11, -2] }[P.dir], X = P.x + f[0], Y = P.y + f[1]; const t = (o, x, y, rr = 0) => { const d = Math.hypot(x - X, y - Y) - rr; if (d < bd) { bd = d; b = o; } };
  for (const e of W.ents) if (e.kind === 'npc' && (!e.if || e.if()) && e.talk || e.kind === 'basket' && !S.o[e.id]) t(e, e.x, e.y, e.kind === 'npc' ? (e.rx ? e.rx - 8 : 4) : 0); for (const p of W.posts) t({ kind: 'post', ...p }, p.x, p.y); for (const p of W.lamps) t({ kind: 'lamp', ...p }, p.x, p.y); for (const u of W.d.use || []) if (!u.if || u.if()) t({ kind: 'use', x: u.x * 16, y: u.y * 16, u }, u.x * 16, u.y * 16, u.r || 0); return b; }
async function interact() {
  const e = near(); if (!e || W.lock || W.turn) return; if (e.kind === 'npc') { const d = dirOf(P.x - e.x, P.y - e.y); if (!e.fix) e.dir = d; P.dir = dirOf(e.x - P.x, e.y - P.y); const hk = hookOf(e); await cut(() => hk && hk.f && !(e.mark && e.mark() === 2 && hk.m !== 2) ? hk.f(e) : e.talk(e)); if (!e.fix && e.dir0) e.dir = e.dir0; }
  else if (e.kind === 'basket') { S.o[e.id] = 1; AU.sfx('chest'); burst(e.x, e.y - 10, 8, ['yl2', 'mg1'], { v: 40, up: 30 }); if (IT[e.it]) await wait(kelas(e.it) ? 220 : 0); await give(e.it, e.n); }
  else if (e.kind === 'use') await cut(e.u.f);
  else if (e.kind === 'lamp') { if (S.st < -2 && !S.f.nyala) { await cut(() => tell(S.f.malam ? 'Lampunya belum nyala. Biasanya menunggu lampu di makam dulu.' : 'Lampu kampung. Nanti magrib baru dinyalakan.')); return; } healAll(); reveal(e.x / 16, e.y / 16, 13); S.lamp = [W.id, P.x / 16, P.y / 16, 'd', S.sea]; AU.sfx('heal'); for (let i = 0; i < 12; i++) part({ x: e.x + rnd(-6, 6), y: e.y - 26, vy: -rnd(8, 26), life: rnd(.4, .9), c: pick(['gold', 'or1', 'wh']) }); save(); toast(has('peta') ? 'HP dan MP penuh, game tersimpan. Peta sekitar lampu terbuka.' : 'Istirahat sebentar. HP dan MP penuh, game tersimpan.', 'light', 2.4); }
  else if (e.kind === 'post') { if (!S.f.turn) { await cut(() => tell(S.st < 0 ? '~Tiang belang, penanda tinggi air. Tahun ini airnya hampir sampai garis paling atas.' : '~Tiang belang, penanda tinggi banjir tiap tahun. Lenteramu belum bereaksi di sini.')); return; } if (W.d.sea !== undefined && W.d.noTurn) return; await cut(async () => { P.dir = dirOf(e.x - P.x, e.y - P.y); AU.sfx('light'); await wait(160); await turnWater(e.x - R(W.cam.x), e.y - 18 - R(W.cam.y)); await menepi(); if (W.d.turned) W.d.turned(); }); }
}
// ---- gambar ----
let KS = 0; const camXY = () => { const k = KS || SC; return [R(W.cam.x * k) / k + G.sx, R(W.cam.y * k) / k + G.sy]; }; // kamera di grid piksel layar
const inWorld = f => { SUB = true; try { f(...camXY()); } finally { SUB = false; } };
// pemain dan teman: dibulatkan terhadap kamera, bukan sendiri-sendiri, jadi tidak pernah berebut pembulatan
const rel = (x, y, cx, cy) => [snap(x - W.cam.x) + snap(W.cam.x) - cx, snap(y - W.cam.y) + snap(W.cam.y) - cy];
function trailAt(d) { let x = P.x, y = P.y, dir = P.dir; for (const q of W.trail) { const l = Math.hypot(q[0] - x, q[1] - y); if (l >= d) { const k = l ? d / l : 0; return [x + (q[0] - x) * k, y + (q[1] - y) * k, q[2]]; } d -= l; [x, y, dir] = q; } return null; }
function drawMap(se) { SUB = true; NT = LIT || dim(); try { drawMap_(se); } finally { SUB = false; NT = 0; } }
let LIT = 0; // palet untuk bagian yang kena cahaya lampu: 3 tengah, 4 terang, 5 kabut tersibak, -1 palet biasa
const dim = () => W.nt !== undefined ? W.nt : isNight() ? 1 : W.d.dim ? W.d.dim() : 0;
// kedip api: pelan dan tidak beraturan, paling jauh 1 piksel
const kedip = (s = 0) => { const v = Math.sin(G.t * 7.3 + s) + Math.sin(G.t * 11.9 + s * 2.1) + Math.sin(G.t * 3.1 + s); return v > 1.7 ? 1 : v < -1.9 ? -1 : 0; };
// Lampu di tempat gelap: tiga anak tangga (gelap, tengah, terang hangat), tiap sambungan berupa titik beraturan
function lampLight() {
  const d = dim(); if (!d) return; const L = []; if (isNight()) { if (!S.f.nyala) return; W.lamps.forEach((q, i) => { if (i < W.lit) L.push([q.x, q.y - 6, 40, i]); }); L.push([544, 66, 58, 9]); } else { L.push([P.x, P.y - 8, d === 2 ? 54 : 50, 0]); for (const q of W.d.lights ? W.d.lights() : []) L.push([q[0] * 16, q[1] * 16 - 8, q[2] * 1.1, q[0]]); }
  const [cx, cy] = camXY(); terang(L.map(([x, y, r, s]) => [x - cx, y - cy, r, s]), d, () => drawMap(SEA));
}
// V: titik cahaya di layar [x, y, jari-jari, benih kedip]. f menggambar ulang adegannya, paletnya dibaca dari LIT
function terang(V, d, f) {
  V = V.map(([x, y, r, s]) => [x, y, r + kedip(s || 0)]).filter(([x, y, r]) => x > -r * 1.4 && y > -r * 1.4 && x < VW + r * 1.4 && y < VH + r * 1.4); if (!V.length) return;
  const x0 = clamp(Math.floor(Math.min(...V.map(q => q[0] - q[2] * 1.4))), 0, VW), y0 = clamp(Math.floor(Math.min(...V.map(q => q[1] - q[2] * 1.2))), 0, VH), x1 = clamp(Math.ceil(Math.max(...V.map(q => q[0] + q[2] * 1.4))), 0, VW), y1 = clamp(Math.ceil(Math.max(...V.map(q => q[1] + q[2] * 1.2))), 0, VH), w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return;
  // lapisan lampu digambar di kisi yang lebih kasar (kisi() petak per piksel gambar), lalu dibesarkan sekali saja. Hasilnya sama, kerjanya seperempat
  const main = ctx, besar = SC, s = kisi(SC), [O, A, M] = [0, 1, 2].map(i => lapis(i, VW * s, VH * s)), siap = c => { const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.setTransform(s, 0, 0, s, 0, 0); return q; }, salin = (c, k) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, x0 * s, y0 * s, w * s, h * s, x0 * k, y0 * k, w * k, h * k); ctx.restore(); };
  try { SC = s; for (const [c, nt, a, b] of d === 1 ? [[O, 3, .95, 1.32], [A, 4, .5, .82]] : [[O, 5, 1, 1.35], [A, -1, .62, .95]]) {
    ctx = siap(M); ctx.clearRect(x0, y0, w, h); SUB = true; for (const [x, y, r] of V) tempelT(cakram(R(r * a), R(r * b), '#fff'), x, y); SUB = false;
    ctx = siap(c); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); LIT = nt; f(); LIT = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(M, 0, 0); ctx.restore(); ctx.globalCompositeOperation = 'source-over';
  } ctx = siap(O); salin(A, s); ctx = main; salin(O, besar); } finally { ctx = main; SC = besar; LIT = 0; SUB = false; }
}
const isNight = () => !!S.f.malam && W.id === 'layo' && S.st < 0;
// benda yang rata dengan lantai, dan benda yang berubah mengikuti cerita
const DATAR = new Set(['mat', 'tikar', 'tikars', 'saf', 'keset', 'lubang', 'tulisan', 'sandal', 'jambana', 'jambanb']), UBAH = {};
// titik terang tiap benda, relatif kakinya: [x, y, jari-jari]. Waktu mendung titik ini memberi cahaya hangat ke sekitarnya
const NYALA = { lamp: [[-1, -26, 20]], lampin: [[-1, -26, 30]], house_a2: [[-18, -44, 17], [17, -44, 17]], house_a3: [[-18, -44, 17], [17, -44, 17]], house_b2: [[11, -40, 17]], hut2: [[11, -17, 16]], pondok: [[-21, -22, 15], [20, -22, 15]], langgar: [[-18, -22, 13], [17, -22, 13]], forge: [[-14, -8, 22]], stall: [[20, -16, 14]], tungku: [[0, -8, 20]], dapura: [[-4, -10, 18]], dapurb: [[-12, -12, 18]], dapurc: [[-14, -14, 18]], mihrab: [[0, -24, 18]] };
// benda yang mengeluarkan asap
const ASAP = { forge: [-14, -40], stall: [22, -34], salai: [0, -58], tungku: [2, -26] };
const GOYANG = new Set(['tree', 'tree2', 'palm', 'banana', 'bush', 'bush1', 'bigtree', 'beringin', 'reeds', 'purun', 'kebunobat']);
const angin = x => Math.sin(G.t * .9 + x * .013) + .6 * Math.sin(G.t * 1.7 + x * .031); // hembusan yang merambat dari kiri ke kanan
// pohon digambar tiga potong, makin atas makin ikut angin
function sprGoyang(n, x, y, o) { const f = SPR[n], a = angin(x + W.cam.x) * (SEA ? 1 : 1.25), d = Math.abs(a) < .55 ? 0 : a > 0 ? 1 : -1; if (!d || f[3] < 14) { spr(n, x, y, o); return; } const src = im('atlas'), X = Q(x) - f[4], Y = Q(y) - f[5], h1 = R(f[3] * .34), h2 = R(f[3] * .62), e = Math.abs(a) > 1.25 ? d : 0; if (o.a !== undefined) ctx.globalAlpha = o.a; ctx.drawImage(src, f[0], f[1], f[2], h1, X + d + e, Y, f[2], h1); ctx.drawImage(src, f[0], f[1] + h1, f[2], h2 - h1, X + d, Y + h1, f[2], h2 - h1); ctx.drawImage(src, f[0], f[1] + h2, f[2], f[3] - h2, X, Y + h2, f[2], f[3] - h2); ctx.globalAlpha = 1; }
// ---- pantulan di air: dibalik, digeser per baris supaya bergelombang, makin jauh makin pudar ----
const PT = new Map(), airDi = (x, y) => { const c = code(R(x), R(y)); return SEA === 0 ? c === 2 || c === 3 || c === 5 : c === 3 || c === 5; };
function pantul(n, se, ph) { const k = n + se + ph + NT; let c = PT.get(k); if (c) return c; const f = SPR[n], h = Math.min(f[3], 48); c = mk(f[2] + 6, h); const q = c.getContext('2d'), src = lembar(f, se); for (let r = 0; r < h; r++) { if (r % 7 === 5) continue; const dx = R(Math.sin(r * .62 + ph * 1.57) * (r > 3 ? 1.2 : .5)); q.globalAlpha = r < h * .35 ? .62 : r < h * .7 ? .44 : .26; q.drawImage(src, f[0], f[1] + f[3] - 1 - r, f[2], 1, 3 + dx, r, f[2], 1); } q.globalAlpha = .42; q.globalCompositeOperation = 'source-atop'; q.fillStyle = C('wa1', se); q.fillRect(0, 0, c.width, h); if (PT.size > 420) PT.clear(); PT.set(k, c); return c; }
function drawPantul(n, x, y, flip) { const f = SPR[n]; if (!f) return; const c = pantul(n, SEA, Math.floor(G.t * 2.6) & 3), X = Q(x) - f[4] - 3, Y = Q(y) + f[3] - f[5]; if (flip) { ctx.save(); ctx.translate(Q(x), 0); ctx.scale(-1, 1); ctx.drawImage(c, -f[4] - 3, Y); ctx.restore(); } else ctx.drawImage(c, X, Y); }
// jarak dari kaki benda ke air di bawahnya, -1 kalau tidak ada air
const kaAir = (x, y) => { for (let g = 1; g < 20; g += 3) if (airDi(x, y + g)) return g < 4 ? 0 : g + 4; return -1; };
// ---- teduh: tempat yang kena bayangan bangunan waktu kemarau ----
function teduhDi(x, y) { const m = W.m; if (!SEA || !m.td) return false; if (!m.tg) { const g = new Uint8Array(m.w / 8 * m.h / 8); let i = 0, v = 0; for (const r of m.td.split(',')) { const n = parseInt(r, 36); g.fill(v, i, i + n); i += n; v ^= 1; } m.tg = g; } return m.tg[(y >> 3) * (m.w / 8) + (x >> 3)] === 1; }
function drawMap_(se) {
  const keep = SEA; SEA = se; if (NT < 0) NT = 0; const [cx, cy] = camXY(), m = W.m, t = G.t, on = (x, y, w, h) => x + w > cx && x - w < cx + VW && y > cy - 8 && y - h < cy + VH;
  const nama = o => { let n = o.n; if (!SPR[n] && SPR[n + '_' + se]) n += '_' + se; if (n === 'lampin') n = 'lamp'; if (n === 'lamp' && isNight() && !lampOn(o)) n = 'lamp_off'; if (n === 'shrine' && (S.st < 1 && !S.f.nyala)) n = 'shrine_off'; if (UBAH[n]) n = UBAH[n]() || n; return n; };
  if (m.out || se === 0) {
    box(0, 0, VW, VH, 'wa1'); if (m.deep) ctx.drawImage(im('deep_' + W.id, se), -cx, -cy);
    if (m.out) { for (const o of W.obj) { const n = nama(o), f = SPR[n]; if (!f || DATAR.has(n) || !on(o.x, o.y + 46, f[2], f[3] + 60)) continue; const ka = 'a' + se; if (o[ka] === undefined) o[ka] = kaAir(o.x, o.y); if (o[ka] >= 0) drawPantul(n, o.x - cx, o.y - cy + o[ka]); }
      if (!W.hideP) { const [x, y] = rel(P.x, P.y, cx, cy); if (P.boat) { const sd = P.dir === 'l' || P.dir === 'r'; drawPantul(sd ? 'boat_s0' : 'boat_d0', x, y + (sd ? 3 : 8), P.dir === 'l'); } else { const g = kaAir(P.x, P.y); if (g >= 0) drawPantul(tokoh('damar', P.dir, P.walk)[0], x, y + g, P.dir === 'l'); } }
      for (const e of W.ents) if (e.kind === 'npc' && !e.draw && (!e.if || e.if()) && on(e.x, e.y + 30, 20, 70)) { const g = kaAir(e.x, e.y); if (g >= 0) drawPantul(tokoh(e.spr, e.dir, e.walk, e.hx)[0], e.x - cx, e.y - cy + g, e.dir === 'l'); } }
    const f = Math.floor(t * 2.4) % 4, g = im('glint', se); for (let y = -((cy % 64) + 64) % 64; y < VH; y += 64) for (let x = -((cx % 64) + 64) % 64; x < VW; x += 64) ctx.drawImage(g, f * 64, 0, 64, 64, x, y, 64, 64);
  } else box(0, 0, VW, VH, 'ink');
  if (m.w < VW || m.h < VH) { ctx.fillStyle = C('ink'); if (m.w < VW) { ctx.fillRect(0, 0, -cx, VH); ctx.fillRect(m.w - cx, 0, VW, VH); } if (m.h < VH) { ctx.fillRect(0, 0, VW, -cy); ctx.fillRect(0, m.h - cy, VW, VH); } }
  ctx.drawImage(im('map_' + W.id, se), -cx, -cy); if (se === 0 && m.kub) kubang(m.kub, cx, cy, on);
  const D = [], NY = [];
  for (const o of W.obj) { const n = nama(o), f = SPR[n]; if (!f || !on(o.x, o.y, f[2], f[3])) continue; const ny = NYALA[o.n]; if (ny && n !== 'lamp_off') NY.push([o, ny]); D.push([DATAR.has(n) ? -1e4 : o.y, () => { const hide = f[3] > 38 && o.y > P.y + 2 && o.n !== 'lamp' && P.y - 12 > o.y - f[5] && Math.abs(P.x - o.x) < f[2] / 2 - 4 && !W.lock, q = hide ? { a: .45 } : {}; if (m.out && !G.hemat && GOYANG.has(o.n)) sprGoyang(n, o.x - cx, o.y - cy, q); else spr(n, o.x - cx, o.y - cy, q); if (n === 'lamp' && kedip(o.x) >= 0) { box(o.x - cx - 1, o.y - cy - 28, 2, 3, 'wh'); } }]); }
  for (const q of W.rum || []) if (on(q[0], q[1], 8, 8)) D.push([q[1], () => { const d = Math.hypot(P.x - q[0], (P.y - q[1]) * 1.4), a = d < 11 && P.walk ? (P.x > q[0] ? -2 : 2) : angin(q[0]); spr('rmp' + (a < -.7 ? 0 : a > .7 ? 2 : 1), q[0] - cx, q[1] - cy); }]);
  for (const e of W.ents) { if (!on(e.x, e.y, 30, 40)) continue; if (e.kind === 'npc') { if (e.if && !e.if()) continue; D.push([e.flat ? -9e3 : e.y, () => drawNpc(e, cx, cy)]); } else if (e.kind === 'basket') D.push([e.y, () => { const X = e.x - cx, Y = e.y - cy; spr(S.o[e.id] ? 'basket_o' : 'basket', X, Y); if (!S.o[e.id]) kilap(X + 4, Y - 11, e.x); }]); else if (foeOn(e)) D.push([e.y, () => { const b = e.al ? (t * 10 | 0) % 2 : 0; if (e.hab !== 'wet') shadow(e.x - cx, e.y - cy, 1, e.x, e.y); spr('m_' + (e.look || (e.hab === 'wet' ? 'wet' : W.d.mob || 'dry')) + ((t * 3 + e.hx | 0) % 2), e.x - cx, e.y - cy - b + 2, e.stun ? { a: .5 } : {}); if (e.al) icon('alert', e.x - cx - 2, e.y - cy - 25 - b); }]); }
  for (const b of W.birds) if (on(b.x, b.y, 12, 40)) D.push([b.fly ? 1e5 : b.y, () => spr(b.fly ? 'egret' + (1 + (t * 6 | 0) % 2) : 'egret0', b.x - cx, b.y - cy, { flip: b.fly ? b.vx < 0 : b.x % 2 < 1 })]);
  if (!W.hideP) drawParty(D, cx, cy); D.sort((a, b) => a[0] - b[0]); for (const d of D) d[1](); drawParts(cx, cy);
  // cahaya hangat dari lampu, jendela, dan tungku
  if (NT !== 1 && NT !== 3) padu('lighter', () => { for (const [o, L] of NY) for (const [a, b, r] of L) { const k = kedip(o.x + a); tempelT(cakram(R(r * .5), r + k, m.out && se ? '#170e04' : '#24170a', .9), o.x + a - cx, o.y + b - cy); tempelT(cakram(2, R(r * .55) + k, m.out && se ? '#170e04' : '#2b1a08', .95), o.x + a - cx, o.y + b - cy); } });
  if (!m.out && m.jen) debuCahaya(m.jen, cx, cy, se);
  if (m.out && se === 1 && !NT && !G.hemat) awan(cx, cy); if (m.out) weather(se, cx, cy); SEA = keep;
}
// kilap kecil di barang yang bisa diambil
const kilap = (x, y, s) => { const k = (G.t * .55 + s * .37) % 1; if (k > .12) return; const r = k < .04 || k > .09 ? 1 : 2; box(x - r, y, r * 2 + 1, 1, 'wh'); box(x, y - r, 1, r * 2 + 1, 'wh'); };
function kubang(L, cx, cy, on) { for (const [x, y, rx] of L) { if (!on(x, y, 20, 20)) continue; const k = (G.t * .9 + x * .137) % 1, a = Math.sin(x * 7.1 + Math.floor(G.t * .9 + x * .137)) * rx * .5; if (k < .5) { const r = 1 + R(k * 6); box(x - cx + a - r, y - cy, 1, 1, 'wa3'); box(x - cx + a + r, y - cy, 1, 1, 'wa3'); if (r < 3) box(x - cx + a - r + 1, y - cy + 1, r * 2 - 1, 1, 'wa3'); } } }
// debu yang melayang di dalam sinar jendela
function debuCahaya(L, cx, cy, se) { L.forEach(([x, y], i) => { for (let j = 0; j < 4; j++) { const k = (G.t * (.05 + j * .013) + j * .27 + i * .4) % 1, b = 4 + k * 26; box(x - cx + (b + 8) * .55 + Math.sin(G.t * .6 + j * 2) * 6, y - cy + b - 6, 1, 1, se ? 'yl2' : 'wa3'); } }); }
// bayangan awan lewat pelan di atas kampung waktu kemarau
function awan(cx, cy) { const c = cak('awan', 210, 120, q => { q.fillStyle = '#d6cbe8'; for (let y = 0; y < 120; y++) for (let x = 0; x < 210; x++) { let k = -1; for (const [a, b, r, s] of [[60, 66, 46, 30], [104, 48, 52, 34], [150, 68, 48, 28], [96, 78, 60, 26]]) k = Math.max(k, 1 - Math.hypot((x - a) / r, (y - b) / s)); if (k * 5 > BY[(y & 3) * 4 + (x & 3)]) q.fillRect(x, y, 1, 1); } }), w = W.m.w + 420, h = W.m.h + 240; padu('multiply', () => { for (let i = 0; i < 4; i++) { const x = (i * 337 + G.t * 9) % w - 210, y = (i * 211 + G.t * 2.4) % h - 120; if (x + 210 > cx && x < cx + VW && y + 120 > cy && y < cy + VH) ctx.drawImage(c, Q(x - cx), Q(y - cy)); } }); }
// lampu kampung menyusul satu per satu sesudah lampu makam menyala
const lampOn = o => S.f.nyala && W.lamps.findIndex(q => q.x === o.x && q.y === o.y) < W.lit;
// ---- tokoh ----
// jalan: menapak, menahan berat (badan turun), berpapasan (badan naik), lalu kaki satunya. diam: menarik napas dan sesekali berkedip
const LANGKAH = ['1', '1t', '3', '2', '2t', '3'];
const bajuDi = id => { if (!S || !HERO[id]) return ''; const m = S.party.find(q => q.id === id), n = m && m.eq.a ? +m.eq.a.slice(4) : 1; return n > 1 ? n : ''; };
function tokoh(who, dir, walk, ph = 0) { const d = dir === 'l' || dir === 'r' ? 's' : dir; let f; if (walk > 0) f = LANGKAH[Math.floor(walk * 1.5) % 6]; else { const s = who.charCodeAt(0) * .7 + who.length + ph * .13, t = G.t + s; f = d !== 'u' && t % (3.1 + s % 1.7) < .12 ? 'b' : (t * .42) % 1 < .42 ? 'h' : '0'; } return [`w_${who}${bajuDi(who)}_${d}${f}`, dir === 'l']; }
function person(who, dir, walk, x, y, o = {}) { const [n, flip] = tokoh(who, dir, o.cut ? 0 : walk, o.ph); const { ph, wx, wy, ...q } = o; spr(n, x, y, { flip, teduh: wx !== undefined && !q.a && m_teduh(wx, wy), ...q }); }
const m_teduh = (x, y) => W.m && W.m.out && teduhDi(x | 0, y | 0);
function drawNpc(e, cx, cy) { const x = e.x - cx, y = e.y - cy; if (e.draw) { e.draw(x, y, e); } else { if (!e.spr.startsWith('ghost')) shadow(x, y, 1, e.x, e.y); person(e.spr, e.dir, e.walk, x, y, { ph: e.hx, wx: e.x, wy: e.y, ...(e.a ? { a: e.a } : {}) }); } const mk_ = W.lock ? 0 : markOf(e); if (mk_) { const k = G.t * 1.6 % 1, b = k < .5 ? R(Math.sin(k * 6.28) * 4) : 0; icon(MIC[mk_], x - 4, y - (e.h || 34) - 1 - b); } }
// bayangan tokoh: rapat di kaki. Kemarau: siluet jatuh ke kanan bawah. Dekat lampu: menjauhi lampunya
function shadow(x, y, bs = 1, wx, wy) {
  if (bs > 4) bs = 1; const out = isOut(), se = SEA, gelap = NT === 1 || NT === 3 || NT === 4; padu('multiply', () => {
    if (out && se === 1 && !NT && wx !== undefined && !teduhDi(wx | 0, wy | 0)) { const c = siluet(1, 9, 1, bs); ctx.drawImage(c, Q(x) - (c.width >> 1), Q(y) - (c.height >> 1)); }
    if (gelap && wx !== undefined) { let b = null, bd = 62; const c = (a, q) => { const d = Math.hypot(a - wx, q - wy); if (d < bd && d > 7) { bd = d; b = [a, q]; } }; if (isNight()) { W.lamps.forEach((q, i) => { if (S.f.nyala && i < W.lit) c(q.x, q.y); }); if (S.f.nyala) c(544, 74); } else { if (wx !== P.x || wy !== P.y) c(P.x, P.y); for (const q of W.d.lights ? W.d.lights() : []) c(q[0] * 16, q[1] * 16); } if (b) { const a = Math.atan2((wy - b[1]) * 1.3, wx - b[0]), s = siluet((R(a / 6.2832 * 16) + 16) % 16, R(6 + bd * .13), 0, bs); ctx.drawImage(s, Q(x) - (s.width >> 1), Q(y) - (s.height >> 1)); } }
    tempelT(cakram(R(4 * bs), R(7 * bs), BAYANG[se], .4), x + 1, y);
  });
}
function drawParty(D, cx, cy) { const [x, y] = rel(P.x, P.y, cx, cy), n = S.party.length; if (P.boat) { const sd = P.dir === 'l' || P.dir === 'r', fl = P.dir === 'l', b = R(Math.sin(G.t * 2.4)); D.push([P.y, () => { if (sd) { spr('boat_s0', x, y + 5 + b, { flip: fl }); S.party.slice(1).forEach((m, i) => person(m.id, P.dir, 0, x + (fl ? -1 : 1) * (i ? 2 : 12), y + b, { cut: 7 })); person('damar', P.dir, 0, x - (fl ? -1 : 1) * (n > 1 ? 11 : 0), y - 1 + b, { cut: 5 }); spr('boat_s1', x, y + 5 + b, { flip: fl }); } else { spr('boat_d0', x, y + 10 + b); S.party.slice(1).reverse().forEach((m, i) => person(m.id, P.dir, 0, x, y - 9 - (n === 3 ? 6 - i * 6 : 0) + b, { cut: 5 })); person('damar', P.dir, 0, x, y + 1 + b, { cut: 5 }); spr('boat_d1', x, y + 10 + b); } }]); return; }
  S.party.slice(1).forEach((m, i) => { const t = trailAt((i + 1) * 17); if (!t || SEA === 0 && [2, 3, 5].includes(code(R(t[0]), R(t[1] - 2)))) return; const [tx, ty] = rel(t[0], t[1], cx, cy); D.push([t[1] - .1, () => { shadow(tx, ty, 1, t[0], t[1]); person(m.id, t[2], P.walk ? P.walk + 1.3 + i * .7 : 0, tx, ty, { ph: i * 9, wx: t[0], wy: t[1] }); }]); });
  D.push([P.y, () => { shadow(x, y, 1, P.x, P.y); person('damar', P.dir, P.walk, x, y, { wx: P.x, wy: P.y, ...(P.inv > 1 && (G.t * 12 | 0) % 2 ? { a: .4 } : {}) }); }]); }
// hujan dua lapis: yang jauh pendek dan pelan, yang dekat panjang. Jatuhnya beda di air (lingkaran) dan di tanah (percikan)
function weather(se, cx, cy) {
  const t = G.t, wrap_ = (v, m) => (v % m + m) % m; if (se === 0) {
    const n = R(VW * VH / 1300); for (let i = 0; i < n; i++) { const jauh = i % 3 === 1, x = wrap_(i * 53.7 + t * (jauh ? -22 : -44) - cx * (jauh ? .8 : 1), VW), y = wrap_(i * 91.3 + t * (jauh ? 170 : 270 + i % 5 * 24) - cy * (jauh ? .8 : 1), VH); if (jauh) box(x, y, 1, 3, 'wa1'); else { box(x, y, 1, 5, 'wa2'); box(x - 1, y + 5, 1, 2, 'wa3'); } }
    const m = W.id && G.mode === 'world' && !W.pic ? 1 : 0; for (let i = 0; i < n * .75; i++) { const q = t * 2.2 + i * .37, k = q % 1, s = Math.floor(q), X = wrap_(i * 71.9 + s * 37.3 - cx, VW), Y = wrap_(i * 37.7 + s * 53.9 - cy, VH), air = m ? airDi(X + cx, Y + cy) : 0; if (air) { if (k < .75) { const r = 1 + Math.floor(k * 5.4); box(X - r, Y, 1, 1, 'wa3'); box(X + r, Y, 1, 1, 'wa3'); if (r < 4) { box(X - r + 1, Y - 1, Math.min(2, r), 1, 'wa2'); box(X + r - Math.min(2, r), Y + 1, Math.min(2, r), 1, 'wa2'); } } } else if (k < .16) box(X, Y - 1, 1, 2, 'wa3'); else if (k < .34) { box(X - 1, Y - 1, 1, 1, 'wa3'); box(X + 1, Y - 1, 1, 1, 'wa3'); } else if (k < .46) { box(X - 2, Y, 1, 1, 'wa2'); box(X + 2, Y, 1, 1, 'wa2'); } }
  } else for (let i = 0; i < 12; i++) { const x = wrap_(i * 77 + t * (9 + i) - cx * .7, VW), y = wrap_(i * 41 + Math.sin(t * .7 + i) * 8 - cy * .7, VH); box(x, y, 1, 1, i % 4 ? 'pt2' : 'yl2'); if (i % 3 === 0) box(x + 2, y + 1, 1, 1, 'gold'); if (i % 6 === 5) { const k = R(Math.sin(t * 3 + i)); box(x, y, 2, 1, 'or1'); box(x + k, y - 1, 1, 1, 'gold'); } }
}
function drawWorld() {
  if (W.pic) { W.pic(); return; } const bebas = !W.lock && !UI.L.length;
  KS = dim() ? kisi(SW) : 0; pakai(SW, () => {
    if (W.turn) { drawMap(SEA); const o = W.turn; ctx.save(); circleClip(o.x, o.y, o.r); drawMap(o.to); ctx.restore(); if (o.r > 4) for (const [d, c] of [[0, 'wh'], [1, 'wh'], [3, o.to ? 'gold' : 'bl2']]) ring(o.x, o.y, o.r + d, c); } else { drawMap(SEA); lampLight(); if (SEA === 0) for (const d of W.dry) { const x = R((d.e ? d.e.x : d.x) - W.cam.x), y = R((d.e ? d.e.y - 8 : d.y) - W.cam.y); if (d.r < 2) continue; ctx.save(); circleClip(x, y, d.r); drawMap(1); ctx.restore(); } }
    if (bebas) inWorld(tandaDunia);
  });
  if (W.tb) drawScale(); if (bebas) hud();
}
// ---- penunjuk tujuan ----
// Yang di layar: cincin emas di tanah dan panah besar. Yang di luar layar: lencana di tepi dengan arah dan jarak. Jejak cahaya muncul di awal cerita, sesudah tujuan berganti, atau kalau pemain diam.
function tandaDunia(cx, cy) {
  const e = near(), g = goal(), t = goalAt(g); W.tj = null; if (W.tjs !== g.s + W.id) { W.tjs = g.s + W.id; W.tuntun = Math.max(W.tuntun || 0, 7); W.jl = null; }
  if (t) {
    if ((pro() || W.tuntun > 0 || P.still > 2.4) && S.opt.jejak !== 0) drawJejak(t, cx, cy); const x = t[0] * 16 - cx, y = t[1] * 16 - cy, m = 10, atas = ponsel() ? 30 : 26;
    if (x > m && y > atas && x < VW - m && y < VH - 6) { const k = G.t * 1.25 % 1, b = k < .5 ? R(Math.sin(k * 6.2832) * 5) : 0, dk = e && Math.hypot(e.x - t[0] * 16, e.y - t[1] * 16) < 14; if (t[3]) { const u = t[3] === 'u'; if (u) { ctx.save(); ctx.translate(0, Q(y) * 2 + 8); ctx.scale(1, -1); } icon('panah', x - 6, y - 14 - b); if (u) ctx.restore(); } else { if (!t[2]) cincin(x, y); if (!dk) icon('panah', x - 6, y - tinggi(t[0] * 16, t[1] * 16) - (t[2] ? 25 : 15) - b); } }
    else W.tj = [x * SW / SC, y * SW / SC, R(Math.hypot(t[0] * 16 - P.x, t[1] * 16 - P.y) / 16)];
  }
  if (e) { const h = e.kind === 'npc' ? (e.h || 34) : e.kind === 'post' ? 48 : e.kind === 'lamp' ? 46 : e.kind === 'use' ? (e.u.h || 30) : 26; if (e.kind !== 'npc' || !markOf(e)) icon(hint(e), e.x - cx - (hint(e) === 'talk' ? 4 : 5), e.y - cy - h + (G.t * 3 % 2 | 0)); if (!G.touch) cap('Z', e.x - cx + 8, e.y - cy - h + (e.kind === 'npc' && markOf(e) ? -1 : 0)); }
}
// cincin emas melebar di tanah
function cincin(x, y) { for (const s of [0, .5]) { const k = (G.t * .8 + s) % 1, r = 5 + k * 13; if (k > .92) continue; const c = k < .35 ? 'wh' : k < .7 ? 'gold' : 'yl1', n = R(r * 5); for (let i = 0; i < n; i++) { if (k > .6 && i % 2) continue; const a = i / n * 6.2832; box(x + Math.cos(a) * r, y + 1 + Math.sin(a) * r * .5, 1, 1, c); } } }
// peta jalan 8 piksel: 1 bisa dilewati. Dihitung sekali per peta dan musim
function petaJalan() {
  const m = W.m, k = W.id + SEA + (S.f.boat ? 1 : 0); if (W.pjk === k) return W.pj; const w = m.w >> 3, h = m.h >> 3, a = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * 8 + 4, Y = y * 8 + 6; a[y * w + x] = [[-5, -4], [5, -4], [-5, 1], [5, 1]].every(([p, q]) => okCode(code(X + p, Y + q))) ? 1 : 0; }
  for (const s of W.solid) for (let y = Math.max(0, Math.floor((s[1] - 9) / 8)); y < Math.min(h, (s[1] + s[3]) / 8 + 1); y++) for (let x = Math.max(0, Math.floor((s[0] - 12) / 8)); x < Math.min(w, (s[0] + s[2]) / 8 + 1); x++) { const X = x * 8 + 4, Y = y * 8 + 6; if (X + 5 > s[0] && X - 5 < s[0] + s[2] && Y + 1 > s[1] && Y - 4 < s[1] + s[3]) a[y * w + x] = 0; } W.pjk = k; W.jl = null; return W.pj = a;
}
function cariJejak(t) {
  const a = petaJalan(), w = W.m.w >> 3, h = W.m.h >> 3, dari = new Int32Array(w * h).fill(-1), Q_ = new Int32Array(w * h); let s = clamp(P.y - 2 >> 3, 0, h - 1) * w + clamp(P.x >> 3, 0, w - 1), n = 0, i = 0; dari[s] = s; Q_[n++] = s; const gx = t[0] * 2 - .5, gy = t[1] * 2 - .7; let b = s, bd = 1e9;
  while (i < n) { const c = Q_[i++], x = c % w, y = c / w | 0, d = Math.hypot(x - gx, y - gy); if (d < bd) { bd = d; b = c; } if (d < 1) break; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + p, Y = y + q, c2 = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || dari[c2] >= 0 || !a[c2]) continue; dari[c2] = c; Q_[n++] = c2; } }
  if (bd > 6) return []; const L = []; for (let c = b; c !== s; c = dari[c]) L.push([(c % w) * 8 + 4, (c / w | 0) * 8 + 6]); L.reverse(); return L.map((q, i) => { let X = 0, Y = 0, k = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) { X += L[j][0]; Y += L[j][1]; k++; } return [X / k, Y / k]; });
}
function drawJejak(t, cx, cy) {
  const k = (P.x >> 4) + ',' + (P.y >> 4) + ',' + t[0] + t[1] + SEA; if (W.jlk !== k || !W.jl) { if (G.t - (W.jlt || -9) > .25) { W.jl = cariJejak(t); W.jlk = k; W.jlt = G.t; } } const L = W.jl; if (!L || L.length < 4) return;
  const n = L.length, f = G.t * 5; for (let i = 0; i < 11; i++) { const p = 1.5 + i * 2 + f % 2, j = Math.floor(p); if (j >= n - 1) break; const u = p - j, x = lerp(L[j][0], L[j + 1][0], u), y = lerp(L[j][1], L[j + 1][1], u), d = Math.hypot(x - P.x, y - P.y); if (d < 9) continue; const s = i > 7 ? 2 : 3, c = (Math.floor(f / 2) + i) % 3 ? 'gold' : 'wh', X = x - cx - (s >> 1), Y = y - cy - 1; box(X - 1, Y, s + 2, s, 'ink'); box(X, Y - 1, s, s + 2, 'ink'); if (s === 3) { box(X, Y + 1, 3, 1, c); box(X + 1, Y, 1, 3, c); } else box(X, Y, s, s, c); }
}
// lencana di tepi layar: arah ke tujuan dan berapa langkah lagi
function lencana(q) {
  const [x, y, jauh] = q, a = Math.atan2(y - VH / 2, x - VW / 2), kn = miniOn() ? 0 : 0, m = 15, x0 = m, x1 = VW - m, y0 = 34, y1 = VH - (G.touch ? 52 : 18), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = Math.cos(a), dy = Math.sin(a), k = Math.min((x1 - x0) / 2 / Math.abs(dx || .001), (y1 - y0) / 2 / Math.abs(dy || .001)); let X = R(cx + dx * k), Y = R(cy + dy * k); if (miniOn()) { const [mx, my, mw, mh] = miniR(); if (X > mx - 16 && Y < my + mh + 28) { if (dy < -.5 && Math.abs(dx) < .8) X = mx - 18; else Y = my + mh + 30; } }
  const den = G.t * 1.5 % 1, b = den < .5 ? Math.sin(den * 6.2832) * 2.4 : 0, P_ = R(b); for (const [r, c] of [[12, 'ink'], [11, den < .5 ? 'wh' : 'gold'], [9, 'ink']]) cakramBox(X, Y, r, c); segitiga(X + dx * P_, Y + dy * P_, a, 7, 'gold'); const s = jauh + ' m', w = tw_(s); text(s, clamp(X, w / 2 + 2, VW - w / 2 - 2), Y + (dy > .6 && Y > VH - 40 ? -22 : 14), 'yl2', { al: 'c', ol: 1 });
}
const cakramBox = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r + r * .6 - j * j) | 0; box(x - w, y + j, w * 2 + 1, 1, c); } };
function segitiga(x, y, a, r, c) { const ca = Math.cos(a), sa = Math.sin(a); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = i * ca + j * sa, v = -i * sa + j * ca; if (u > -r * .5 && u < r * .85 && Math.abs(v) <= (r * .85 - u) * .66) box(x + i, y + j, 1, 1, c); } }
function hud() {
  const g = goal(), k = W.jdl === g.s ? G.t - W.jdt : (W.jdl = g.s, W.jdt = G.t, 0); icon(SEA ? 'fire' : 'water', 5, 5);
  if (W.lbl > 0) { const n = W.d.name, k = Math.min(1, W.lbl * 3), w = tw_(n) + 16; panel(R(VW / 2 - w / 2), R(-16 + 24 * k), w, 15, { f: 'mg0', b: 'yl2' }); text(n, VW / 2, R(-16 + 24 * k) + 4, 'yl2', { al: 'c' }); }
  else { const L = wrap(g.s, Math.min(180, VW - 22 - (miniOn() ? S.opt.map ? 60 : 34 : 46))), w = Math.max(...L.map(tw_)) + 10; const kb = k < 3 && (k * 4 | 0) % 2; box(18, 4, w, L.length * 11 + 3, 'ink'); box(17, 5, w + 2, L.length * 11 + 1, 'ink'); box(17, 5, 2, L.length * 11 + 1, kb ? 'wh' : 'gold'); L.forEach((q, i) => text(q, 22, 7 + i * 11, kb ? 'gold' : 'wh')); }
  drawMini(g); if (W.tj && !(S.st === -7.9)) lencana(W.tj); drawKenal();
}
// setinggi apa benda di titik tujuan, supaya panahnya tidak melayang
function tinggi(x, y) { let h = 4, bd = 22; const c = (a, b, q) => { const d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; h = q; } }; for (const e of W.ents) if (e.kind === 'npc' && e.talk && (!e.if || e.if())) c(e.x, e.y, e.h || 34); for (const u of W.d.use || []) if (!u.if || u.if()) c(u.x * 16, u.y * 16, u.h || 30); for (const p of W.posts) c(p.x, p.y, 48); return h; }
// ---- mendorong karung, satu petak tiap dorongan ----
const karungDi = (tx, ty, s) => W.ents.find(e => e.dorong && (!e.if || e.if()) && e !== s && Math.floor(e.x / 16) === tx && Math.floor((e.y - 6) / 16) === ty);
const lantaiDi = (tx, ty) => { for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13]]) if (!okCode(code(tx * 16 + a, ty * 16 + b))) return false; for (const s of W.solid) if (tx * 16 + 13 > s[0] && tx * 16 + 3 < s[0] + s[2] && ty * 16 + 14 > s[1] && ty * 16 + 7 < s[1] + s[3]) return false; if ((W.d.exits || []).some(e => e.pt && ty >= e.pt[1])) return false; return !W.ents.some(e => e.kind === 'basket' && Math.abs(e.x - tx * 16 - 8) < 14 && Math.abs(e.y - ty * 16 - 12) < 12); };
function dorong(ax, ay, dt) {
  const h = Math.abs(ax) > Math.abs(ay), dx = h ? Math.sign(ax) : 0, dy = h ? 0 : Math.sign(ay), e = !(W.d.kunci && W.d.kunci()) && W.ents.find(q => q.dorong && (!q.if || q.if()) && !q.tw && (h ? Math.abs(q.x + -dx * 12 - P.x) < 4 && P.y + 1 > q.y - 12 && P.y - 4 < q.y : Math.abs(q.x - P.x) < 11 && (dy > 0 ? Math.abs(q.y - 13 - P.y) < 4 : Math.abs(q.y + 4 - P.y) < 4)));
  if (!e) { P.dr = 0; return; } P.walk += dt * 5; P.dr = (P.dr || 0) + dt; if (P.dr < .16) return; P.dr = 0;
  const tx = Math.floor(e.x / 16) + dx, ty = Math.floor((e.y - 6) / 16) + dy; if (!lantaiDi(tx, ty) || karungDi(tx, ty, e)) { AU.sfx('no'); P.dr = -.35; return; }
  AU.sfx('thud'); e.tw = 1; const x0 = e.x, y0 = e.y, p0 = P.x, q0 = P.y; W.lock++; tw(170, k => { e.x = x0 + dx * 16 * k; e.y = y0 + dy * 16 * k; P.x = p0 + dx * 16 * k; P.y = q0 + dy * 16 * k; P.walk = k < 1 ? 1 + k * 3 : 0; }).then(async () => { e.tw = 0; W.lock--; part({ x: e.x, y: e.y, vy: -6, life: .4, c: 'pt2', s: 2 }); if (W.d.geser) await W.d.geser(e); });
}
