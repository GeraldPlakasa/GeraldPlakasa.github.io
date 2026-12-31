// Isi rumah-rumah di Layo. Tiap rumah denahnya beda, dan isinya mengikuti keadaan pemiliknya:
//  rbaung  Mang Baung, susah: rumah berbentuk perahu, lantai bambu, atap bocor, tanpa kamar mandi
//  rrusli  Mang Rusli, paling susah: lantai tanah, tikar robek, bibit padi yang tidak disentuh
//  rrukiah Bu Rukiah, pas-pasan: satu kasur bertiga, mandi di balik tirai
//  rayu    Cek Ayu, cukup: bengkel tenun, dua kursi yang satunya belum pernah dipakai
//  rjuru   Juru Lelang, berada tapi ketakutan: lorong surat, lima gerendel
//  sdalam  Pesirah, paling berada: porselen, kelambu, dan surat yang tidak pernah dibaca
//  dlanggar bagian dalam langgar.   Rumah Nek (home) dan Pondok Obat (obat) dilengkapi dapur, tempat makan, dan jamban
// Rumah yang tidak punya jamban memakai jamban umum di luar (kakusair, kakus).
'use strict';
const kering = () => S.st >= 0 && S.st < 13, lihat = (x, y, s, o = {}) => ({ x, y, h: 30, f: () => tell(typeof s === 'function' ? s() : s), ...o });
// ganti satu titik "pakai" yang sudah ada di luar rumah
const gantiUse = (m, x, y, u) => { const L = WORLD[m].use, i = L.findIndex(q => Math.abs(q.x - x) < .3 && Math.abs(q.y - y) < .3); if (i < 0) L.push(u); else L[i] = u; };
// pintu yang kadang tertutup: buka() menentukan, tutup() isi pesannya
const pintu = (x, y, to, buka, tutup, o = {}) => ({ x, y, h: 34, get ic() { return buka() ? 'enter' : 'shut'; }, f: () => buka() ? travel(...to) : tutup(), ...o });
Object.assign(UBAH, {
  topibapak: () => (S.st > 12 || W.hideP) && 'kosong',
  tenun0: () => done('dye') && 'tenun1', beras0: () => done('traps') && 'beras1', beras1: () => W.id === 'rrukiah' && (S.st > 12 ? 'beras2' : S.st > 6 && S.st < 13 && 'beras0'),
});
// tetesan dari atap Mang Baung: cuma waktu musim hujan
const tetes = (x, y, d) => ({ x, y, h: 22, soft: 1, fix: 1, ic: 'look', if: () => SEA === 0, draw: (X, Y) => { spr('ember', X, Y); const t = (G.t * .9 + d) % 1.4; if (t < .7) box(X - 1, Y - 62 + t * t * 116, 1, 3, 'bl2'); else if (t < .95) { box(X - 4, Y - 9 - (t - .7) * 12, 1, 1, 'wa3'); box(X + 2, Y - 8 - (t - .7) * 16, 1, 1, 'wa3'); } }, talk: () => tell('Atapnya bocor dua. Kata Mang Baung biar saja, yang satu buat mandi.') });
Object.assign(WORLD, {
  rbaung: {
    name: 'Rumah Mang Baung', music: 'dusk', exits: [keluar(7, 7, ['layo', 4.6, 28, 'd'])],
    use: [lihat(4.2, 4, 'Tempat tidur dari jaring bekas. Katanya kalau malam rasanya seperti di perahu.', { h: 34 }), lihat(11, 3.6, () => done('traps') ? 'Tungku tiga batu. Hari ini ada ikannya.' : 'Tungku tiga batu. Satu panci, satu sendok. Tidak ada yang kedua.'), lihat(9.2, 3.1, () => done('traps') ? 'Tempat berasnya mulai terisi. Ada catatan: jangan langsung habis.' : 'Tempat berasnya kosong. Disapu bersih, seperti baru.'), lihat(1.7, 3.2, 'Dua dayung. Yang satu patah, tapi tetap digantung.', { h: 40 }), lihat(9.6, 6.4, 'Bubu yang belum sempat ditambal. Menjahitnya malam-malam, pakai cahaya bulan.')],
    npcs: [tetes(6.6, 5.2, 0), tetes(8, 4.2, .6)], baskets: [['rb1', 12.2, 3.8, 'kemplang']]
  },
  rrusli: {
    name: 'Rumah Mang Rusli', music: 'darat', exits: [keluar(3, 7, ['darat', 28.8, 16.1, 'd'])],
    use: [lihat(1.9, 3.4, 'Isinya ubi rebus. Berasnya dijual, ubinya yang dimakan.'), lihat(4.6, 2.2, 'Cangkulnya lebih terawat dari rumahnya.', { h: 34 }), lihat(6.7, 3.2, 'Tikar tidur, tipis sekali. Waktu digulung, kelihatan ada gambar petak sawah di baliknya.', { h: 20 }), lihat(4.6, 5, 'Tikar makan. Sobeknya ditambal pakai baju lama.', { h: 16 }), lihat(1.7, 5.4, () => kering() ? 'Air simpanan. Ditutup rapat, diikat dua kali.' : 'Air hujan. Tidak perlu jauh-jauh ke sumur.'), lihat(10.3, 7, () => done('padi') ? 'Tempat bibitnya kosong. Isinya sudah berdiri di sawah.' : 'Bibit padi. Selapar apa pun, yang ini tidak pernah dia sentuh.')], npcs: [{ x: 5.6, y: 4.2, soft: 1, wander: 1.4, h: 16, draw: (X, Y, e) => spr('chicken' + (e.walk ? G.t * 7 % 2 | 0 : 0), X, Y, { flip: e.dir === 'l' }) }]
  },
  rrukiah: {
    name: 'Rumah Bu Rukiah', get music() { return kering() ? 'dusk' : 'village'; }, exits: [keluar(4, 11, ['layo', 16.6, 27, 'd'])],
    use: [lihat(3.2, 4.4, 'Satu kasur untuk bertiga. Buyung tidur di tengah, karena paling sering jatuh.', { h: 34, r: 8 }), lihat(6.4, 2.1, 'Gambar Upik: rumah, pohon, dan empat orang. Yang paling besar digambar di atas perahu.', { h: 34 }), lihat(9, 3.6, 'Perahu dari kulit jeruk. Penumpangnya boneka kain.', { h: 18 }), lihat(3, 8.4, () => kering() ? 'Pancinya besar, apinya kecil. Kayu bakarnya dihitung.' : 'Panci besar. Tutupnya goyang-goyang.'), lihat(5.6, 8.2, () => S.st > 12 ? 'Beras penuh sampai garis paling atas.' : S.st > 6 ? 'Tempat berasnya kosong. Garis pensilnya berhenti di paling bawah.' : 'Di dalamnya ada garis-garis pensil. Berasnya turun satu garis tiap hari.'), lihat(8, 9, 'Tikar makan. Dua piring kecil, satu piring besar yang selalu paling belakang diisi.', { h: 16 }), lihat(9.9, 7.8, 'Pojok mandi di balik tirai. Seember untuk bertiga. Jambannya pakai yang umum, di jerambah.', { h: 36 }), lihat(1.8, 10.8, () => kering() ? 'Airnya tinggal sejengkal.' : 'Gentongnya penuh. Upik menaruh perahu kertas di dalamnya.')],
    npcs: [{ x: 6.1, y: 4.6, soft: 1, fix: 1, h: 18, ic: 'look', draw: (X, Y) => { if (S.f.gelas) { ctx.globalAlpha = .5; box(X - 2, Y - 1, 5, 1, 'wd0'); box(X - 2, Y + 2, 5, 1, 'wd0'); ctx.globalAlpha = 1; return; } box(X - 3, Y - 7, 6, 8, 'ink'); box(X - 2, Y - 6, 4, 6, 'bl2'); box(X - 2, Y - 6, 1, 6, 'wh'); box(X - 2, Y - 6, 4, 1, 'wh'); }, talk: () => tell(S.f.gelas ? 'Ada bekas lingkaran basah di lantai. Tadinya ada segelas air sungai di sini.' : 'Segelas air sungai di samping kasur. Kertasnya bertulisan: PUNYA UPIK. JANGAN DIMINUM.') }], baskets: [['rr1', 10.2, 10, 'daun']]
  },
  rayu: {
    name: 'Rumah Cek Ayu', music: 'village', exits: [keluar(4, 9, ['layo', 37, 25, 'd'])],
    use: [lihat(9, 4.4, () => done('dye') ? 'Kain nikahnya hampir jadi. Lima warna, dan tidak ada benang yang salah jalan.' : 'Kain nikah di alat tenun. Warnanya berhenti di tengah. Kurang tiga.', { h: 50, r: 10 }), lihat(5.6, 3.3, 'Benang, disusun menurut warna. Tiga raknya kosong.', { h: 36 }), lihat(12.4, 3.3, 'Pesanan orang yang belum diambil. Sejak hujan hilang, tidak ada yang menikah.', { h: 36 }), lihat(14.2, 3.5, 'Panci pewarna. Dia juga memasak di sini. Semoga pancinya beda.'), lihat(16, 3.4, 'Piringnya sepasang. Yang satu masih ada label harganya.', { h: 40 }), lihat(13.6, 6.6, 'Meja makan untuk dua orang. Yang dipakai cuma sisi yang ini.'), lihat(15.8, 6.6, 'Kursi yang satu ditutup kain. Belum pernah ada yang duduk di situ.'), lihat(4.9, 8.5, 'Ranjangnya rapi, bantalnya satu.', { h: 34, r: 6 }), lihat(13.1, 10.3, 'Ada sabun wangi. Tamunya jarang, tapi sabunnya selalu baru.'), lihat(16, 10.8, 'Jamban, dengan tutup yang ditenun sendiri. Tidak semua orang sempat seperti ini.')], npcs: [], baskets: [['ra1', 10.6, 10.6 - 8, 'serat']]
  },
  rjuru: {
    name: 'Rumah Juru Lelang', music: 'dusk', exits: [keluar(15, 9, ['layo', 15.4, 9.8, 'd'])],
    use: [lihat(7.5, 7.4, 'Salinan semua surat lelang selama tiga puluh tahun. Tulisannya tidak pernah miring.', { h: 44, r: 40 }), lihat(16.6, 6.6, 'Gerendelnya lima. Empat di antaranya masih baru.', { h: 34 }), lihat(17.6, 4.8, 'Bantal dan tikar di kamar mandi. Rupanya selama ini dia bersembunyi di sini.', { h: 18 }), lihat(3.4, 3.4, () => done('palu') ? 'Tatakan palunya tetap kosong. Katanya lebih enak begitu.' : 'Tatakan palu, kosong. Debunya masih membentuk gambar palu.'), lihat(7.4, 4.3, 'Makan malamnya belum disentuh. Kelihatannya sejak malam lelang.'), lihat(6.4, 2.2, 'Jam dinding. Satu-satunya di Layo. Semua orang tetap memakai matahari.', { h: 40 }), lihat(17.8, 8.8, 'Surat yang belum disalin. Paling atas tertulis: maaf. Lalu dicoret.'), lihat(14.2, 3.7, 'Kloset porselen. Di pinggirnya ada bekas orang ketiduran.')], npcs: []
  },
  sdalam: {
    name: 'Rumah Pesirah', music: 'dusk', exits: [keluar(12, 11, ['snail', 2.2, 3.3, 'd'])],
    use: [lihat(7.4, 10.4, 'Meja makan untuk delapan orang. Yang duduk di sini cuma Pesirah.', { h: 36, r: 20 }), lihat(6.6, 7.4, 'Porselen dari zaman kepala desa pertama. Yang gompal cuma yang sering dipakai.', { h: 50 }), lihat(12.4, 3.4, 'Dapur bercerobong, satu-satunya di Layo. Isinya bubur.', { h: 44, r: 10 }), lihat(2.5, 4.6, () => S.st > 6.4 ? 'Di bawah bantalnya ada buku: Belajar Membaca, Jilid 2.' : 'Di bawah bantalnya ada buku: Belajar Membaca, Jilid 1.', { h: 46, r: 10 }), lihat(7.6, 4.8, 'Setumpuk surat. Semuanya sudah dicap jempol. Tidak ada satu pun yang lipatannya bekas dibuka.'), lihat(14.3, 10, () => S.st > 6.4 ? 'Latihan menulis huruf H. Sampai penuh, bolak-balik.' : 'Kertas latihan menulis huruf A, disembunyikan di bawah meja. Kamu pura-pura tidak lihat.'), lihat(19.2, 9.2, 'Kloset porselen, dibeli dari kota. Jongkoknya tetap sama.'), lihat(19.6, 11, () => kering() ? 'Bak ubin biru. Kosong. Airnya sudah dia bagikan, seember satu rumah.' : 'Bak ubin biru. Airnya bening sampai dasar.'), lihat(10.4, 6.6, 'Jamnya berhenti. Tidak ada yang berani bilang ke Pesirah.', { h: 40 })], npcs: [], baskets: [['sd1', 20.2, 2.9 + 1.6, 'coin', 35]]
  },
  dlanggar: {
    name: 'Langgar', music: 'dusk', exits: [keluar(9, 9, ['layo', 5.6, 12.8, 'd'])], enter: async () => { if (S.f.lgr) return; S.f.lgr = 1; await wait(200); await tell('Kamu melepas sandal di dekat pintu.'); },
    use: [lihat(9, 3, 'Mihrabnya kecil. Lampunya minyak, sama seperti di makam.', { h: 46 }), lihat(5.2, 2.8, 'Kitabnya tua-tua. Diselipi daun sirih supaya tidak dimakan ngengat.'), lihat(11.5, 3.4, 'Mimbar kayu ulin. Dibuat Cik Dolah dari sisa lunas perahu.', { h: 44 }), lihat(1.7, 8.2, () => kering() ? 'Tempat wudu. Airnya dihemat. Ada tulisan: secukupnya, ya.' : 'Tempat wudu. Airnya dingin.', { h: 34, r: 6 }), lihat(11.2, 8.9, 'Sandal, berjajar menghadap keluar. Wak Karim yang membalikkannya satu-satu.', { h: 14 })], npcs: []
  }
});
// ---- pintu di luar ----
gantiUse('layo', 4.6, 27.1, door(4.6, 27.1, ['rbaung', 7, 6.6, 'u']));
gantiUse('layo', 16.6, 26.1, pintu(16.6, 26.1, ['rrukiah', 4, 10.6, 'u'], () => !pro(), () => tell('Dari dalam kedengaran orang ngorok. Tidur paling enak memang pas hujan.')));
gantiUse('layo', 37, 24.1, door(37, 24.1, ['rayu', 4, 8.6, 'u']));
gantiUse('layo', 15.4, 8.9, pintu(15.4, 8.9, ['rjuru', 15, 8.6, 'u'], () => S.st > 4.3, () => juruPintu()));
gantiUse('darat', 28.8, 15.1, pintu(28.8, 15.1, ['rrusli', 3, 6.6, 'u'], () => !pro(), () => tell('Rumah Mang Rusli. Di depannya ada caping cadangan.')));
WORLD.layo.use.push(door(5.6, 11.9, ['dlanggar', 9, 8.6, 'u']), lihat(9, 27.1, () => kering() ? 'Jamban umum. Di bawahnya lumpur. Orang antre sambil menahan napas.' : 'Jamban umum. Kalau pagi antre. Mang Baung selalu nomor satu.', { h: 44 }));
WORLD.hilir.use.push(lihat(31.2, 8.1, 'Jamban pasar. Bayarnya sukarela. Kak Mina tetap mencatat.', { h: 44 }));
WORLD.darat.use.push(lihat(43.4, 9.5, 'Kakus sekolah. Di pintunya ada nama yang sedang di dalam, ditulis kapur. Sekarang: Buyung.', { h: 40 }));
WORLD.snail.use.push(door(2.2, 2.6, ['sdalam', 12, 10.6, 'u'], { if: () => S.st !== 9.2 }));
// ---- Rumah Nek: dapur, tempat makan, jamban ----
WORLD.home.use = [WORLD.home.use[0], lihat(6.3, 2.5, 'Kain punya Ibu, dilipat rapi. Sejak Ibu tidak ada, Nek yang menyimpannya.', { h: 34 }),
  lihat(8.5, 2.2, () => S.st > 12 ? 'Pakunya kosong. Topinya sedang dipakai orangnya.' : 'Topi dan baju Bapak, di paku yang sama sejak dua tahun lalu. Nek mencucinya tiap bulan.', { h: 34 }), lihat(2.2, 6.8, 'Tikar tidur Nek. Katanya kasur cuma bikin orang malas bangun.', { h: 18 }),
  lihat(15, 3.5, () => kering() ? 'Tungkunya menyala sebelah. Kayu dan airnya sama-sama dihemat.' : 'Dua lubang api. Satu buat nasi, satu lagi buat pindang.'), lihat(17.7, 3.5, 'Piringnya empat, padahal kalian cuma berdua. Nek tetap mencuci semuanya.', { h: 40 }),
  lihat(12.8, 3.4, () => S.st === -12 ? 'Air tempayannya dingin. Kamu mencuci muka. Sedikit.' : kering() ? 'Airnya tinggal separuh. Nek menakarnya pakai batok.' : 'Tempayan air, selalu diisi Nek sampai penuh.', { ic: 'hand' }), lihat(17.4, 6.8, 'Ikan gabus dan cabai. Cabainya lebih banyak.'), lihat(12.9, 6.9, 'Beras jatah dari lumbung. Untuk dua orang, tapi Nek selalu minta dilebihkan sedikit.'),
  lihat(14.2, 10.5, () => SEA ? 'Jamban. Di bawahnya lumpur kering. Kamu memutuskan untuk tidak memikirkannya.' : 'Jamban. Lubangnya langsung ke rawa. Ikan di sini gemuk-gemuk.', { h: 20 }), lihat(17.2, 10.3, () => pro() ? 'Airnya dingin sekali. Kamu mandi cepat-cepat, lalu mengaku sudah pakai sabun.' : kering() ? 'Baknya tinggal sejengkal. Mandinya pakai lap basah dulu.' : 'Bak mandi. Airnya sampai tumpah-tumpah.')];
// tudung saji menutup makanan waktu tidak ada adegan makan
WORLD.home.npcs.push({ x: 6, y: 5.5, soft: 1, fix: 1, h: 20, ic: 'look', if: () => S.st < -2 && S.st !== -4 && S.st !== -3 || S.st >= 1 && S.st < 13, draw: (X, Y) => spr('tudung', X, Y), talk: () => tell(S.st < 0 ? 'Di bawah tudung saji ada tempe dan sambal. Jatah siang.' : 'Di bawah tudung saji ada nasi dan garam. Nek bilang lauknya menyusul.') });
