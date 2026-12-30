// Isi permainan: jurus, barang, pahlawan, makhluk
'use strict';
const EL = { hit: { n: 'Strike', c: 'wh' }, fire: { n: 'Fire', c: 'or1' }, water: { n: 'Water', c: 'bl2' }, wind: { n: 'Wind', c: 'gn2' }, mud: { n: 'Mud', c: 'mu3' } };
// t: one all ally party self. k: phys mag heal buff
const SK = {
  ember: { n: 'Ember Pole', el: 'fire', jp: 4, t: 'one', k: 'phys', p: 1.4, d: 'Damage Fire ke satu musuh.' },
  sweep: { n: 'Reed Sweep', el: 'hit', jp: 5, t: 'all', k: 'phys', p: .85, d: 'Sapuan rendah. Kena semua musuh.' },
  kindle: { n: 'Kindle', jp: 6, t: 'party', k: 'buff', st: 'atkUp', d: 'ATK semua Party naik selama 3 giliran.' },
  wild: { n: 'Grassfire', el: 'fire', jp: 11, t: 'all', k: 'phys', p: 1.15, st: 'burn', ch: .4, d: 'Damage Fire ke semua musuh. Bisa bikin Burn.' },
  jaw: { n: 'White Jaw', el: 'hit', jp: 14, t: 'one', k: 'phys', p: 2.4, brk: 2, d: 'Ajaran Nyai Putih. Damage besar, kurangi 2 Shield.' },
  broth: { n: 'Warm Broth', jp: 4, t: 'ally', k: 'heal', p: 1.8, d: 'Pulihkan HP satu teman.' },
  needle: { n: 'Rain Needle', el: 'water', jp: 4, t: 'one', k: 'mag', p: 1.35, d: 'Damage Water ke satu musuh.' },
  weave: { n: 'Tight Weave', jp: 6, t: 'party', k: 'buff', st: 'defUp', d: 'DEF semua Party naik selama 3 giliran.' },
  gust: { n: 'East Wind', el: 'wind', jp: 8, t: 'all', k: 'mag', p: .95, d: 'Damage Wind ke semua musuh.' },
  mercy: { n: 'Soft Rain', jp: 11, t: 'party', k: 'heal', p: 1.2, cure: 1, d: 'Pulihkan HP semua Party dan hapus status buruk.' },
  wake: { n: 'Call Home', jp: 13, t: 'ally', k: 'heal', p: 1.5, rev: 1, d: 'Bangunkan teman yang KO.' },
  grief: { n: 'River\'s Grief', el: 'water', jp: 15, t: 'all', k: 'mag', p: 1.55, d: 'Ajaran Antu Banyu. Damage Water ke semua musuh.' },
  slam: { n: 'Mud Slam', el: 'mud', jp: 5, t: 'one', k: 'phys', p: 1.5, d: 'Damage Mud ke satu musuh.' },
  net: { n: 'Cast Net', jp: 6, t: 'all', k: 'net', st: 'slow', ch: .5, d: 'Kurangi 1 Shield semua musuh. Bisa bikin Slow.' },
  belly: { n: 'Big Belly', jp: 5, t: 'self', k: 'buff', st: 'taunt', d: 'Tapah menahan semua serangan selama 2 giliran.' },
  slide: { n: 'Mudslide', el: 'mud', jp: 10, t: 'all', k: 'phys', p: 1.1, st: 'slow', ch: .35, d: 'Damage Mud ke semua musuh. Bisa bikin Slow.' },
  roar: { n: 'Kakek\'s Roar', el: 'wind', jp: 13, t: 'all', k: 'phys', p: 1.3, st: 'weak', ch: .5, d: 'Ajaran Kakek. Kena semua musuh, bisa bikin Weak.' },
};
const HERO = {
  damar: { n: 'Damar', base: { hp: 64, jp: 16, atk: 13, mag: 9, def: 9, spd: 11 }, gr: { hp: 11.5, jp: 3, atk: 2.7, mag: 1.6, def: 1.7, spd: .5 }, sk: [[1, 'ember'], [3, 'sweep'], [5, 'kindle'], [8, 'wild'], ['seal3', 'jaw']], eq: { w: 'galah1', a: 'baju1', c: null } },
  seroja: { n: 'Seroja', base: { hp: 52, jp: 26, atk: 9, mag: 14, def: 7, spd: 12 }, gr: { hp: 8.8, jp: 5, atk: 1.6, mag: 2.8, def: 1.5, spd: .55 }, sk: [[1, 'broth'], [1, 'needle'], [3, 'weave'], [5, 'gust'], [7, 'mercy'], [9, 'wake'], ['seal1', 'grief']], eq: { w: 'kipas1', a: 'baju1', c: null } },
  tapah: { n: 'Tapah', base: { hp: 86, jp: 12, atk: 15, mag: 6, def: 12, spd: 8 }, gr: { hp: 14, jp: 2.5, atk: 2.9, mag: 1, def: 2.2, spd: .4 }, sk: [[1, 'slam'], [1, 'net'], [6, 'belly'], [8, 'slide'], ['seal2', 'roar']], eq: { w: 'serkap1', a: 'baju1', c: null } },
};
const IT = {
  kemplang: { n: 'Kemplang', ic: 'kemplang', t: 'use', hp: 60, price: 15, d: 'Kerupuk ikan panggang. Pulihkan 60 HP.' },
  pindangk: { n: 'Pindang Kuning', ic: 'pindangk', t: 'use', hp: 170, price: 45, d: 'Sup ikan yang segar. Pulihkan 170 HP.' },
  pindangm: { n: 'Pindang Merah', ic: 'pindangm', t: 'use', hp: 150, all: 1, price: 95, d: 'Sup ikan pedas. Semua Party pulih 150 HP.' },
  biji: { n: 'Biji Teratai', ic: 'biji', t: 'use', jp: 26, price: 34, d: 'Camilan rawa. Pulihkan 26 MP.' },
  daun: { n: 'Daun Sirih', ic: 'daun', t: 'use', cure: 1, price: 12, d: 'Dipakai saat Battle. Hapus Poison, Burn, Slow, dan Weak.' },
  garam: { n: 'Minyak Angin', ic: 'garam', t: 'use', rev: 1, price: 70, d: 'Oleskan ke teman yang KO. Dia bangun dengan setengah HP.' },
  obor: { n: 'Obor Getah', ic: 'obor', t: 'bomb', el: 'fire', dmg: 65, price: 30, d: 'Dilempar saat Battle. Damage Fire ke semua musuh.' },
  galah1: { n: 'Galah Perahu', ic: 'galah', t: 'w', who: 'damar', atk: 3, price: 0, d: 'Tongkat untuk mendorong perahu.' },
  galah2: { n: 'Galah Ulin', ic: 'galah', t: 'w', who: 'damar', atk: 10, price: 120, d: 'Dari kayu ulin. Keras dan berat.' },
  galah3: { n: 'Galah Besi', ic: 'galah', t: 'w', who: 'damar', atk: 19, price: 380, d: 'Ujungnya dipasangi besi oleh Wak Besi.' },
  galah4: { n: 'Galah Pendiri', ic: 'galah', t: 'w', who: 'damar', atk: 29, mag: 6, d: 'Dulunya tombak Sang Pendiri.' },
  kipas1: { n: 'Kipas Purun', ic: 'kipas', t: 'w', who: 'seroja', mag: 3, price: 0, d: 'Dianyam dari purun, rumput rawa.' },
  kipas2: { n: 'Kipas Magenta', ic: 'kipas', t: 'w', who: 'seroja', mag: 10, price: 120, d: 'Purunnya dicelup warna magenta.' },
  kipas3: { n: 'Kipas Teratai', ic: 'kipas', t: 'w', who: 'seroja', mag: 19, price: 380, d: 'Bunyinya seperti hujan kena daun.' },
  kipas4: { n: 'Kipas Songket', ic: 'kipas', t: 'w', who: 'seroja', mag: 28, spd: 3, d: 'Dari kain tenunan Cek Ayu.' },
  serkap1: { n: 'Serkap Bambu', ic: 'serkap', t: 'w', who: 'tapah', atk: 4, price: 0, d: 'Kurungan bambu untuk menangkap ikan.' },
  serkap2: { n: 'Serkap Rotan', ic: 'serkap', t: 'w', who: 'tapah', atk: 12, price: 130, d: 'Diikat dobel, jadi lebih kuat.' },
  serkap3: { n: 'Serkap Besi', ic: 'serkap', t: 'w', who: 'tapah', atk: 22, price: 400, d: 'Berat sekali. Buaya saja mikir dulu.' },
  serkap4: { n: 'Serkap Tua', ic: 'serkap', t: 'w', who: 'tapah', atk: 31, def: 4, d: 'Penuh bekas gigitan buaya.' },
  baju1: { n: 'Baju Kerja', ic: 'baju', t: 'a', def: 2, price: 0, d: 'Baju sehari-hari. Bau sungai.' },
  baju2: { n: 'Rompi Tebal', ic: 'baju', t: 'a', def: 7, hp: 10, price: 100, d: 'Kain tiga lapis.' },
  baju3: { n: 'Rompi Kulit', ic: 'baju', t: 'a', def: 14, hp: 25, price: 340, d: 'Kaku di awal, lama-lama enak dipakai.' },
  baju4: { n: 'Baju Adat', ic: 'baju', t: 'a', def: 20, hp: 45, jp: 10, d: 'Merah marun dan emas. Untuk hari penting.' },
  tali: { n: 'Benang Merah', ic: 'jimat', t: 'c', def: 5, hp: 30, d: 'Mang Baung mengikatnya di semua perahu.' },
  telepuk: { n: 'Bunga Telepuk', ic: 'jimat', t: 'c', mag: 5, jp: 12, d: 'Teratai kecil yang dikeringkan. Masih wangi.' },
  lonceng: { n: 'Lonceng Kerbau', ic: 'jimat', t: 'c', spd: 4, atk: 3, d: 'Langkah jadi lebih ringan.' },
  taring: { n: 'Taring Buaya', ic: 'jimat', t: 'c', atk: 7, d: 'Copot sendiri, bukan hasil berburu.' },
  sisik: { n: 'Sisik Nyai Putih', ic: 'jimat', t: 'c', atk: 5, mag: 5, def: 5, spd: 2, d: 'Selalu dingin, biar siang bolong.' },
  lantern: { n: 'Lentera', ic: 'light', t: 'key', d: 'Bisa memanggil atau menyurutkan air di tiang belang.' },
  half: { n: 'Surat Nek', ic: 'kertas', t: 'key', d: 'Surat jual hujan. Ada cap jempol Nek.' },
  surat: { n: 'Surat Bapak', ic: 'kertas', t: 'key', d: 'Pilih untuk membaca.', f: () => bacaSurat() },
  bajub: { n: 'Baju Bapak', ic: 'baju', t: 'key', d: 'Sobek di bahu kiri, dijahit dobel oleh Cek Ayu.' },
  susu: { n: 'Susu Kerbau', ic: 'susu', t: 'key', d: 'Untuk manisan kesukaan Bapak.' },
  purun: { n: 'Seikat Purun', ic: 'daun', t: 'key', d: 'Rumput rawa untuk anyaman Seroja.' },
  sand: { n: 'Pasir Lubuk', ic: 'pasir', t: 'key', d: 'Pasir halus untuk Bik Yah.' },
  dye1: { n: 'Kulit Bakau', ic: 'kulit', t: 'key', d: 'Pewarna untuk Cek Ayu.' },
  dye2: { n: 'Daun Jambu Biji', ic: 'daun', t: 'key', d: 'Pewarna untuk Cek Ayu.' },
  dye3: { n: 'Akar Mengkudu', ic: 'kulit', t: 'key', d: 'Pewarna untuk Cek Ayu. Baunya kuat.' },
  traps: { n: 'Bubu', ic: 'serkap', t: 'key', d: 'Perangkap ikan punya Mang Baung.' },
};
// makhluk. hab: wet | dry. sk: [bobot, id]
const ES = {
  hit: { n: '', k: 'phys', p: 1, t: 'one' }, spine: { n: 'Spine Flick', k: 'phys', p: 1.35, t: 'one' }, drain: { n: 'Long Drink', k: 'mag', p: 1.1, t: 'one', drain: .6 }, lash: { n: 'Grass Lash', k: 'phys', p: .7, t: 'all' }, choke: { n: 'Tangle', k: 'mag', p: .8, t: 'one', st: 'slow', ch: .7 }, gulp: { n: 'Gulp', k: 'phys', p: 1.6, t: 'one' }, scorch: { n: 'Scorch', k: 'mag', p: 1.2, t: 'one', el: 'fire', st: 'burn', ch: .45 }, spread: { n: 'Spread', k: 'mag', p: .75, t: 'all', el: 'fire', st: 'burn', ch: .2 },
  gore: { n: 'Gore', k: 'phys', p: 1.55, t: 'one' }, sting: { n: 'Hundred Feet', k: 'phys', p: 1.05, t: 'one', st: 'poison', ch: .6 }, steal: { n: 'Collect Fee', k: 'phys', p: .9, t: 'one', steal: 12 }, spit: { n: 'Venom Spit', k: 'mag', p: 1.3, t: 'one', st: 'poison', ch: .5 }, sway: { n: 'Sway', k: 'mag', p: .5, t: 'all', st: 'weak', ch: .4 }, shell: { n: 'Shell Up', k: 'buff', st: 'defUp', t: 'self' }, snap: { n: 'Snap', k: 'phys', p: 1.5, t: 'one' }, roll: { n: 'Death Roll', k: 'phys', p: 1.8, t: 'one' }, lure: { n: 'Drowned Light', k: 'mag', p: 1.2, t: 'one', st: 'weak', ch: .4 }, cold: { n: 'Cold Hands', k: 'mag', p: .8, t: 'all' }, pour: { n: 'Bottled Storm', k: 'mag', p: .95, t: 'all', el: 'water' }, stamp: { n: 'Overdue', k: 'mag', p: 1.35, t: 'one', st: 'weak', ch: .5 }, audit: { n: 'Audit', k: 'mag', p: .8, t: 'all', st: 'slow', ch: .3 }, choked: { n: 'Mouthful of Dust', k: 'phys', p: 1.4, t: 'one', st: 'weak', ch: .3 }, repo: { n: 'Repossess', k: 'phys', p: .95, t: 'all' },
  wail: { n: 'Wail', k: 'mag', p: .75, t: 'all', st: 'weak', ch: .35 }, pull: { n: 'Pull Under', k: 'phys', p: 1.45, t: 'one', st: 'slow', ch: .4 }, tideC: { n: 'Air sungai tertarik mundur...', charge: 'tide' }, tide: { n: 'The River Comes', k: 'mag', p: 1.45, t: 'all', el: 'water' }, claw: { n: 'Claw', k: 'phys', p: 1.25, t: 'one' }, crouchC: { n: 'Kakek menahan napas...', charge: 'leap' }, leap: { n: 'The Leap', k: 'phys', p: 1.4, t: 'all' }, moonroar: { n: 'Roar', k: 'mag', p: .8, t: 'all', st: 'weak', ch: .4 }, jaws: { n: 'Old Jaws', k: 'phys', p: 1.5, t: 'one' }, tail: { n: 'Tail', k: 'phys', p: .85, t: 'all' }, sinkC: { n: 'Nyai Putih menyelam...', charge: 'rise' }, rise: { n: 'Rise', k: 'phys', p: 1.55, t: 'all' }, bask: { n: 'Bask', k: 'heal', p: .04, t: 'self' }, bid: { n: 'Lowball', k: 'mag', p: 1.25, t: 'one', st: 'weak', ch: .4 }, para: { n: 'Parasol', k: 'phys', p: 1.4, t: 'one' }, shade: { n: 'Fine Print', k: 'mag', p: .85, t: 'all', st: 'slow', ch: .35 }, dryup: { n: 'closes his ledger. The water leaves.', turn: 1 }, glare: { n: 'Noon', k: 'mag', p: .85, t: 'all', el: 'fire', st: 'burn', ch: .3 }, crush: { n: 'Cracked Fist', k: 'phys', p: 1.5, t: 'one' }, hundredC: { n: 'Sang Kemarau menarik napas panjang...', charge: 'hundred' }, hundred: { n: 'Hundred Dry Days', k: 'mag', p: 1.5, t: 'all', el: 'fire' },
};
const EN = {
  betok: { n: 'Betok', hp: 40, atk: 11, mag: 8, def: 5, spd: 10, xp: 13, g: 8, sh: 2, wk: ['wind', 'fire'], ai: [[3, 'hit'], [1, 'spine']], drop: ['kemplang', .2] },
  lintah: { n: 'Lintah Rawa', hab: 'wet', hp: 48, atk: 11, mag: 11, def: 3, spd: 7, xp: 14, g: 8, sh: 2, wk: ['fire', 'hit'], ai: [[2, 'hit'], [2, 'drain']], drop: ['daun', .25] },
  kumpai: { n: 'Rumput Hidup', hab: 'wet', hp: 81, atk: 16, mag: 14, def: 8, spd: 6, xp: 20, g: 11, sh: 3, wk: ['fire', 'wind'], ai: [[3, 'hit'], [1, 'lash'], [2, 'choke']], drop: ['biji', .2] },
  toman: { n: 'Toman', hab: 'wet', hp: 106, atk: 21, mag: 9, def: 8, spd: 14, xp: 26, g: 14, sh: 3, wk: ['mud', 'wind'], ai: [[3, 'hit'], [2, 'gulp']], drop: ['kemplang', .35] },
  apilebak: { n: 'Api Lebak', hab: 'dry', hp: 64, atk: 13, mag: 16, def: 6, spd: 13, xp: 21, g: 12, sh: 2, wk: ['water', 'mud'], rs: ['fire'], ai: [[1, 'hit'], [3, 'scorch'], [1, 'spread']], drop: ['obor', .3] },
  beruk: { n: 'Beruk Pencuri', hp: 142, atk: 29, mag: 12, def: 10, spd: 17, xp: 32, g: 34, sh: 2, wk: ['hit', 'fire'], ai: [[3, 'hit'], [2, 'steal']], drop: ['kemplang', .4] },
  celeng: { n: 'Celeng Arang', hab: 'dry', hp: 187, atk: 33, mag: 10, def: 13, spd: 11, xp: 37, g: 18, sh: 3, wk: ['water', 'wind'], ai: [[3, 'hit'], [2, 'gore']], drop: ['pindangk', .15] },
  kelabang: { n: 'Kelabang Karat', hab: 'dry', hp: 158, atk: 30, mag: 18, def: 16, spd: 13, xp: 36, g: 18, sh: 3, wk: ['fire', 'water'], ai: [[2, 'hit'], [3, 'sting']], drop: ['daun', .4] },
  tedung: { n: 'Ular Tedung', hp: 158, atk: 32, mag: 28, def: 9, spd: 16, xp: 38, g: 20, sh: 2, wk: ['wind', 'hit'], ai: [[2, 'hit'], [2, 'spit'], [1, 'sway']], drop: ['daun', .4] },
  labi: { n: 'Labi-labi', hab: 'wet', hp: 292, atk: 45, mag: 18, def: 28, spd: 7, xp: 56, g: 32, sh: 4, wk: ['mud', 'fire'], ai: [[3, 'hit'], [1, 'shell'], [2, 'snap']], drop: ['pindangk', .25] },
  buaya: { n: 'Buaya Muda', hab: 'wet', hp: 354, atk: 51, mag: 15, def: 18, spd: 11, xp: 64, g: 36, sh: 3, wk: ['wind', 'fire'], ai: [[3, 'hit'], [2, 'roll']], drop: ['pindangk', .3] },
  hanyut: { n: 'Roh Hanyut', hab: 'wet', hp: 270, atk: 32, mag: 49, def: 12, spd: 14, xp: 60, g: 30, sh: 3, wk: ['hit', 'wind'], rs: ['water'], ai: [[1, 'hit'], [3, 'lure'], [2, 'cold']], drop: ['biji', .35] },
  tempayan: { n: 'Tempayan Hujan', hab: 'dry', hp: 462, atk: 58, mag: 52, def: 30, spd: 8, xp: 86, g: 52, sh: 4, wk: ['hit', 'mud'], rs: ['water'], ai: [[3, 'hit'], [2, 'pour']], drop: ['biji', .4] },
  kerani: { n: 'Kerani Kertas', hab: 'dry', hp: 392, atk: 42, mag: 62, def: 18, spd: 17, xp: 84, g: 60, sh: 3, wk: ['fire', 'water'], ai: [[1, 'hit'], [3, 'stamp'], [2, 'audit']], drop: ['garam', .2] },
  debu: { n: 'Penjaga Debu', hab: 'dry', hp: 518, atk: 66, mag: 25, def: 24, spd: 12, xp: 94, g: 64, sh: 4, wk: ['water', 'wind'], ai: [[3, 'hit'], [2, 'choked'], [1, 'repo']], drop: ['pindangm', .2] },
  antubanyu: { n: 'Antu Banyu', boss: 1, hab: 'wet', hp: 800, atk: 23, mag: 24, def: 9, spd: 11, xp: 130, g: 120, sh: 5, wk: ['fire', 'wind'], rs: ['water'], ai: [[3, 'pull'], [2, 'wail'], [2, 'tideC']] },
  belang: { n: 'Kakek', boss: 1, hab: 'dry', hp: 2350, atk: 40, mag: 34, def: 16, spd: 15, xp: 300, g: 240, sh: 5, wk: ['water', 'mud'], ai: [[4, 'claw'], [2, 'moonroar'], [2, 'crouchC']] },
  putih: { n: 'Nyai Putih', boss: 1, hab: 'wet', hp: 3700, atk: 63, mag: 51, def: 24, spd: 11, xp: 560, g: 400, sh: 6, wk: ['wind', 'fire'], rs: ['water'], ai: [[3, 'jaws'], [2, 'tail'], [2, 'sinkC'], [1, 'bask']] },
  tuan: { n: 'Tuan Kemarau', boss: 1, hab: 'dry', hp: 3300, atk: 62, mag: 66, def: 24, spd: 16, xp: 0, g: 0, sh: 5, wk: ['hit', 'water'], ai: [[3, 'para'], [3, 'bid'], [2, 'shade']] },
  kemarau: { n: 'Sang Kemarau', boss: 1, hab: 'dry', hp: 5700, atk: 82, mag: 79, def: 27, spd: 13, xp: 900, g: 0, sh: 7, wk: ['water', 'mud'], rs: ['fire'], ai: [[3, 'crush'], [3, 'glare'], [2, 'hundredC']] },
};
const STN = { poison: 'Poison', burn: 'Burn', slow: 'Slow', weak: 'Weak', atkUp: 'ATK Up', defUp: 'DEF Up', taunt: 'Big Belly' }, GOOD = new Set(['atkUp', 'defUp', 'taunt']);
const need = l => Math.floor(20 * Math.pow(l, 1.55));
function statOf(m) { const h = HERO[m.id], s = {}; for (const k in h.base) s[k] = Math.round(h.base[k] + h.gr[k] * (m.lv - 1)); for (const q of Object.values(m.eq || {})) if (q) for (const k in s) s[k] += IT[q][k] || 0; return s; }
const skillsOf = m => HERO[m.id].sk.filter(([l]) => typeof l === 'number' ? l <= m.lv : (S.f.seal || 0) >= +l.slice(4)).map(([, s]) => s);
const newHero = (id, lv) => { const m = { id, lv, xp: 0, eq: { ...HERO[id].eq }, hp: 1, jp: 1 }; const s = statOf(m); m.hp = s.hp; m.jp = s.jp; return m; };
function dmgCalc(a, d, sk, o = {}) { const A = (sk.k === 'mag' ? a.mag : a.atk) * (a.st.atkUp ? 1.3 : 1) * (a.st.weak ? .72 : 1), D = d.def * (d.st.defUp ? 1.45 : 1) * (sk.k === 'mag' ? .8 : 1); let v = A * (sk.p || 1) * 2 * A / (A + D * 1.35); if (o.weak) v *= 1.35; if (o.resist) v *= .55; if (d.broken) v *= 1.55; if (d.guard || d.st.taunt) v *= .5; v *= .93 + Math.random() * .14; return Math.max(1, Math.round(v * (o.mul || 1))); }
