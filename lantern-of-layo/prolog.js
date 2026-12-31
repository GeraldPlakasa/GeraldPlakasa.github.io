// Prolog: Air Dalam. Dua hari biasa di Layo sebelum hujannya dijual (S.st dari -12 sampai -1).
// Yang dibangun pelan-pelan: tokoh (lewat barang yang mereka sayangi, yang nanti mereka tawar di lelang terakhir),
// dunia (air dalam = jalan pulang), dan sistem (jalan, ketukan, Tas, peta, Item, Equip, perahu, Battle, Skill, lampu).
'use strict';
const pro = () => S.st < 0, pre = (a, b) => pro() ? a : b;
const ERR = [['e1', ['layo', 17.2, 19.4], 'Kemplang, Bik Yah'], ['e2', ['layo', 39.8, 24.6], 'Baju Bapak, Cek Ayu'], ['e3', ['layo', 3.6, 14.4], 'Susu kerbau, Ujang']], PU = [['pu1', 6.8, 4.9], ['pu2', 12.6, 6.9], ['pu3', 9.2, 8.7]];
const nErr = () => ERR.filter(q => S.f[q[0]]).length, nPu = () => PU.filter(q => S.o[q[0]]).length;
const cekList = () => S.st === -9 ? ERR.map(q => [q[2], S.f[q[0]]]) : S.st === -5 ? [[`Purun ${nPu()}/3`, nPu() > 2]] : cekKampung();
function proGoal() {
  const D = (px, py) => (a, b) => Math.hypot(a[1] - px, a[2] - py) - Math.hypot(b[1] - px, b[2] - py), e = ERR.filter(q => !S.f[q[0]]).map(q => q[1]).sort(D(P.x / 16, P.y / 16))[0], u = PU.filter(q => !S.o[q[0]]).sort(D(P.x / 16, P.y / 16))[0], nek = ['home', 7.6, 4.6];
  return [
    ['Bicara sama Nek', 'Hujan turun sejak subuh. Nek sudah bangun duluan.', nek],
    ['Ambil surat di dermaga', 'Mang Baung bawa surat dari Bapak. Dermaganya persis di depan rumah.', ['layo', 35.6, 16.2]],
    ['Kasih tahu Nek', 'Bapak sampai besok malam!', nek],
    [`Siapkan pulangnya Bapak ${nErr()}/3`, 'Nek butuh tiga hal untuk menyambut Bapak. Urutannya bebas.', e || nek],
    ['Temui Wak Besi', 'Dia punya titipan. Bengkelnya di tengah kampung.', ['layo', 28.6, 19.4]],
    ['Antar semuanya ke Nek', 'Kemplang, baju, susu, dan galah punya Bapak.', nek],
    ['Temui Seroja di dermaga', 'Dia dari tadi mencarimu.', ['layo', 32.8, 14.4]],
    [`Potong purun di rawa ${nPu()}/3`, 'Naik perahu ke timur. Purunnya ada di pulau kecil dekat pintu rawa.', u ? ['lebak', u[1], u[2]] : ['lebak', 9, 6]],
    ['Pulang sebelum magrib', 'Kembalikan perahu Mang Baung di dermaga.', ['layo', 35.6, 16.2]],
    ['Temui Nek di makam', 'Lampunya harus menyala sebelum gelap betul. Makamnya di utara rumah.', ['layo', 32.5, 6.6]],
    ['Bicara sama Nek', 'Hari ini Bapak pulang.', nek],
    ['Lihat lelang rawa', 'Sekampung kumpul di depan Rumah Siput. Cari Pesirah.', ['layo', 25.2, 14]]][S.st + 12];
}
// ---- alat adegan ----
// ketukan pelan: orang mengenal lingkaran ini di sini dulu, sebelum dipakai di Battle.
// Pertama kali (S.f.kt belum ada) urutannya: dicontohkan dua kali, lalu dicoba dengan lingkaran yang berhenti menunggu, baru sungguhan.
// Sesudah itu selalu ada aba-aba sebentar, jadi lingkarannya tidak pernah muncul mendadak.
const tombolKetuk = (x, y, tekan) => { if (G.touch) { icon('hand', x - 5, y + (tekan ? 0 : 3)); } else cap('Z', x - 6, y + (tekan ? 2 : 0)); };
// Kamera digeser dulu supaya lingkarannya di tengah layar, lalu kembali ke pemain sesudah selesai.
async function ketuk(n, label, at, sf, need = 0) {
  const x = at[0] * 16 - W.cam.x, y = at[1] * 16 - W.cam.y, geser = !W.cam.to || Math.abs(x - zw() / 2) > zw() * .22 || Math.abs(y - zh() / 2) > zh() * .3; const asal = W.cam.to; if (geser) { await panTo(at[0], at[1] + (zh() < 190 ? 1.4 : .8), 800); await wait(250); } const r = await ketuk_(n, label, at, sf, need); if (geser && !asal) await panBack(700); return r;
}
function ketuk_(n, label, at, sf, need) {
  if (G.bot || S.opt.tap === 'auto') return wait(300).then(() => n); return new Promise(done => {
    const ajar = !S.f.kt, w = S.opt.tap === 'easy' ? 1.8 : 1.3, H = []; let fase = ajar ? 'lihat' : 'siap', T = 0, k = 0, i = 0, hit = 0, res = -1, hold = 0, ulang = 0, dini = 0; const ke = f => { fase = f; T = 0; k = 0; res = -1; dini = 0; }, cis = () => { AU.sfx(sf); burst(at[0] * 16, at[1] * 16, 9, ['wa3', 'wh', 'bl2'], { v: 55, up: 30 }); };
    const kata = () => fase === 'lihat' ? ['Lihat dulu', 'Lingkaran kuning mengecil ke yang putih. ' + (G.touch ? 'Ketuk' : 'Tekan Z') + ' pas keduanya menempel.'] : fase === 'coba' ? res > 0 ? ['Nah, begitu!', 'Itu saja caranya.'] : k >= .72 ? ['Sekarang!', G.touch ? 'Ketuk layar di mana saja.' : 'Tekan Z.'] : [dini ? 'Belum, tunggu dulu' : 'Coba sekali', 'Tunggu sampai lingkarannya menempel. Yang ini tidak dihitung.'] : fase === 'siap' ? [label, n > 1 ? `Siap-siap. ${n} kali.` : 'Siap-siap.'] : [label, G.touch ? 'Ketuk pas kedua lingkarannya menempel.' : 'Tekan Z pas kedua lingkarannya menempel.'];
    const l = new Layer({
      cls: 'ketuk', draw() {
        const r = R(lerp(32, 8, Math.min(1, k / .8))), pas = Math.abs(k - .8) < .13 * w && fase !== 'siap', [s, q] = kata(), L = wrap(q, Math.min(VW - 30, 250)), pw = Math.max(tw_(s) + (fase === 'main' || fase === 'siap' ? 12 + n * 9 : 0), ...L.map(tw_)) + 18, ph = 17 + L.length * 11, py = VH - ph - 10;
        pakai(SW, () => { const x = R(at[0] * 16 - W.cam.x), y = R(at[1] * 16 - W.cam.y);
        if (pas && res < 0) { ring(x, y, 7, 'yl2'); ring(x, y, 6, 'yl2'); } ring(x, y, 9, 'ink'); ring(x, y, 8, pas ? 'gold' : 'wh'); if (res < 0) { const gl = fase === 'siap' && (G.t * 5 | 0) % 2; ring(x, y, r + 2, 'ink'); ring(x, y, r + 1, gl ? 'wh' : 'gold'); ring(x, y, r, 'gold'); } else text(res ? 'Pas!' : k < .8 ? 'Kecepatan' : 'Kelambatan', x, y - 26, res ? 'gold' : 'gy2', { al: 'c', ol: 1 });
        if (fase === 'lihat') { const t = k >= .8; if (t && T < .16) ring(x, y + 21, 9, 'gold'); tombolKetuk(x, y + 15, t); } if (fase === 'coba' && res < 0 && k >= .72) { const t = (G.t * 4 | 0) % 2; tombolKetuk(x, y + 15, t); ring(x, y + 21, t ? 9 : 11, 'gold'); } });
        panel((VW - pw) / 2, py, pw, ph, { b: fase === 'coba' && k >= .72 ? 'gold' : 'wh' }); const xs = R((VW - pw) / 2) + 9; if (fase === 'main' || fase === 'siap') { text(s, xs, py + 5, 'yl2'); for (let j = 0; j < n; j++) dot(xs + pw - 22 - (n - 1 - j) * 9, py + 9, H[j] === 1 ? 'gn2' : H[j] === 0 ? 'rd1' : j === i && fase === 'main' ? 'gold' : 'gy0', 3); } else text(s, VW / 2, py + 5, 'yl2', { al: 'c' }); L.forEach((t, j) => text(t, VW / 2, py + 16 + j * 11, 'gy2', { al: 'c' }));
      },
      step(dt) {
        if (fase === 'lihat') { if (k < .8) { k = Math.min(.8, k + dt / 1.9); if (k >= .8) { T = 0; AU.sfx('good'); cis(); } } else if ((T += dt) > .8) { k = 0; T = 0; if (++ulang >= 2) ke('coba'); } return; }
        if (fase === 'coba') { if (res > 0) { if ((hold -= dt) < 0) { S.f.kt = 1; ke('siap'); } } else k = Math.min(.8, k + dt / 1.9); return; }
        if (fase === 'siap') { if ((T += dt) > (ajar ? 1.3 : .9)) ke('main'); return; }
        if (res >= 0) { if ((hold -= dt) < 0) { if (res || !need) i++; res = -1; k = 0; if (i >= n) { l.close(); done(hit); } } return; } k += dt / (ajar && i < 2 ? 1.45 : 1.1); if (k >= 1.02) { H[i] = res = 0; hold = .5; }
      },
      key(q) {
        if (q !== 'ok') return; if (fase === 'lihat') { if (ulang > 0 || T > 0) ke('coba'); return; }
        if (fase === 'coba') { if (res > 0) return; if (k >= .6) { res = 1; hold = .8; k = .8; AU.sfx('good'); cis(); } else if (k > .15) { dini = 1; k = 0; AU.sfx('no'); } return; }
        if (fase === 'main' && res < 0 && k > .12) { H[i] = res = Math.abs(k - .8) < .13 * w ? 1 : 0; hold = .5; if (res) { hit++; AU.sfx('good'); cis(); } else AU.sfx('no'); }
      }, tap() { l.key('ok'); return true; }
    });
  });
}
const SURAT = ['Damar, Nek,', 'Tahun ini airnya dalam. Perahu Bapak bisa masuk sampai Layo.', 'Besok malam Bapak sampai.', 'Dari jauh Bapak cari lampu Nek. Jangan sampai padam, ya.'];
function bacaSurat() { live.textContent = SURAT.join(' '); return new Promise(done => { const l = new Layer({ cls: 'card', draw() { const w = Math.min(VW - 22, 210), L = SURAT.map(s => wrap(s, w - 28)), n = L.reduce((a, q) => a + q.length, 0), h = n * 12 + L.length * 5 + 48, k = ease.out(Math.min(1, l.t * 3)), x = R((VW - w) / 2), y = R((VH - h) / 2 + (1 - k) * 40); box(x + 2, y + 2, w, h, 'ink'); box(x, y, w, h, 'wh'); box(x, y, w, 2, 'gy2'); box(x + w - 2, y, 2, h, 'gy2'); box(x, y + h - 2, w, 2, 'gy1'); let Y = y + 13; for (const q of L) { for (const s of q) { text(s, x + 14, Y, 'ink2'); Y += 12; } Y += 5; } text('Bapak', x + w - 14, Y + 2, 'rd0', { al: 'r' }); if (l.t > .9) spr('i_more', x + w / 2, y + h - 9 + (G.t * 3 % 2 | 0)); }, key(k) { if (l.t > .7 && (k === 'ok' || k === 'back')) { l.close(); done(); } }, tap() { l.key('ok'); return true; } }); }); }
const lompat = async (L, ms = 900) => { const b = L.map(e => e.y); await tw(ms, k => L.forEach((e, i) => { e.y = k >= 1 ? b[i] : b[i] - Math.abs(Math.sin(k * 15 + i)) * 3; })); };
const dryTo = (d, r, ms) => { const a = d.r; return tw(ms, k => { d.r = R(lerp(a, r, k)); }, ease.io); };
const buka = (k, s, ic) => { S.f[k] = 1; AU.sfx('save'); toast(s, ic, 4); };
// ---- pembuka ----
const PROPIC = [
  h => { ['baung', 'yah'].forEach((n, i) => { const x = VW / 2 + (i ? 44 : -34), y = h - 34 - i * 10 + R(Math.sin(G.t * 1.8 + i * 2)); spr('boat_s0', x, y + 5, { flip: !i }); person(n, i ? 'l' : 'r', 0, x, y, { cut: 5 }); spr('boat_s1', x, y + 5, { flip: !i }); }); },
  h => { const x = VW / 2 + 10, y = h - 22 + R(Math.sin(G.t * 1.4)); spr('kapal', x, y); for (let i = 0; i < 5; i++) box(x - 44 + i * 19, y + 1 + i % 2, 9, 1, 'wa3'); },
  h => { const x = VW / 2 + 22 + Math.min(60, (UI.L[0]?.t || 0) * 1.5), y = h - 46 + R(Math.sin(G.t * 1.4)); spr('kapal', x, y); person('ayah', 'l', 0, x - 31, y - 15, { cut: 3 }); box(0, h - 12, VW / 2 - 14, 5, 'wd2'); box(0, h - 13, VW / 2 - 14, 1, 'wd3'); for (let i = 8; i < VW / 2 - 16; i += 18) box(i, h - 7, 3, 7, 'wd1'); person('nek', 'r', 0, VW / 2 - 46, h - 12); person('damar', 'r', 0, VW / 2 - 26, h - 12); }];
function proPic(i) { const h = R(VH * .56), g = im('bg_lebak', 0); box(0, 0, VW, h, 's0'); ctx.drawImage(g, R((VW - 480) / 2), h - 188); PROPIC[i](h); weather(0, 0, 0); box(0, h, VW, VH - h, 'ink'); mat(0, h, VW); }
async function prolog(skip) {
  S.st = -12; S.sea = 0; SEA = 0;
  if (skip) { for (const k of ['l0', 'tas', 'peta', 'galah', 'e1', 'e2', 'e3', 'rw', 'hl', 'dr', 'lb0']) S.f[k] = 1; S.bag.surat = 1; S.st = -1; G.mode = 'world'; enter('layo'); upikPeta(); return cut(lelang); }
  AU.music('dusk'); G.mode = 'card'; FADE = 0; await card(['Di Layo, jalan raya itu sungai.', 'Orang pergi lewat air. Pulangnya juga lewat air.', 'Dua tahun lalu Bapak berangkat lewat situ. Dia belum pulang.'], { pic: proPic, y: () => VH * .76 }); await babak(0);
  FADE = 1; G.mode = 'world'; enter('home'); place(3.7, 4.9, 'd'); await cut(async () => {
    await fade(false, 900); await wait(500); await talk([[null, 'Pagi. Hujan turun sejak subuh.'], ['nek', 'Damar. Bangun, Nak. Sudah siang.'], ['damar', 'Masih hujan, Nek.'], ['nek', 'Justru itu. Hujan begini rezeki. Ayo.', 's']]);
  }); save(); toast(G.touch ? 'Geser layar untuk jalan. Tekan tombol A untuk bicara.' : 'Panah: jalan. Z atau Enter: bicara.', 'run', 5);
}
// ---- Nek di rumah ----
async function nekPro() {
  if (S.st === -12) { await talk([['nek', 'Cuci muka dulu.'], ['damar', 'Sudah, Nek.'], ['nek', 'Mukamu kering.'], ['damar', '...Nanti, Nek.', 's'], ['nek', 'Tadi Mang Baung teriak dari dermaga. Katanya ada surat buat kita.'], ['damar', 'Dari Bapak?', 'x'], ['nek', 'Siapa lagi yang mau menulis ke rumah ini. Sana, ambil.', 's'], ['nek', 'Jangan lari. ~Titiannya licin.'], ['damar', 'Titian yang mana, Nek?'], ['nek', 'Ya semuanya. Semua jembatan papan di atas air itu titian, dan semuanya licin.', 's']]); return adv(-11); }
  if (S.st === -10) {
    await talk([['damar', 'Nek! Bapak pulang! Besok malam!', 's'], [null, 'Nek membaca suratnya. Lalu membacanya sekali lagi.'], ['nek', 'Besok malam.', 's'], ['nek', 'Berarti harus masak ~pindang, sup ikan kesukaannya.'], ['nek', 'Bapakmu kalau pulang, yang dicari panci dulu, baru anaknya.', 's'], ['damar', 'Aku bantu, Nek.'], ['nek', 'Bagus. Nek butuh tiga hal.'], ['nek', 'Satu, ~kemplang dari Bik Yah. Itu, kerupuk ikan yang bunyinya sampai ke tetangga.'], ['nek', 'Dua, baju bapakmu. Lagi dijahit Cek Ayu. Tiga, susu kerbau dari Ujang.'], ['nek', 'Nih, bawa tas. Jangan ada yang ketinggalan.']]);
    buka('tas', 'Tas dan Quest terbuka! Tombolnya di pojok kanan atas.', 'bag'); await talk([['damar', 'Siap, Nek.', 's']]); return adv(-9);
  }
  if (S.st === -7) { await talk([[null, 'Kamu menaruh semuanya di lantai dapur. Nek menghitung satu-satu.'], ['nek', 'Kemplang. Baju. Susu. Loh, galah bapakmu juga.'], ['damar', 'Dikasih Wak Besi. Katanya sudah pas buat aku.', 's'], ['nek', '...Iya. Sudah pas.', 's'], ['nek', 'Tinggal minyak lampu. Sisanya cuma setetes, padahal nanti malam harus terang.'], ['nek', 'Beli di Pasar Hilir. Tempatnya di ~hilir, arah air sungai mengalir, di selatan kampung.'], ['nek', 'Cari perahunya Mina. Ini uangnya. Kembaliannya buat kamu.', 's']]); S.bag.bajub = 0; S.bag.susu = 0; give('coin', 40); await talk([['nek', 'Habis itu boleh main. Seroja dari tadi mencarimu di dermaga.'], ['nek', 'Tapi sebelum magrib harus sudah pulang. Janji?'], ['damar', 'Janji, Nek.', 's']]); return adv(-6.9); }
  if (S.st === -2) { await talk([['nek', 'Jangan dicicip. Itu buat nanti malam.'], ['damar', 'Aku cuma lihat, Nek.'], ['nek', 'Sendoknya di tanganmu.'], ['damar', '...', 's'], ['nek', 'Hari ini ada dua urusan. Pertama, ambil jatah beras di ~lumbung, gudang padi sekampung.'], ['nek', 'Tempatnya di Layo Darat. Bilang untuk tiga orang.'], ['nek', 'Kedua, lelang rawa. Kamu yang datang, mewakili rumah ini. Cari ~Pesirah, kepala desa kita.'], ['damar', 'Nek nggak ikut? Semua orang datang, loh.'], ['nek', 'Nek nggak suka lelang.'], ['nek', 'Damar, dengar. Kalau ada yang menawar barang aneh, jangan ikut-ikutan.', 'x'], ['damar', 'Barang aneh kayak apa?'], ['nek', '...Pokoknya jangan.', 'x'], ['damar', 'Iya, Nek. Habis lelang aku langsung pulang. Kita tunggu Bapak sama-sama.', 's']]); return adv(-1.8); }
  const L = { '-11': 'Suratnya di Mang Baung. Dermaganya di depan rumah.', '-9': `Baru ${nErr()} dari 3. Yang lain masih ditunggu dapur.`, '-8': 'Wak Besi memanggilmu, tuh. Suaranya sampai ke sini.', '-6': 'Seroja di dermaga. Ingat, sebelum magrib.', '-5': 'Hati-hati di rawa. Jangan jauh-jauh.', '-1': 'Pergi sana. Pancinya Nek yang jaga.', '-7.9': 'Galahnya jangan ditenteng saja. Dipasang.', '-6.9': 'Pasar Hilir lewat titian di selatan. Cari Mina, perahunya bertenda merah kuning.', '-1.8': 'Lumbungnya di Layo Darat, lewat jalan barat daya. Bilang tiga orang, ya.' }; await say('nek', L[S.st] || 'Makan dulu, Nak.');
}
// ---- tetangga ----
const PROTALK = {
  async baung() {
    if (S.st === -11) {
      await talk([['baung', 'Nah, ini dia! Bapakmu kirim surat.', 's'], ['damar', 'Mana, Mang?', 's'], ['baung', 'Di kantong. Tapi tangan Mang lagi sibuk menguras perahu. Kalau berhenti, tenggelam.', 's'], ['baung', 'Bantuin dulu, biar cepat. Nih, gayungnya.'], ['baung', 'Airnya goyang terus, jadi ciduknya jangan asal. Tunggu pas dia ngumpul di tengah.'], ['baung', 'Lihat Mang dulu, ya. Habis itu gantian.', 's']]); const n = await ketuk(4, 'Kuras air di perahu', [41.2, 14.2], 'splash');
      await talk([['baung', n > 2 ? 'Wah, cekatan! Mirip bapakmu.' : 'Lumayan. Separuh airnya masuk lagi, tapi lumayan.', 's'], ['baung', 'Tiga puluh tahun perahu ini bocor. Belum pernah tenggelam.', 's'], ['damar', 'Kenapa nggak beli yang baru, Mang?'], ['baung', 'Ini perahu pertama yang Mang bikin sendiri. Bocornya juga bikinan sendiri.', 's'], ['baung', 'Nih, suratnya.']]); await give('surat'); await bacaSurat();
      await talk([['damar', 'Besok malam... Bapak pulang besok malam!', 's'], ['baung', 'Sudah berapa lama? Dua tahun?'], ['damar', 'Dua tahun. Tahun lalu airnya dangkal, Bapak nggak bisa masuk.'], ['baung', 'Mang ingat. Perahunya ~kandas di ~muara, nyangkut di ujung sungai, terus putar balik. Padahal lampu Layo sudah kelihatan.', 'x'], ['baung', 'Perahu Mang kecil, lewat genangan juga jadi. Punya bapakmu besar. Harus air dalam.'], ['baung', 'Tapi lihat tuh, tiang rumah sampai tinggal separuh. Tahun ini aman!', 's'], ['damar', 'Aku kasih tahu Nek dulu, Mang!', 's']]); return adv(-10);
    }
    if (S.st === -4) {
      await talk([['baung', 'Nah, pas magrib. Utuh semua? Perahu Mang utuh?'], ['seroja', 'Orangnya dulu yang ditanya, Mang.'], ['baung', 'Kalian luka bisa sembuh. Perahu nggak.', 's'], ['seroja', 'Mang, di rawa ada orang aneh. Bajunya putih. Hujan-hujan begini dia kering.', 'x'], ['baung', 'Paling juga pedagang kota. Tiap lelang pasti ada yang nyasar.'], ['seroja', 'Besok berdiri dekat aku ya, pas lelang. Dah, Damar!', 's']]);
      S.party = S.party.slice(0, 1); S.f.boat = 0; await fade(true, 260); place(36.4, 14.4, 'd'); await fade(false, 260); const e = act('seroja', P.x / 16 - .8, P.y / 16, 'l'); adv(-3); await walkTo(e, 32.5, 14.2, 70); off(e); return;
    }
    await talk({ '-9': [['baung', 'Besok malam, ya? Nanti Mang yang bantu tarik talinya.', 's']], '-8': [['baung', 'Wak Besi memanggilmu, tuh. Dia kalau teriak, ikan pada kabur.', 's']], '-6': [['baung', 'Keponakan Mang dari tadi mondar-mandir. Pusing lihatnya.', 's']], '-5': [['baung', 'Perahunya di situ. Tinggal jalan ke air, terus ke timur.']], '-3': [['baung', 'Nenekmu sudah naik ke makam. Sana, bantu.']], '-1': [['baung', 'Tiap tahun Mang ~patungan berlima, uangnya dikumpulkan buat beli ~lebung selatan.', 's'], ['baung', 'Lebung itu cekungan rawa. Kalau airnya turun, ikannya ngumpul di situ semua.', 's']] }[S.st] || [['baung', 'Airnya bagus nian tahun ini.', 's']]);
  },
  async yah() {
    if (S.st === -9 && !S.f.e1) { await talk([['yah', 'Eh, Damar! Sini, sini. Sudah makan belum?', 's'], ['damar', 'Belum, Bik. Aku disuruh Nek...'], ['yah', 'Makan dulu. Nih.', 's'], ['damar', 'Bapak pulang besok malam, Bik.', 's'], ['yah', 'Hah! Si tukang habiskan kemplang itu pulang?', 'x'], ['yah', 'Sebentar, Bibik panggang yang baru. Buat dia harus yang masih anget.', 's'], [null, 'Bik Yah membenamkan kerupuk ikan ke pasir panas. Sebentar saja sudah mengembang.'], ['damar', 'Kenapa pakai pasir, Bik?'], ['yah', 'Biar matangnya rata. Pasir ini punya Emak Bibik. Emak dapat dari emaknya lagi.'], ['yah', 'Wajan boleh ganti. Suami boleh ganti. Pasirnya jangan.', 's'], ['yah', 'Nih, bawa. Nggak usah bayar. Bilang bapakmu, utangnya yang dulu masih ada.', 's']]); give('kemplang', 3); return errDone('e1'); }
    await talk({ '-1': [['yah', 'Bibik bawa kemplang buat dijual di lelang. Orang ribut itu gampang lapar.', 's']] }[S.st] || (S.f.e1 ? [['yah', 'Jangan dimakan di jalan! Itu buat bapakmu!', 's']] : [['yah', 'Hujan-hujan begini paling enak makan yang anget. Nanti mampir, ya.', 's']]));
  },
  async ayu() {
    if (S.st === -9 && !S.f.e2) { await talk([['ayu', 'Damar. Baju bapakmu sudah selesai. Sobek di bahu kiri, kujahit dobel.'], ['ayu', 'Bapakmu kalau menarik tali pasti pakai bahu kiri.'], ['damar', 'Kok Cek Ayu tahu?'], ['ayu', 'Bajunya yang bilang.', 's'], ['damar', 'Itu kain apa, Cek? Bagus nian.'], ['ayu', 'Kain nikah.'], ['damar', 'Cek Ayu mau nikah? Sama siapa?', 'x'], ['ayu', 'Belum tahu. Kainnya dulu, calonnya belakangan.', 's'], ['ayu', 'Sudah dua tahun kutenun. Yang begini nggak bisa buru-buru.', 's']]); await give('bajub'); return errDone('e2'); }
    await talk({ '-1': [['ayu', 'Aku lihat dari jauh saja. Lelang itu berisik.']] }[S.st] || [['ayu', S.f.e2 ? 'Sampaikan salamku ke bapakmu.' : 'Sebentar, ya. Benangnya lagi nurut.', 's']]);
  },
  async ujang() {
    if (S.st === -9 && !S.f.e3) {
      await talk([['ujang', 'Awas, Kak! Dia lagi galak!', 'x'], ['damar', 'Siapa?'], ['ujang', 'Yang tengah. Yang lain Bulan sama Bintang, mereka baik. Yang itu suka gigit.'], ['damar', 'Namanya siapa?'], ['ujang', 'Belum punya. Tiap kukasih nama, dia gigit.', 'x'], ['damar', 'Nek minta susu kerbau, buat bikin manisan.'], ['ujang', 'Boleh! Tapi susunya punya dia. Harus dibikin senang dulu.', 's']]);
      for (; ;) { const c = S.bag.kemplang > 0 ? await choose(['Kasih Kemplang', 'Elus kepalanya'], { mid: 1, q: 'Kerbaunya menatapmu' }) : 0; if (c === 0) break; AU.sfx('hit'); shake(2, 200); await talk([[null, 'Kamu mengelusnya. Kamu digigit.'], ['ujang', 'Kan sudah kubilang, Kak!', 'x']]); }
      if (S.bag.kemplang > 0) S.bag.kemplang--; AU.sfx('heal'); await talk([[null, 'Kerbaunya mengunyah pelan. Telinganya turun. Sepertinya kamu dimaafkan.'], ['ujang', 'Wah, dia suka Kakak! Biasanya cuma suka aku.', 's'], ['ujang', 'Dia kubesarkan dari bayi, Kak. Induknya hanyut. Kususui pakai bambu, tiap malam.'], ['damar', 'Pantas dia nempel sama kamu.', 's'], ['ujang', 'Nih, susunya. Bilang Nek, aku minta manisannya satu. Dua juga boleh.', 's']]); await give('susu'); return errDone('e3');
    }
    await talk({ '-1': [['ujang', 'Kak, katanya ada orang kaya datang ke lelang! Naik apa, ya? Nggak ada perahunya.']] }[S.st] || [['ujang', S.f.e3 ? 'Dia nanyain Kakak terus. Maksudku, lihatin.' : 'Kerbauku tiga, Kak! Yang baik dua.', 's']]);
  },
  async wak() {
    if (S.st === -8) { await talk([['wak', 'Ini ~galah bapakmu, tongkat buat mendorong perahu.'], ['wak', 'Dulu patah pas mau berangkat. Dia titip minta disambung.'], ['damar', 'Itu kan dua tahun lalu, Wak.'], ['wak', 'Kerjaan bagus nggak bisa diburu-buru.', 's'], ['wak', 'Coba angkat.'], [null, 'Dulu kamu cuma setinggi ikatan kainnya. Sekarang tanganmu sampai ke ujung.'], ['wak', 'Nah. Pas.', 's'], ['wak', 'Bawa saja. Bapakmu pasti lebih senang lihat kamu yang pegang.', 's']]); S.party[0].eq.w = null; S.bag.galah1 = 1; await dapat('galah1'); S.f.galah = 1; AU.sfx('save'); await talk([['wak', 'Eh, jangan ditenteng begitu. Dipasang yang benar.', 's']]); TOAST.length = 0; adv(-7.9); return; }
    await say('wak', S.st === -7.9 ? 'Buka Tas, cari Equip. Galahnya sudah menunggu.' : S.st < -8 ? 'Belum bisa diganggu. Lagi menyambung titipan orang. Sudah kelamaan.' : S.st === -1 ? 'Lelang dulu. Jualan nanti.' : 'Galahnya dirawat. Jangan ditinggal kehujanan. ...Ya, kalau bisa.', 's');
  },
  async pesirah() {
    if (S.st === -1) { await talk([['pesirah', 'Damar! Pas sekali. Bantu pegang ujung gongnya. Berat.', 'x'], ['damar', 'Kertasnya banyak nian, Pak.'], ['pesirah', 'Surat lelang. Kalau dibaca semua, bisa sampai Lebaran.'], ['pesirah', 'Jadi kucap jempol dulu. Bacanya nanti.', 's'], ['damar', 'Memang pernah dibaca, Pak?'], ['pesirah', '...Nanti.', 's'], ['pesirah', 'Ayo kumpul! Kumpul semua! Lelangnya mulai!', 's']]); return lelang(); }
    await talk([['pesirah', S.st < -5 ? 'Besok lelang rawa. Gongnya sudah kugosok. Pidatonya belum kuhafal.' : 'Jangan ajak bicara dulu. Aku lagi menghafal pidato.', 'x']]);
  },
  karim: () => talk(S.st === -1 ? [['karim', 'Sampaikan salamku ke Nek. Tiap tahun dia nggak pernah mau datang ke lelang.']] : S.st === -3 ? [['karim', 'Sudah hampir gelap. Biasanya lampu makam sudah menyala.']] : [['karim', 'Hujannya deras, alhamdulillah. Ikan banyak, sumur penuh.', 's'], ['karim', 'Nenekmu menyalakan lampu makam tiap magrib. Empat puluh tahun, nggak pernah bolong.', 's']]),
  gadis: () => talk(S.st === -1 ? [['gadis', 'Kata Ibu, lelang itu membosankan. Aku bawa kertas gambar.', 's']] : S.f.peta ? [['gadis', pick(['Petanya sudah ditambahin belum, Kak?', 'Di hutan barat katanya ada pawang buaya yang nggak bisa berenang. Gambarin, ya!']), 's']] : [['gadis', 'Jangan lihat! Aku lagi gambar rahasia.', 's']]),
  ibu: () => talk([['ibu', S.st === -1 ? 'Semoga yang menang orang sini lagi. Biar anak-anak tetap boleh mancing.' : pick(['Anakku mancing dari jendela kamar. Bangun dari kasur saja nggak perlu.', 'Bapakmu mau pulang, ya? Aku dengar dari Bik Yah. Semua orang dengar dari Bik Yah.']), 's']]),
  seroja: () => S.st === -6 ? serojaPro() : talk([['seroja', 'Berdiri dekat sini! Dari sini kelihatan semua.', 's'], ['seroja', 'Pesirah lagi cari yang bisa pegang gong. Sana, bantu.']]),
};
async function errDone(k) { S.f[k] = 1; save(); await wait(300); if (nErr() < 3) return; await wait(500); await panTo(28.6, 19.4, 900); await talk([['wak', 'Damar! Sini dulu, kalau tanganmu masih muat!', 's']]); await panBack(); adv(-8); }
// Upik memberi peta
const upikPeta = () => { reveal(34, 13, 6); reveal(26, 14, 8); reveal(17, 18, 8); };
async function layoEnter() {
  if (!pro()) return layoPulang();
  if (S.st === -11 && !S.f.l0) { S.f.l0 = 1; await wait(300); await panTo(26, 16, 1500); await tell('Ini Layo. Kampung kecil yang tiap tahun kebanjiran, dan senang karenanya.'); await panTo(18, 25, 1500); await tell('Rumahnya berdiri di atas tiang. Kolongnya tempat parkir perahu.'); await panTo(36, 14.6, 1300); await tell('Jalan papan di depan rumahmu ini ~titian. Ke mana-mana lewat sini, kalau tidak naik perahu.'); await panBack(900); }
  if (S.st === -9 && !S.f.peta) {
    await wait(200); const e = act('gadis', 29.5, 13.9, 'r'); await walkTo(e, P.x / 16 - 1.3, P.y / 16 + .2, 96); P.dir = 'l'; e.dir = 'r'; await talk([['gadis', 'Kak Damar! Kak Damar! Lihat, aku bikin peta!', 's'], ['damar', 'Ini... kucing?'], ['gadis', 'Itu Layo!', 'x'], ['gadis', 'Ini rumah Kakak. Ini warung. Ini tempat aku jatuh kemarin.', 's'], ['damar', 'Yang kosong ini apa?'], ['gadis', 'Aku belum pernah ke sana. Kata Ibu, nggak boleh jauh-jauh.'], ['gadis', 'Buat Kakak aja. Nanti tempat yang Kakak datangi digambar di situ, ya!', 's'], ['damar', 'Siap. Kalau sudah penuh, kutunjukkan ke kamu.', 's']]);
    upikPeta(); W.mapNew = G.t; S.bag.peta = 1; await dapat('peta'); buka('peta', G.touch ? 'Peta terbuka! Ketuk peta kecil untuk melihat semuanya.' : 'Peta terbuka! Tekan M untuk melihat semuanya.', 'peta'); save(); await walkTo(e, 24, 13.9, 90); off(e);
  }
  if (S.st === -4 && !S.f.mg) { S.f.mg = 1; await talk([['damar', 'Sudah magrib. Kita telat nggak, ya?', 'x'], ['seroja', 'Pas. Itu Mang sudah berdiri di dermaga.']]); }
}
// ---- Seroja dan rawa ----
async function serojaPro() {
  await talk([['seroja', 'Nah, datang juga! Kukira kamu ketiduran.', 's'], ['damar', 'Bapak pulang besok malam, Ja.', 's'], ['seroja', 'Serius? Akhirnya!', 's'], ['seroja', 'Eh, tapi temani aku dulu, ya? Aku mau potong ~purun di rawa, rumput buat tikarku.'], ['damar', 'Harus sekarang?'], ['seroja', 'Besok rawanya dilelang. Kalau yang menang orangnya pelit, setahun aku nggak boleh masuk.', 'x'], ['seroja', 'Tikarku kurang sedikit lagi. Setahun kuanyam. Kalau laku, aku mau beli perahu sendiri.', 's'], ['baung', 'Perahu sendiri? Terus yang menguras punya Mang siapa?', 'x'], ['seroja', 'Ya Mang, lah.', 's'], ['baung', 'Hah. Ya sudah, pakai dulu punya Mang. Balikin sebelum magrib!', 's']]);
  S.f.boat = 1; S.party = [S.party[0], newHero('seroja', 1)]; buka('boat', 'Perahu siap! Jalan ke air untuk naik, lalu ke timur.', 'galah'); adv(-5);
}
async function lebakPro() { S.f.rw = 1; await wait(200); await panTo(20, 9, 1400); await tell('Rawa ~Lebak. Lebak itu rawa yang tergenang tiap musim hujan. Airnya menyambung sampai ke laut.'); await panBack(900); await talk([['damar', 'Bapak lewat sini besok, ya?'], ['seroja', 'Iya. Besok kita naik ke titian, biar kelihatan dari jauh.', 's'], ['seroja', 'Purunnya di pulau itu. Cari yang tinggi-tinggi.']]); }
const purunE = PU.map(([id, x, y]) => ({ x, y, fix: 1, rx: 10, h: 34, get ic() { return 'hand'; }, if: () => S.st < 0 || !S.o[id], draw: (X, Y) => spr(S.o[id] ? 'purunc' : 'purun', X, Y), talk: () => purun(id) }));
async function purun(id) {
  if (S.o[id]) return tell('Sudah dipotong. Nanti tumbuh lagi.'); if (S.st !== -5) return tell('Purun, rumput rawa untuk anyaman.'); S.o[id] = 1; AU.sfx('swing'); burst(P.x, P.y - 10, 10, ['gr2', 'gr3', 'lf3'], { v: 50, up: 30 }); toast(`Purun ${nPu()}/3`, 'daun', 1.6); await wait(350); const n = nPu();
  if (n === 1) return talk([['seroja', 'Potongnya di atas ruas. Biar tumbuh lagi.'], ['damar', 'Kalau salah potong?'], ['seroja', 'Purunnya mati. Terus aku marah.', 's']]);
  if (n === 2) return talk([['damar', 'Lelang itu sebenarnya buat apa, sih?'], ['seroja', 'Biar nggak rebutan. Yang menang boleh cari ikan setahun. Uangnya buat benerin titian.'], ['seroja', 'Yang menang selalu Mang Baung, patungan. Terus ikannya dibagi ke semua orang juga.', 's'], ['damar', 'Jadi buat apa dilelang?'], ['seroja', '...Ya biar seru.', 's']]);
  await talk([['seroja', 'Satu ikat lagi, habis itu kita pu...'], ['seroja', 'Damar! Di kakimu! Ada yang gerak!', 'x']]);
  await battle(['betok'], { solo: 1, tut: 1, music: 'battle', intro: () => talk([['seroja', 'Pukul pakai galahmu! Pilih Attack. Lingkarannya sama kayak waktu kamu bantu Mang Baung.', 'x', { top: 1 }], ['seroja', 'Kalau dia yang menyerang, lingkarannya biru. Pas-kan juga, biar sakitnya kurang.', 'n', { top: 1 }]]) }); P.inv = 2;
  await talk([['damar', 'Itu tadi... ikan?', 'x'], ['seroja', '~Betok. Ikan yang bisa jalan di darat, dan pendendam.', 's'], ['seroja', 'Sini, tanganmu lecet. Minum kuah dulu.']]); healAll(); AU.sfx('heal'); await wait(400); await talk([['seroja', 'Loh, dia bawa teman! Kali ini aku ikut!', 'x']]);
  await battle(['lintah', 'betok'], { tut: 2, music: 'battle', intro: () => talk([['seroja', 'Sekarang coba Skill. Lintah takut api, jadi pakai Ember Pole.', 'n', { top: 1 }], ['seroja', 'Lihat titik merah di bawahnya? Itu Shield. Tiap kena kelemahannya, pecah satu.', 'n', { top: 1 }], ['seroja', 'Kalau Shield-nya habis, dia Break: diam satu giliran dan gampang dipukul.', 'n', { top: 1 }]]) }); healAll();
  await orangPutih();
}
// perjumpaan pertama: di sekitarnya hujan berhenti dan rumput mengering
async function orangPutih() {
  await talk([['seroja', 'Pergi sana! Purunku jangan diinjak!', 's']]); AU.music(null); await wait(900); await tell('Suara hujannya tiba-tiba hilang.'); const X = 8.9, tu = act('tuan', X, 5.9, P.x / 16 < X ? 'l' : 'r'), d = { e: tu, r: 0 }; W.dry = [d]; panTo(X, 6.4, 900); await dryTo(d, 34, 1500); P.dir = P.x / 16 < X ? 'r' : 'l'; const nm = { name: 'Orang Berjas Putih' }, t = (s, ex) => ['tuan', s, ex || 's', nm];
  await talk([t('Permisi. Jangan takut.'), ['seroja', 'Loh, Pak. Kok nggak basah?', 'x'], t('Saya memang jarang basah.'), t('Bagus sekali airnya. Dalam, jernih.'), t('Ini punya siapa?')]); S.f.punya = await choose(['Punya semua orang', 'Punya orang Layo', 'Nggak tahu, Pak'], { mid: 1, q: 'Dia bertanya padamu' }); await talk([...[[['damar', 'Punya semua orang, Pak.']], [['damar', 'Punya orang Layo.'], t('Yang mana?', 'n'), ['seroja', '...Semuanya, Pak.']], [['damar', 'Nggak tahu, Pak.']]][S.f.punya], t('Oh. Berarti belum ada yang punya.'), ['damar', 'Mau ikut lelang besok, Pak?'], t('Saya suka lelang. Semuanya jelas. Ada barang, ada harga, ada cap jempol.'), t('Anda sendiri, sedang menunggu seseorang?', 'n'), ['damar', '...Kok tahu? Bapakku pulang besok malam.', 'x'], t('Lewat air?', 'n'), ['damar', 'Iya. Lewat mana lagi.'], t('Semoga sampai, ya.')]);
  W.dry.push({ x: tu.x, y: tu.y - 4, r: 11 }); await walkTo(tu, X, 3.2, 26); await dryTo(d, 0, 700); off(tu); W.dry = W.dry.filter(q => q !== d); await wait(400); AU.music('lebak'); await panBack(); await talk([['seroja', 'Rumput bekas dia berdiri... kering.', 'x'], ['damar', 'Sudah mau magrib. Ayo pulang.', 'x']]); S.bag.purun = 0; adv(-4);
}
// ---- magrib: menyalakan lampu ----
async function lampuPro() {
  if (S.bag.minyak) { S.bag.minyak = 0; await talk([['nek', 'Minyaknya dapat?'], ['damar', 'Dapat, Nek. Penuh.', 's']]); } await talk([['nek', 'Pas magrib. Janjimu kamu tepati.', 's'], ['nek', 'Lutut Nek sakit, naik tangganya susah. Malam ini kamu yang nyalakan, ya.'], ['damar', 'Aku? Boleh, Nek?', 'x'], ['nek', 'Harus ada yang bisa, kalau nanti Nek nggak kuat lagi.'], ['nek', 'Buka kacanya. Sumbunya jangan sampai kena hujan.']]);
  await panTo(34, 5.4, 500); await ketuk(1, 'Nyalakan sumbunya', [34, 3.7], 'light', 1); AU.music(null); AU.sfx('light'); W.lit = 0; S.f.nyala = 1; for (let i = 0; i < 26; i++) part({ x: 34 * 16 + rnd(-12, 12), y: 72 - rnd(0, 18), vy: -rnd(10, 32), life: rnd(.6, 1.6), c: pick(['gold', 'or1', 'wh']) }); await wait(1300); AU.music('dusk'); const L = W.lamps.map((q, i) => i);
  await tell('Satu lampu menyala. Lampu-lampu kampung menyusul.'); panTo(24, 17, 2600); for (const i of L) { await wait(480); W.lit = i + 1; AU.sfx('light'); const q = W.lamps[i]; for (let j = 0; j < 8; j++) part({ x: q.x + rnd(-6, 6), y: q.y - 26, vy: -rnd(8, 24), life: rnd(.4, .9), c: pick(['gold', 'or1']) }); } W.lit = 99; await wait(900); await panBack(1500);
  await talk([['damar', 'Kenapa harus tiap malam, Nek?'], ['nek', 'Karena kita nggak pernah tahu malam mana orangnya pulang.'], ['damar', 'Bapak kan bilangnya besok.', 's'], ['nek', 'Iya. Bapakmu besok.', 's'], ['damar', 'Memangnya ada yang lain?'], [null, 'Nek melihat ke air lama sekali.'], ['nek', 'Ayo pulang. Nanti masuk angin.', 's']]);
  await fade(true, 700); enter('home'); place(4.8, 5.7, 'r'); const nk = W.ents.find(e => e.spr === 'nek'); nk.dir = 'l'; nk.if = null; nk.mark = null; nk.x = 7.3 * 16; nk.y = 5.7 * 16; const pl = [[5.6, 5.5], [6.1, 5.05], [6.5, 5.5]].map(([x, y]) => thing_('piring', x, y)); W.ents.push(...pl); AU.music('dusk'); await fade(false, 700); await wait(500);
  await talk([[null, 'Malam itu kalian makan nasi dan ikan kecil. Pindangnya disimpan buat besok.'], ['damar', 'Nek, kok piringnya tiga? Kita kan berdua.'], ['nek', 'Kebiasaan lama.'], ['damar', 'Berarti besok empat, dong. Ada Bapak.', 's'], ['nek', '...Iya. Besok empat.', 's'], ['damar', 'Oh iya, Nek. Tadi di rawa ada orang berjas putih. Hujan-hujan, tapi dia kering.'], [null, 'Sendok Nek jatuh.'], ['nek', 'Kamu bicara sama dia?', 'x'], ['damar', 'Sedikit. Kenapa, Nek?'], ['nek', '...Nggak apa-apa. Tidur sana. Besok banyak kerjaan.', 'x']]);
  await fade(true, 900); S.f.malam = 0; healAll(); await wait(900); enter('home'); place(3.7, 4.9, 'd'); S.st = -2; save(); await fade(false, 900); await tell('Bau pindang memenuhi rumah. Hari ini Bapak pulang.');
}
const thing_ = (sp, x, y) => ({ kind: 'npc', x: x * 16, y: y * 16, hx: 0, hy: 0, soft: 1, fix: 1, walk: 0, tm: 0, spr: 'x', draw: (X, Y) => spr(sp, X, Y) });
// ---- hari lelang ----
async function lelang() {
  await fade(true, 400); enter('layo'); place(21, 15.6, 'u'); const pe = act('pesirah', 25, 13.6, 'd'), cr = [act('mina', 18.2, 15.8, 'r'), act('timah', 26.6, 15, 'l'), act('dolah', 18, 13.9, 'r'), act('guru', 25.4, 16.2, 'l'), act('baung', 19.5, 14.7, 'r'), act('yah', 23.6, 15.5, 'u'), act('ibu', 23.4, 16.8, 'u'), act('ujang', 20.2, 17, 'u'), act('wak', 24.3, 14.6, 'l'), act('gadis', 21.9, 17.1, 'u'), act('karim', 19.2, 13.5, 'r'), act('bapak', 29.4, 14.2, 'l'), act('seroja', 22.2, 15.9, 'u')], keep = new Set([pe, ...cr]), hid = W.ents.filter(e => e.kind === 'npc' && !e.soft && !keep.has(e)); W.ents = W.ents.filter(e => !hid.includes(e)); W.cam.to = { x: 22.6 * 16, y: 15 * 16 }; snapCam(); await fade(false, 500); await wait(300);
  await talk([[null, 'Setahun sekali rawa Layo dilelang. Semua orang datang, kecuali Nek.'], ['pesirah', 'Barang pertama! ~Lebung selatan! Cekungan paling dalam, ikan ~gabusnya paling banyak! Siapa mau?', 's'], ['baung', 'Lima keping! Patungan berlima, kayak biasa!', 's'], ['pesirah', 'Lima keping! Ada yang lebih? Nggak ada, kan? Satu kali, dua ka...', 's']]);
  AU.music(null); const tu = act('tuan', 9, 14.2, 'r'), d = { e: tu, r: 0 }; W.dry = [d]; dryTo(d, 30, 900); cr.forEach(e => { e.dir = 'l'; }); P.dir = 'l'; await walkTo(tu, 21.6, 14.2, 58); tu.dir = 'd'; cr.forEach(e => { e.dir = e.x < tu.x ? 'r' : e.y > tu.y + 12 ? 'u' : 'l'; }); P.dir = 'u'; await wait(400);
  const nm = { name: 'Orang Berjas Putih' }; await talk([['tuan', 'Lima puluh.', 's', nm], ['pesirah', 'Li... lima puluh?', 'x'], ['baung', 'Pak, itu isinya cuma gabus!', 'x'], ['tuan', 'Saya tahu.', 's', nm], ['pesirah', 'A... atas nama siapa, Pak?', 'x'], ['tuan', 'Kemarau. Tuan Kemarau.', 's']]); AU.sfx('gong'); shake(1, 200); await wait(700);
  await talk([[null, 'Barang kedua, seratus keping. Barang ketiga, dua ratus. Sesudah itu tidak ada lagi yang ikut menawar.'], ['yah', 'Habis sudah. Semua rawa dan hutan punya dia.', 'x'], ['baung', 'Terus kami cari ikan di mana, Pak?', 'x'], ['tuan', 'Silakan tetap mencari ikan. Saya tidak butuh ikannya.', 's'], ['ujang', 'Loh. Baik ya, orangnya?', 's'], [null, 'Orang-orang mulai bernapas lagi.'], ['tuan', 'Tinggal satu. Saya mau beli hujannya juga.', 's'], ['pesirah', 'Hujan? Hujan yang turun dari langit itu?', 'x'], ['tuan', 'Betul. Semua hujan di Layo. Saya bayar sepeti emas.', 's']]);
  await wait(900); await tell('Sepi sebentar. Lalu ada yang ketawa. Lalu semuanya ikut.'); AU.sfx('good'); await lompat(cr); await talk([['baung', 'Hahaha! Jual aja! Memangnya bisa dibawa pulang?', 's'], ['yah', 'Ambil emasnya! Rawa sudah hilang, setidaknya emasnya dapat!', 's'], ['seroja', 'Dia mau beli hujan, Mar! Hahaha! Lucu nian!', 's']]);
  S.f.tawa = await choose(['Ikut ketawa', 'Diam saja'], { mid: 1, q: 'Semua orang ketawa' }) === 0 ? 1 : 0; if (S.f.tawa) { AU.sfx('good'); lompat(cr, 700); } await tell(S.f.tawa ? 'Kamu ikut ketawa. Rasanya lega.' : 'Kamu ingat pesan Nek. Tapi kamu tidak bilang apa-apa.');
  await talk([['tuan', 'Kalau begitu, kepala desa silakan cap jempol di surat ini.', 's'], ['pesirah', 'Loh, di sini sudah ada satu cap jempol. Punya siapa?'], ['tuan', 'Oh, itu sudah lama. Tinggal punya Anda yang kurang.', 's'], ['pesirah', 'Ya sudah, nih. Sah! Hujannya terjual!', 's']]);
  await wait(200); AU.sfx('gong'); shake(2, 500); await wait(1300); await talk([['tuan', 'Sah. Anda semua saksinya.']]); tu.dir = 'u'; await wait(350);
  await turnWater(22 * 16 - R(W.cam.x), 13.4 * 16 - R(W.cam.y), 1, 2600); W.dry = []; AU.music(null); await wait(900); await panTo(24.5, 25.5, 1700); await wait(500); await talk([['gadis', 'Loh... sungainya ke mana?', 'x']]); await panTo(22.6, 15, 900);
  await talk([['tuan', 'Hujannya saya bawa dulu. Permisi.', 's']]); await walkTo(tu, 20.4, 14.4, 44); tu.dir = 'd'; await wait(300); await talk([['tuan', 'Oh ya. Soal bapak Anda.', 'n'], ['tuan', 'Saya turut menyesal.', 's']]); await walkTo(tu, 11, 14.2, 60); await walkTo(tu, 11, 8, 60); off(tu); await wait(300); await talk([['wak', 'Hujannya... beneran diambil.', 'x'], ['baung', 'Tadi aku kan cuma bercanda!', 'x'], ['damar', 'Bapak...', 'x']]);
  await babak(1); await fade(true, 10); off(pe, ...cr); W.ents.push(...hid.filter(e => !W.ents.includes(e))); const b = W.ents.find(e => e.spr === 'baung'); place(37.2, 14.6, 'r'); W.cam.to = null; snapCam(); b.dir = 'u'; await fade(false, 500); await wait(300); await panTo(43, 15, 1400); await wait(700); await panBack(900);
  await talk([['baung', 'Tinggal genangan, Nak. Sampai muara begitu semua. Perahu bapakmu pasti kandas di hilir.', 'x'], ['damar', 'Kujemput. Aku jalan kaki.', 'x'], ['baung', 'Jangan. Tiga hari lewat lumpur, panasnya begini. Orang dewasa saja nggak sampai.', 'x'], ['baung', 'Di perahunya dia aman. Tapi selama airnya nggak balik, dia nggak bisa pulang.'], ['nek', 'Damar! Pulang dulu, Nak! Cepat!', 'x']]);
  try { localStorage.setItem('layo.prolog', '1'); } catch (e) { } S.sea = 1; AU.music('village'); b.dir = 'r'; S.f.boat = 0; adv(0);
}
