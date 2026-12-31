// Side quest baru di Layo, Hilir, Darat, dan alam liar. Yang butuh bantuan memakai tanda seru kuning.
// Aturan tiap quest: ada alasan manusiawinya, paling banyak 3 benda (4 surat), ada satu kejutan kecil, dan bantuannya terasa lagi di lelang terakhir.
//  surat2 Bu Halimah   perahu Cik Dolah   salai Bik Nona   obat Mak Itam   tikus Wak Timah   padi Mang Rusli   palu Juru Lelang   buru papan pasar
'use strict';
const KIRIM = ['sk1', 'sk2', 'sk3', 'sk4'], KAYU = [['ky1', 36.4, 32], ['ky2', 20.6, 31], ['ky3', 29.6, 21.6]];
const BURU = [['br1', 'kepitingraja', 'muara', 28.4, 22, 'Kepiting Raja', 'Muara Berkabut', 160, 6], ['br2', 'celengtua', 'talang', 21, 27.8, 'Celeng Tua', 'Hutan Talang', 240, 9], ['br3', 'labibuta', 'lebung', 43.6, 16, 'Labi Buta', 'Layo Lama', 340, 12]];
const SIDE2 = [
  { id: 'surat2', n: 'Surat anak sekolah', d: 'Antar 4 surat: Wak Karim di langgar, Wak Besi, Cek Ayu, dan Bik Nona di rumah salai.', p: () => cnt(...KIRIM) + '/4' },
  { id: 'perahu', n: 'Lunas kayu ulin', d: 'Cari sebatang ulin yang hanyut di Rawa Lebak, di pulau sebelah timur sungai.', p: () => (S.o.ulin ? 1 : 0) + '/1' },
  { id: 'salai', n: 'Hidung Bik Nona', d: 'Cari 3 ikat kayu rambai di Hutan Talang untuk asapnya.', p: () => cnt('ky1', 'ky2', 'ky3') + '/3' },
  { id: 'obat', n: 'Tiga daun', d: 'Jeringau di Layo Hilir saat surut, sambiloto di Hutan Talang, teratai di pulau timur Muara.', p: () => cnt('ob1', 'ob2', 'ob3') + '/3' },
  { id: 'tikus', n: 'Perang tikus', get d() { return S.f.kga ? 'Dorong karung sampai menutup 3 lubang di dalam lumbung, lalu lapor ke Wak Timah.' : 'Usir tikus dari 3 liang di sekitar Layo Darat.'; }, p: () => S.f.kga ? S.f.kgt ? 'Lapor' : 'Lumbung' : cnt('ti1', 'ti2', 'ti3') + '/3' },
  { id: 'padi', n: 'Tanam pas surut', d: 'Tanam bibit di 3 petak sawah Layo Darat. Cuma bisa saat airnya surut.', p: () => cnt('pd1', 'pd2', 'pd3') + '/3' },
  { id: 'palu', n: 'Palu yang dibuang', d: 'Palu Juru Lelang hanyut ke Layo Hilir. Kelihatannya cuma saat airnya surut.', p: () => (S.o.pal ? 1 : 0) + '/1' },
  { id: 'buru', n: 'Papan buruan', d: 'Kepiting Raja di Muara, Celeng Tua di Hutan Talang, Labi Buta di Layo Lama.', p: () => cnt('br1', 'br2', 'br3') + '/3' },
];
const mulai = async id => { S.q[id] = 1; AU.sfx('quest'); toast('Side Quest: ' + SIDE2.find(q => q.id === id).n, 'seru', 3); save(); }, beres = async (id, L) => { S.q[id] = 9; AU.sfx('langka'); toast('Side Quest selesai!', 'quest', 2.4); for (const [k, n] of L) k === 'coin' ? give('coin', n) : await give(k, n); save(); };
async function ambil(it, id) { S.o[id] = 1; await give(it); save(); }
// ---- Bu Halimah: surat untuk orang yang jarang disapa ----
async function guruSurat() {
  if (!S.q.surat2) { await talk([['guru', 'Saya suruh anak-anak menulis surat. Untuk orang yang jarang mereka sapa.'], ['guru', 'Isinya jujur semua. Karena itu saya tidak berani mengantarnya sendiri.', 's'], ['damar', 'Biar aku saja, Bu.', 's']]); await beri('surats'); return mulai('surat2'); }
  S.bag.surats = 0; await talk([['guru', 'Semuanya sudah sampai? Terima kasih, Damar.', 's'], ['guru', 'Masih ada satu lagi. Yang ini buat kamu. Dari Upik.'], [null, '"Kak Damar. Bapakku nggak pernah pulang, jadi aku nggak punya siapa-siapa buat ditunggu."'], [null, '"Kalau bapak Kakak datang, aku boleh ikut nunggu di dermaga? Sekali saja."']]);
  S.f.up = await pilih('Surat dari Upik', ['Boleh. Berkali-kali juga boleh', '(Lipat suratnya baik-baik)']) + 1; if (S.f.up === 1) await talk([['guru', 'Nanti saya sampaikan. Dia pasti datang paling pagi.', 's']]); else await talk([[null, 'Kamu menyimpannya di sebelah surat Bapak.']]); await beres('surat2', [['pena', 1], ['coin', 60]]);
}
const ISI_SURAT = {
  sk1: [[null, 'Wak Karim membacanya pelan. Bibirnya ikut bergerak.'], ['karim', '"Wak, suara Wak merdu. Tapi kalau subuh agak pelan, ya."'], ['karim', '...Baiklah.', 's']],
  sk2: [[null, 'Wak Besi memegangnya jauh-jauh, karena matanya.'], ['wak', '"Kata Ibu, Wak galak. Tapi Wak betulkan gerobakku, nggak minta uang."'], ['wak', 'Siapa yang galak?!', 'x'], [null, 'Suratnya dilipat empat kali, lalu disimpan di kantong baju.']],
  sk3: [['ayu', '"Cek Ayu, kalau nikah undang kami. Kalau nggak nikah, undang juga."'], [null, 'Cek Ayu membacanya sampai dua kali.'], ['ayu', 'Anak-anak ini berbahaya.', 's']],
  sk4: [['nona', '"Bik, ikannya enak. Kami selalu ambil satu tiap pulang sekolah. Maaf."'], ['nona', 'Pantas. Empat tahun kumarahi kucing.', 's']]
};
const kirim = k => async () => { S.o[k] = 1; AU.sfx('item'); await talk(ISI_SURAT[k]); toast(`Surat terkirim ${cnt(...KIRIM)}/4`, 'kertas', 2); save(); };
// ---- Cik Dolah: perahu yang lebih kencang ----
async function dolahPerahu() {
  if (!S.q.perahu) { await talk([['dolah', 'Perahu Mang Baung itu jalannya kayak orang ngantuk.'], ['damar', 'Memang bisa dibikin kencang, Cik?'], ['dolah', 'Bisa! Ganti lunasnya pakai ulin.', 's'], ['dolah', 'Di Rawa Lebak ada sebatang, hanyut dari hulu. Di pulau, seberang sungai besar. Ambilkan, ya.']]); return mulai('perahu'); }
  S.bag.ulin = 0; await talk([['dolah', 'Nah! Ini baru kayu. Pegang, berat kan?', 's']]); await fade(true, 400); AU.sfx('thud'); await wait(400); AU.sfx('thud'); await wait(500); await fade(false, 400); await talk([['dolah', 'Selesai. Sekarang dia lari, bukan jalan.', 's'], ['dolah', 'Tapi perahunya belum punya nama. Tiga puluh tahun Baung manggilnya cuma: hei.']]); const N = ['Si Kencang', 'Air Dalam', 'Pulang']; S.f.np = N[await pilih('Nama untuk perahunya', N)]; S.f.kencang = 1;
  await talk([['dolah', `${S.f.np}. Kutulis di haluan pakai getah damar. Biar nggak luntur.`, 's']]); await beres('perahu', [['besi', 3]]); toast(`${S.f.np} sekarang jauh lebih kencang!`, 'perahu', 3);
}
async function ambilUlin() { await talk([[null, 'Sebatang ulin utuh, terjepit di antara akar. Di atasnya ada yang sedang berjemur.']]); if (await battle(['kepiting', 'kepiting'], { skala: 0 }) === 'lose') return wakeUp(); S.o.ulin = 1; await beri('ulin'); save(); }
// ---- Bik Nona: hidung yang mampet ----
async function nonaSalai() {
  if (!S.q.salai) {
    await talk([['nona', 'Pas nian kamu datang. Tolong cium tiga rak ini.'], ['nona', 'Hidungku mampet. Aku nggak tahu mana yang sudah jadi.']]); const B_ = ['Baunya manis, seperti gula yang hampir gosong.', 'Baunya tajam. Matamu langsung berair.', 'Baunya... seperti sungai.']; for (; ;) { const c = await pilih('Bik Nona menunggu', ['Cium rak kiri', 'Cium rak tengah', 'Cium rak kanan', 'Sudah tahu jawabannya']); if (c < 3) { await tell(B_[c]); continue; } const j = await pilih('Mana yang sudah jadi?', ['Kiri', 'Tengah', 'Kanan']); if (!j) break; await talk([['nona', j === 1 ? 'Itu bukannya gosong? Kucing saja lari.' : 'Itu baru kutaruh tadi pagi.', 's']]); }
    await talk([['nona', 'Kiri. Oke, kucatat: manis.', 's'], ['nona', 'Kayunya tinggal sedikit. Harus rambai, yang lain bikin pahit. Di Hutan Talang ada, tiga ikat saja.']]); return mulai('salai');
  }
  S.bag.kayus = 0; await talk([[null, 'Kayunya dibakar pelan. Asapnya putih, lalu biru.'], ['nona', 'Gimana? Manis?'], [null, 'Bik Nona menurunkan kain penutup mulutnya. Dia menarik napas panjang.'], ['nona', '...Tunggu.', 'x'], ['nona', 'Damar. Ini bau asap, ya?', 'x'], ['damar', 'Iya, Bik.', 's'], ['nona', 'Setahun. Kukira aku sudah lupa.', 's']]); await beres('salai', [['salai', 3], ['serat', 2]]); toast('Rumah Salai sekarang menjual Ikan Salai', 'salai', 3);
}
// ---- Mak Itam: tiga daun ----
async function itamObat() {
  if (!S.q.obat) { await talk([['itam', 'Kebunku kering. Yang tersisa cuma yang liar.'], ['itam', 'Carikan tiga: jeringau, sambiloto, teratai muara. Buat jaga-jaga kalau ada yang sakit lagi.'], ['itam', 'Jeringau di sini, pas surut. Sambiloto di hutan. Teratainya di pulau timur muara, naik perahu.']]); return mulai('obat'); }
  for (const k of ['jer', 'sam', 'ter']) S.bag[k] = 0; await talk([['itam', 'Lengkap. Satu buat demam, satu buat luka, satu buat teh.', 's'], ['damar', 'Tehnya buat orang sakit juga, Mak?'], ['itam', 'Tehnya buat aku.', 's'], ['itam', 'Ini, pakai di leher. Baunya bikin nyamuk pikir-pikir. Orang jahat juga.']]); await beres('obat', [['kalung', 1], ['coin', 90]]);
}
// ---- Wak Timah: perang tikus ----
async function timahTikus() {
  if (!S.q.tikus) { await talk([['timah', 'Selisih empat kaleng minggu ini. Bukan orang. Orang tidak makan karungnya.'], ['timah', 'Liangnya ada tiga, di sekitar sini. Usir mereka. Kucatat sebagai kerja bakti.']]); return mulai('tikus'); }
  if (!S.f.kgt) { S.f.kga = 1; await talk([['timah', 'Yang di luar beres. Sekarang yang di dalam.'], ['timah', 'Lantai lumbungku dilubangi tiga. Tutup pakai karung. Didorong, jangan diangkat.'], ['timah', 'Karungnya sudah tua, kayak aku.', 's']]); save(); return; }
  await talk([['timah', 'Sudah? Semua?'], ['damar', 'Sudah, Wak. Di liang terakhir berasnya disusun rapi. Per kaleng.'], ['timah', '...Mereka mencatat juga?', 'x'], [null, 'Wak Timah diam sebentar. Lalu dia menulis sesuatu di bukunya.'], ['timah', 'Sisakan satu kaleng untuk mereka. Yang rajin harus dihargai.', 's'], ['timah', 'Dan ini kunci cadangan. Baru tiga orang yang pernah kupercaya.']]); await beres('tikus', [['kuncil', 1], ['besi', 2], ['serat', 2]]);
}
async function liang(id) { if (S.q.tikus !== 1 || S.o[id]) return tell(S.o[id] ? 'Liangnya sepi. Ada sebutir beras di depannya, seperti salam perpisahan.' : 'Liang tikus. Dari dalam terdengar bunyi mengunyah.'); const n = cnt('ti1', 'ti2', 'ti3'); AU.sfx('alert'); if (await battle(n < 2 ? ['tikus', 'tikus'] : ['tikus', 'tikus', 'tikus'], { skala: 1, bg: 'darat' }) !== 'win') { if (alive(B.heroes).length) return; return wakeUp(); } S.o[id] = 1; toast(`Liang tikus ${n + 1}/3`, 'beras', 2); if (n === 2) await tell('Di dalamnya ada tumpukan beras, disusun rapi per kaleng.'); save(); }
// ---- Mang Rusli: satu-satunya yang senang airnya turun ----
async function rusliPadi() {
  if (!S.q.padi) { await talk([['rusli', 'Mar. Jangan bilang siapa-siapa, ya.'], ['rusli', 'Aku... senang airnya turun.', 'x'], ['damar', 'Senang?', 'x'], ['rusli', 'Padi lebak ditanamnya memang pas air turun. Tiap tahun kutunggu.'], ['rusli', 'Tapi tahun ini semua orang sedih. Jadi aku senangnya diam-diam.'], ['rusli', 'Bantu tanam tiga petak, ya? Sebelum ada yang marah.']]); await beri('benih'); return mulai('padi'); }
  await talk([['rusli', 'Sudah berdiri semua! Tinggal airnya, Mar. Dikit saja, dari sumur, lewat bambu.', 's'], ['rusli', 'Tapi kemarin kerbau Ujang lewat. Bambunya sekarang menghadap ke mana-mana.']]); await pancuran(); await talk([['rusli', 'Nah, sampai semua! Dengar bunyinya?', 's']]);
  S.bag.benih = 0; const e = act('ibu', 24, 20, 'd'); await walkTo(e, 22.8, 24.4, 70); e.dir = 'l'; await talk([['ibu', 'Rusli! Orang lain kehausan, kamu malah menanam?', 'x'], [null, 'Mang Rusli mengecilkan badannya di balik caping.']]); const c = await pilih('Bu Rukiah marah', ['Kalau nggak ditanam sekarang, kapan makannya?', '(Biarkan Mang Rusli menjawab sendiri)']); S.f.rs = c + 1;
  await talk(c ? [['rusli', 'Aku... nanamnya buat semua orang, Kak.'], [null, 'Suaranya kecil sekali. Tapi Bu Rukiah mendengarnya.'], ['ibu', '...Besok kubantu menyiangi.']] : [['ibu', '...Betul juga.'], ['ibu', 'Ya sudah. Besok kubantu menyiangi.', 's']]); walkTo(e, 24, 18, 60).then(() => off(e));
  await talk([['rusli', 'Kemarau itu nggak jahat, Mar. Cuma nggak pernah ada yang bilang terima kasih ke dia.'], ['rusli', 'Kalau ketemu orangnya, bilang ya. Dari aku.', 's']]); await beres('padi', [['bulir', 1], ['coin', 70]]);
}
async function tanam(id) { if (S.o[id]) return tell('Bibitnya berdiri tegak semua. Kelihatannya betah.'); if (!SEA) return tell('Petaknya masih terendam. Bibitnya bisa hanyut. Surutkan airnya dulu.'); await ketuk(2, 'Tanam bibitnya', [P.x / 16, P.y / 16 - 1], 'step'); S.o[id] = 1; AU.sfx('good'); burst(P.x, P.y - 6, 12, ['gn2', 'lf3', 'mu2'], { v: 50, up: 30 }); toast(`Petak ditanam ${cnt('pd1', 'pd2', 'pd3')}/3`, 'padi', 2); save(); }
// ---- Juru Lelang: palu yang dibuang ----
async function juruPalu() {
  if (!S.q.palu) { await talk([['juru', 'Malam itu paluku kubuang ke sungai. Sekarang aku menyesal.', 'x'], ['damar', 'Bapak mau lelang lagi?', 'x'], ['juru', 'Bukan. Itu palu kakekku. Dia yang bikin gagangnya.'], ['juru', 'Arusnya ke Hilir. Kalau airnya surut, mungkin kelihatan di lumpur seberang sungai.']]); return mulai('palu'); }
  S.bag.paluk = 0; await talk([['juru', 'Masih utuh! Gagangnya digigit ikan sedikit.', 's'], [null, 'Dia mengangkat palunya. Lalu menurunkannya lagi, pelan-pelan.'], ['juru', 'Kamu saja yang simpan. Aku belum pantas.'], ['juru', 'Nanti, kalau ada lelang yang benar, panggil aku. Kupukul sekali saja.', 's']]); await beres('palu', [['palu', 1]]);
}
// ---- papan buruan ----
async function papanBuru() {
  if (pro()) return tell('Papan pengumuman. Dicari: kucing, belang tiga, terakhir terlihat di atas ikan.'); if (S.st < 5) return tell('Papan pengumuman. Semua kertasnya sudah ditempeli cap: Milik T. Kemarau.');
  if (!S.q.buru) { await talk([[null, 'Tiga kertas baru, tulisan Kak Mina. Dicari makhluk yang mengganggu jalan dagang.'], ...BURU.map(q => [null, `${q[5]}. Di ${q[6]}. Upah ${q[7]} koin. Untuk yang sudah Level ${q[8]}.`]), ['mina', 'Bayarnya langsung, begitu dia kabur. Aku punya mata di mana-mana.', 's']]); return mulai('buru'); }
  if (S.q.buru === 1 && cnt('br1', 'br2', 'br3') === 3) { await talk([['mina', 'Tiga-tiganya? Kalian ini mau dagang atau mau perang?', 's'], ['mina', 'Nih, jatuh dari kepala kepiting itu. Nggak ada yang mau beli. Nggak ada yang pantas, katanya.']]); return beres('buru', [['mahkota', 1], ['besi', 4], ['serat', 4]]); }
  return tell(S.q.buru === 9 ? 'Papannya kosong. Ada yang menggambar kepiting tanpa mahkota di pojoknya.' : BURU.map(q => `${q[5]}: ${S.o[q[0]] ? 'sudah kabur' : q[6]}`).join('\n'));
}
const buruan = ([id, f, , x, y, n, , up, lv]) => ({ spr: 'x', hk: 'buruan', x, y, rx: 20, h: SPR['f_' + f][3] + 8, fix: 1, ic: 'alert', if: () => S.q.buru === 1 && !S.o[id], mark: () => 1, draw: (X, Y) => spr('f_' + f, X, Y, { sq: (G.t * 1.6 | 0) % 2 ? .45 : 0 }), talk: async () => { await tell(`${n}. Dia tidak senang kamu mendekat.`); if (!await siap(lv)) return; const r = await battle([f], { bg: W.d.bg, music: 'boss', saran: lv }); if (r === 'lose') return wakeUp(); if (r !== 'win') return; S.o[id] = 1; give('coin', up); toast(`Buruan ${cnt('br1', 'br2', 'br3')}/3`, 'kertas', 2.4); save(); } });
for (const q of BURU) WORLD[q[2]].npcs.push(buruan(q));
for (const [id, x, y] of KAYU) WORLD.talang.npcs.push({ ...glow_('kayus', id, x, y, () => S.q.salai === 1) });
WORLD.talang.npcs.push(glow_('sam', 'ob2', 16.6, 8.4, () => S.q.obat === 1, 0)); WORLD.muara.npcs.push(glow_('ter', 'ob3', 37.2, 8.4, () => S.q.obat === 1, 0));
WORLD.lebak.npcs.push({ spr: 'x', hk: 'glow', x: 38.4, y: 31, rx: 16, h: 24, fix: 1, ic: 'hand', if: () => S.q.perahu === 1 && !S.o.ulin, mark: () => 1, draw: (X, Y) => spr('ulin', X, Y), talk: ambilUlin });
// ---- siapa memakai tanda apa. Yang bisa diselesaikan (1) ditaruh sebelum yang baru (3) ----
const siapQ = (map, spr, id, buka, penuh, f) => HK.push({ map, spr, m: 1, if: () => S.q[id] === 1 && penuh(), f }, { map, spr, m: 3, if: () => !S.q[id] && buka(), f });
siapQ('darat', 'guru', 'surat2', () => S.st > 4, () => cnt(...KIRIM) === 4, guruSurat);
HK.push(...[['sk1', 'layo', 'karim'], ['sk2', 'layo', 'wak'], ['sk3', 'layo', 'ayu'], ['sk4', 'hilir', 'nona']].map(([k, map, spr]) => ({ map, spr, m: 1, if: () => S.q.surat2 === 1 && !S.o[k], f: kirim(k) })));
siapQ('hilir', 'dolah', 'perahu', () => S.st > 4 && S.f.boat, () => S.o.ulin, dolahPerahu);
siapQ('hilir', 'nona', 'salai', () => S.st > 4.2, () => cnt('ky1', 'ky2', 'ky3') === 3, nonaSalai);
siapQ('hilir', 'itam', 'obat', () => S.st >= 5, () => cnt('ob1', 'ob2', 'ob3') === 3, itamObat);
siapQ('darat', 'timah', 'tikus', () => S.st > 4, () => cnt('ti1', 'ti2', 'ti3') === 3 && (!S.f.kga || S.f.kgt), timahTikus);
siapQ('darat', 'rusli', 'padi', () => S.st >= 5, () => cnt('pd1', 'pd2', 'pd3') === 3, rusliPadi);
siapQ('layo', 'bapak', 'palu', () => S.st > 4.3, () => S.o.pal, juruPalu);
siapQ('hilir', 'papan', 'buru', () => S.st >= 5, () => cnt('br1', 'br2', 'br3') === 3, papanBuru);
// empat tetangga lama: tanda seru waktu mereka mulai butuh bantuan
HK.push({ map: 'layo', spr: 'baung', m: 3, if: () => S.st >= 3 && S.st < 13 && !S.q.traps }, { map: 'layo', spr: 'ujang', m: 3, if: () => S.st >= 3 && S.st < 13 && !S.q.buf }, { map: 'layo', spr: 'yah', m: 3, if: () => S.st > 4 && S.st < 13 && !S.q.sand }, { map: 'layo', spr: 'ayu', m: 3, if: () => S.st > 4 && S.st < 13 && !S.q.dye });
// ================= lelang terakhir dan epilog =================
const TAWAR2 = [['dolah', 'perahu', 2.6, 6.6], ['itam', 'obat', 17, 6.8], ['guru', 'surat2', 16.4, 9.1], ['nona', 'salai', 2.2, 8.8], ['rusli', 'padi', 3.4, 9.6], ['bapak', 'palu', 9, 8.6], ['timah', 'tikus', 17.6, 8.6]];
async function tawar2(L, bid) {
  const K = { dolah: [['dolah', 'Tuliku. Enak nian empat puluh tahun nggak pernah disuruh. Kulepas.', 's']], itam: [['itam', 'Gunting pusarku. Tiga ratus bayi. Termasuk kalian semua.']], guru: [['guru', 'Buku absen ini. Empat puluh tahun kami menjaga satu baris.']], nona: [['nona', 'Resep asapku. Baru saja aku bisa menciumnya lagi.']], rusli: [['rusli', 'Kemarau. Maaf. Cuma aku yang menyukainya. Kulepas.', 'x'], ['tuan', '...Anda suka kemarau?', 'n']], bapak: [['juru', 'Suara lelangku. Sesudah hari ini aku pensiun.']], timah: [['timah', 'Buku jatahku. Empat puluh tahun, tidak pernah selisih satu kaleng pun.']] }, I_ = { dolah: 'perahu', itam: 'daun', guru: 'buku', nona: 'salai', rusli: 'padi', bapak: 'palu', timah: 'beras' };
  if (L.length > 1) await talk([[null, 'Yang dari Hilir dan Darat ikut maju, satu per satu.']]); for (const [n, , x, y] of L) { const e = W.ents.find(q => q.spr === n && Math.hypot(q.x / 16 - x, q.y / 16 - y) < 1.2); if (e) await walkTo(e, 8.6, 7.2, 90); await bid(n, K[n], 1, [I_[n]]); if (e) walkTo(e, x, y, 90).then(() => { e.dir = 'u'; }); }
}
function epilogKampung(a, d) {
  const h = ['perahu', 'salai', 'obat'].filter(d).length; a('hilir', h > 1 ? 'Pasar Hilir terapung lagi. Buku utang Kak Mina diganti baru. Sekarang orang menulis namanya sendiri.' : 'Separuh lapak di Pasar Hilir tidak pernah kembali. Yang tersisa menyebutnya pasar saja.', h > 1 ? 's' : 'x');
  if (S.f.rk) a('darat', S.f.up === 1 ? 'Pesirah lulus membaca di bulan ketiga. Teman sebangkunya Upik, yang tiap sore ikut menunggu di dermaga.' : 'Pesirah lulus membaca di bulan ketiga. Surat pertamanya dibacakan keras-keras, sampai baris paling bawah.', 's');
  a('sawah', d('padi') ? 'Waktu airnya turun lagi, Mang Rusli tidak perlu senang diam-diam. Sekampung ikut menanam.' : 'Mang Rusli pindah ke desa lain. Katanya di sana orang boleh menyukai kemarau.', d('padi') ? 's' : 'x');
}
