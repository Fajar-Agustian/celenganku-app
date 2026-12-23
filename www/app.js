import * as H from './hitung.js';
import * as S from './simpan.js';
import * as A from './asli.js';
import { $, $$, aman, ikon, bendera, toast, lembar, tanya, konfeti, pasangTekan, tutupTeratas, tutupSemua } from './ui.js';
import { terapkan } from './tema.js';
import { muatFoto, potongFoto } from './potong.js';
import { bukaPengaturan } from './pengaturan.js';
import { cekVersi } from './pembaruan.js';

const { atur } = S, app = $('#app');
let data = [], tab = 'jalan', draf = null, dalam = 0, posisi = 0, rute = '#/';
const ke = h => { location.hash = h; };
const kembali = () => (dalam > 0 ? history.back() : ke('#/'));
const cari = id => data.find(c => c.id === id);

const cincin = p => `<div class="cincin" role="img" aria-label="${p}%"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16.2"/><circle cx="18" cy="18" r="16.2" stroke-dasharray="101.8" stroke-dashoffset="${101.8 * (1 - p / 100)}" ${p ? '' : 'visibility="hidden"'}/></svg><span>${p}%</span></div>`;
const gambar = c => c.foto ? `<img class="gambar" src="${c.foto}" alt="" decoding="async" loading="lazy">` : `<div class="gambar">${ikon('foto')}</div>`;
const perPeriode = c => c.nominal ? `${H.format(c.nominal, c.mata)} ${H.RENCANA[c.rencana].per}` : 'Tanpa rencana pengisian';
const sisaTeks = c => H.tercapai(c) ? 'Tercapai 🎉' : c.nominal ? `${H.sisaPeriode(c)} ${H.RENCANA[c.rencana].satuan} Lagi` : `Kurang ${H.format(H.kurang(c), c.mata)}`;
const NAMA_URUT = { nama: 'Nama Tabungan', target: 'Target Tabungan', progres: 'Progres', dibuat: 'Tanggal Dibuat' };

/* ---------- Beranda ---------- */
function beranda() {
  const isi = H.urutkan(data.filter(c => H.tercapai(c) === (tab === 'capai')), atur.urut, atur.naik);
  return `<div class="halaman beranda">
  <div class="atas-kanan"><button class="bulat" data-aksi="menu" aria-label="Pengaturan">${ikon('titik')}</button></div>
  <h1>Celenganku</h1>
  <div class="baris"><button class="chip ${tab === 'jalan' ? 'aktif' : ''}" data-aksi="tab" data-nilai="jalan">Berlangsung</button><button class="chip ${tab === 'capai' ? 'aktif' : ''}" data-aksi="tab" data-nilai="capai">Tercapai</button></div>
  <div class="baris urutan"><button class="chip" data-aksi="urut">${ikon('urut')}${NAMA_URUT[atur.urut]}</button><button class="chip" data-aksi="arah">${ikon(atur.naik ? 'naik' : 'turun')}${atur.naik ? 'Meningkat' : 'Menurun'}</button></div>
  <div class="daftar">${isi.map((c, i) => `<button class="kartu" data-aksi="buka" data-nilai="${aman(c.id)}" style="animation-delay:${Math.min(i, 6) * 50}ms">
    <header><h2>${aman(c.nama)}</h2>${ikon('kanan')}</header>${gambar(c)}
    <div class="angka"><div><b>${H.format(c.target, c.mata)}</b><small>${perPeriode(c)}</small></div>${cincin(H.persen(c))}</div>
    <footer>${sisaTeks(c)}</footer></button>`).join('')}</div>
  ${isi.length ? '' : `<div class="kosong"><b>${tab === 'jalan' ? 'Belum ada celengan' : 'Belum ada yang tercapai'}</b>${tab === 'jalan' ? 'Ketuk Tambah Celengan untuk mulai menabung.' : 'Celengan yang sudah penuh muncul di sini.'}</div>`}
  <button class="fab" data-aksi="baru">${ikon('tambah')}Tambah Celengan</button></div>`;
}

/* ---------- Tambah / ubah ---------- */
const drafBaru = c => ({
  id: c?.id || (crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)),
  lama: !!c, foto: c?.foto || '', nama: c?.nama || '', mata: c?.mata || 'IDR', rencana: c?.rencana || 'harian',
  target: H.keTeks(c?.target, c?.mata || 'IDR'), nominal: H.keTeks(c?.nominal, c?.mata || 'IDR'), notif: c?.notif || false, jam: c?.jam || '12:00',
});
function formulir() {
  const d = draf, m = H.uang(d.mata), n = ['harian', 'mingguan', 'bulanan'].indexOf(d.rencana);
  return `<div class="halaman">
  <div class="kepala"><button class="bulat" data-aksi="kembali" aria-label="Kembali">${ikon('kiri')}</button>${d.lama ? '<h2>Ubah</h2>' : ''}<button class="simpan" data-aksi="simpan">Simpan</button></div>
  <button class="pilih-foto lebar ${d.foto ? 'ada' : ''}" style="margin:0" data-aksi="foto" aria-label="Pilih foto">${d.foto ? `<img src="${d.foto}" alt="">` : ikon('foto')}</button>
  <input type="file" id="berkas" accept="image/*" hidden>
  <div class="kotak">
    <label class="isi-baris">${ikon('nama')}<div><input id="nama" placeholder="Nama Tabungan" maxlength="60" value="${aman(d.nama)}" autocomplete="off"></div></label>
    <label class="isi-baris">${ikon('seratus')}<div><input id="target" placeholder="Target Tabungan" inputmode="${m.des ? 'decimal' : 'numeric'}" value="${d.target}" autocomplete="off"></div></label>
    <button class="isi-baris" data-aksi="mata">${bendera(d.mata)}<div><span><small>Mata Uang</small>${m.nama} ( ${m.simbol} )</span><span class="kanan">${ikon('pilih')}</span></div></button>
  </div>
  <h2 class="judul">Rencana Pengisian</h2>
  <div class="segmen"><i style="transform:translateX(${n * 100}%)"></i>${Object.entries(H.RENCANA).map(([k, v]) => `<button data-aksi="rencana" data-nilai="${k}" aria-pressed="${k === d.rencana}">${v.label}</button>`).join('')}</div>
  <div class="nominal"><input id="nominal" placeholder="Nominal Pengisian" inputmode="${m.des ? 'decimal' : 'numeric'}" value="${d.nominal}" autocomplete="off"><button data-aksi="tanggal" aria-label="Hitung dari tanggal tujuan">${ikon('kalender')}</button></div>
  <p class="bantu">Masih bingung mengisi rencana pengisian ?<button data-aksi="kalkulator">Hitung Dengan Kalkulator Target</button></p>
  <h2 class="judul">Notifikasi</h2>
  <div class="kotak notif ${d.notif ? 'nyala' : ''}"><button class="jam" data-aksi="jam" aria-label="Atur jam"><b>${d.jam}</b><span>${ikon('pensil')}</span></button><button class="saklar" role="switch" aria-checked="${d.notif}" aria-label="Notifikasi" data-aksi="notif"></button></div>
  </div>`;
}
async function simpanDraf() {
  const d = draf, nama = d.nama.trim(), target = H.urai(d.target, d.mata);
  if (!nama) { toast('Isi nama tabungan dulu.'); return $('#nama').focus(); }
  if (!target) { toast('Isi target tabungan dulu.'); return $('#target').focus(); }
  const lama = cari(d.id);
  const c = { id: d.id, nama, target, mata: d.mata, rencana: d.rencana, nominal: H.urai(d.nominal, d.mata), notif: d.notif, jam: d.jam, foto: d.foto, dibuat: lama?.dibuat || Date.now(), riwayat: lama?.riwayat || [] };
  if (!await tulis(c)) return;
  draf = null; tab = H.tercapai(c) ? 'capai' : 'jalan';
  kembali(); A.getar('MEDIUM');
  A.pasangNotif(c).catch(() => toast('Tersimpan, tapi pengingat gagal dipasang.'));
}
async function tulis(c) {
  try { await S.taruh(c); } catch { toast('Gagal menyimpan. Periksa ruang penyimpanan HP.'); return false; }
  const i = data.findIndex(x => x.id === c.id);
  if (i < 0) data.push(c); else data[i] = c;
  return true;
}
// Buka editor dulu; foto baru dipakai setelah diatur.
async function aturFoto(sumber) {
  const d = draf;
  try {
    const gbr = await muatFoto(sumber);
    if (draf !== d) return;
    potongFoto(gbr, hasil => { d.foto = hasil; d.sumber = sumber; if (draf === d) tampil(''); });
  } catch { toast('Foto tidak bisa dibuka. Pilih foto lain.'); }
}
function menuFoto() {
  if (!draf.foto) return $('#berkas').click();
  pilihan('Foto', [['atur', '<span>Atur ulang (potong, putar, terang)</span>'], ['ganti', '<span>Ganti foto</span>'], ['hapus', '<span>Hapus foto</span>']], '', k => {
    if (k === 'atur') aturFoto(draf.sumber || draf.foto);
    else if (k === 'ganti') $('#berkas').click();
    else { draf.foto = ''; draf.sumber = null; tampil(''); }
  });
}

/* ---------- Detail ---------- */
function detail(c) {
  const t = H.terkumpul(c), tgl = w => new Date(w).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="halaman">
  <div class="kepala"><button class="bulat" data-aksi="kembali" aria-label="Kembali">${ikon('kiri')}</button><h2>${aman(c.nama)}</h2><button class="bulat" data-aksi="ubah" data-nilai="${aman(c.id)}" aria-label="Ubah">${ikon('pensil')}</button></div>
  ${gambar(c)}
  <div class="ringkas"><span class="redup">Terkumpul</span><b>${H.format(t, c.mata)}</b><div class="meter"><i style="width:${H.persen(c)}%"></i></div><span class="redup">${H.persen(c)}% dari ${H.format(c.target, c.mata)}</span></div>
  <div class="dua"><button class="tbl penuh" data-aksi="isi" data-nilai="1">${ikon('tambah')}Isi Tabungan</button><button class="tbl lunak" data-aksi="isi" data-nilai="-1" ${t > 0 ? '' : 'disabled style="opacity:.45"'}>${ikon('kurang')}Ambil</button></div>
  <div class="kotak">
    <div class="info"><span class="redup">Kekurangan</span><b>${H.format(H.kurang(c), c.mata)}</b></div>
    <div class="info"><span class="redup">Rencana</span><b>${perPeriode(c)}</b></div>
    <div class="info"><span class="redup">Perkiraan</span><b class="plus">${sisaTeks(c)}</b></div>
    <div class="info"><span class="redup">Notifikasi</span><b>${c.notif ? (H.tercapai(c) ? 'Berhenti (sudah tercapai)' : c.jam) : 'Mati'}</b></div>
  </div>
  <h2 class="judul">Riwayat</h2>
  ${c.riwayat.length ? `<div class="kotak" style="margin:0">${c.riwayat.map((r, i) => `<button class="info" style="width:100%;text-align:left" data-aksi="hapus-catatan" data-nilai="${i}"><span>${aman(r.catatan || (r.jumlah > 0 ? 'Isi tabungan' : 'Ambil tabungan'))}<small>${tgl(r.waktu)}</small></span><b class="${r.jumlah > 0 ? 'plus' : ''}">${r.jumlah > 0 ? '+' : ''}${H.format(r.jumlah, c.mata)}</b></button>`).reverse().join('')}</div>` : '<p class="redup" style="text-align:center;padding:1rem">Belum ada catatan.</p>'}
  <button class="tbl lunak lebar" data-aksi="hapus">${ikon('sampah')}Hapus Celengan</button></div>`;
}
// Simpan perubahan isi celengan, atur ulang pengingat, rayakan bila baru tercapai.
async function ubahRiwayat(c, riwayat) {
  const sudah = H.tercapai(c), baru = { ...c, riwayat };
  if (!await tulis(baru)) return;
  tampil('');
  A.pasangNotif(baru).catch(() => {});
  if (!sudah && H.tercapai(baru)) { konfeti(); A.getar('HEAVY'); toast('Selamat, target tercapai! 🎉'); }
}
function isiUang(c, arah) {
  const m = H.uang(c.mata), saran = arah > 0 ? Math.min(c.nominal, H.kurang(c)) : 0;
  lembar(`<h2>${arah > 0 ? 'Isi Tabungan' : 'Ambil Tabungan'}</h2>
    <input class="masukan" id="jumlah" placeholder="Jumlah (${m.simbol})" inputmode="${m.des ? 'decimal' : 'numeric'}" value="${H.keTeks(saran, c.mata)}" autocomplete="off">
    <input class="masukan" id="catatan" placeholder="Catatan (boleh kosong)" maxlength="80" autocomplete="off">
    <button class="tbl penuh lebar" id="ok">Simpan</button>`, (k, tutup) => {
    const j = $('#jumlah', k);
    j.oninput = () => { j.value = H.rapikan(j.value, c.mata); };
    $('#ok', k).onclick = () => {
      const n = H.urai(j.value, c.mata);
      if (!n) return toast('Isi jumlahnya dulu.');
      if (arah < 0 && n > H.terkumpul(c)) return toast('Jumlah melebihi isi celengan.');
      tutup(); ubahRiwayat(c, [...c.riwayat, { jumlah: arah * n, waktu: Date.now(), catatan: $('#catatan', k).value.trim() }]);
    };
  });
}

/* ---------- Lembar pendukung formulir ---------- */
function pilihan(judul, daftar, terpilih, pilih) {
  lembar(`<h2>${judul}</h2><div class="kotak">${daftar.map(([k, isi]) => `<button class="opsi" data-k="${k}">${isi}${k === terpilih ? ikon('centang') : ''}</button>`).join('')}</div>`, (kotak, tutup) => {
    kotak.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { tutup(); pilih(b.dataset.k); } };
  });
}
const besok = () => { const d = new Date(Date.now() + 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
// Kalkulator: dari target + lama/tanggal, hitung nominal tiap periode.
function kalkulator(pakaiTanggal) {
  const d = draf, m = H.uang(d.mata), satuan = H.RENCANA[d.rencana].satuan.toLowerCase();
  lembar(`<h2>${pakaiTanggal ? 'Tanggal Tujuan' : 'Kalkulator Target'}</h2>
    <input class="masukan" id="kt" placeholder="Target Tabungan (${m.simbol})" inputmode="${m.des ? 'decimal' : 'numeric'}" value="${d.target}" autocomplete="off">
    ${pakaiTanggal ? `<h3>Ingin tercapai pada</h3><input class="masukan" id="kw" type="date" min="${besok()}">` : `<input class="masukan" id="kn" placeholder="Ingin tercapai dalam berapa ${satuan}?" inputmode="numeric" autocomplete="off">`}
    <p class="bantu" id="hasil">Hasil hitungan muncul di sini.</p><button class="tbl penuh lebar" id="pakai">Pakai Hasil Ini</button>`, (k, tutup) => {
    let nominal = 0;
    const kt = $('#kt', k), hitung = () => {
      kt.value = H.rapikan(kt.value, d.mata);
      const n = pakaiTanggal ? (($('#kw', k).value) ? H.periodeSampai($('#kw', k).value, d.rencana) : 0) : Math.min(100000, Number($('#kn', k).value.replace(/\D/g, '')));
      nominal = H.nominalUntuk(H.urai(kt.value, d.mata), n);
      $('#hasil', k).textContent = nominal ? `Isi ${H.format(nominal, d.mata)} ${H.RENCANA[d.rencana].per.toLowerCase()} selama ${n} ${satuan}.` : 'Hasil hitungan muncul di sini.';
    };
    k.addEventListener('input', hitung);
    $('#pakai', k).onclick = () => {
      if (!nominal) return toast('Lengkapi dulu isiannya.');
      d.target = kt.value; d.nominal = H.keTeks(nominal, d.mata); tutup(); tampil('');
    };
  });
}
function pilihJam() {
  lembar(`<h2>Jam Pengingat</h2><input class="masukan" id="wk" type="time" value="${draf.jam}"><button class="tbl penuh lebar" id="ok">Pakai Jam Ini</button>`, (k, tutup) => {
    $('#ok', k).onclick = async () => { const v = $('#wk', k).value; if (v) { draf.jam = v; tutup(); if (!draf.notif) await nyalakanNotif(); tampil(''); } };
  });
}
async function nyalakanNotif() {
  if (await A.izinNotif().catch(() => false)) draf.notif = true;
  else toast('Izin notifikasi ditolak. Aktifkan di Pengaturan HP.');
}

/* ---------- Aksi ---------- */
const sekarang = () => cari(rute.split('/')[2]);
const AKSI = {
  menu: () => bukaPengaturan({ data: () => data, muat, segar: () => tampil('') }),
  tab: v => { tab = v; tampil(''); },
  urut: () => pilihan('Urutkan', Object.entries(NAMA_URUT).map(([k, v]) => [k, `<span>${v}</span>`]), atur.urut, k => { atur.urut = k; atur.simpan(); tampil(''); }),
  arah: () => { atur.naik = !atur.naik; atur.simpan(); tampil(''); },
  buka: v => ke(`#/detail/${v}`),
  baru: () => { draf = drafBaru(); ke('#/baru'); },
  ubah: v => { draf = drafBaru(cari(v)); ke(`#/ubah/${v}`); },
  kembali,
  simpan: simpanDraf,
  foto: menuFoto,
  mata: () => pilihan('Mata Uang', H.MATA_UANG.map(m => [m.kode, `${bendera(m.kode)}<span>${m.nama} ( ${m.simbol} )</span>`]), draf.mata, k => {
    draf.mata = k; draf.target = H.rapikan(draf.target, k); draf.nominal = H.rapikan(draf.nominal, k); tampil('');
  }),
  rencana: v => {
    draf.rencana = v;
    const s = $('.segmen'); $('i', s).style.transform = `translateX(${Object.keys(H.RENCANA).indexOf(v) * 100}%)`;
    $$('button', s).forEach(b => b.setAttribute('aria-pressed', b.dataset.nilai === v));
  },
  tanggal: () => kalkulator(true),
  kalkulator: () => kalkulator(false),
  jam: pilihJam,
  notif: async () => {
    if (draf.notif) draf.notif = false; else await nyalakanNotif();
    $('.saklar').setAttribute('aria-checked', draf.notif); $('.notif').classList.toggle('nyala', draf.notif);
  },
  isi: v => isiUang(sekarang(), Number(v)),
  hapus: async () => {
    const c = sekarang();
    if (!await tanya('Hapus celengan?', `"${c.nama}" dan riwayatnya akan hilang.`)) return;
    await S.buang(c.id); await A.batalNotif(c.id); data = data.filter(x => x.id !== c.id); kembali();
  },
  'hapus-catatan': async v => {
    const c = sekarang();
    if (await tanya('Hapus catatan ini?', 'Jumlah tabungan akan dihitung ulang.')) ubahRiwayat(c, c.riwayat.filter((_, i) => i !== Number(v)));
  },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-aksi]'); if (b) AKSI[b.dataset.aksi](b.dataset.nilai); });
app.addEventListener('input', e => {
  const i = e.target; if (!draf || !['nama', 'target', 'nominal'].includes(i.id)) return;
  if (i.id !== 'nama') i.value = H.rapikan(i.value, draf.mata);
  draf[i.id] = i.value;
});
app.addEventListener('change', e => {
  if (e.target.id !== 'berkas' || !e.target.files[0]) return;
  aturFoto(e.target.files[0]); e.target.value = '';
});

/* ---------- Rute ---------- */
function tampil(arah) {
  const [, nama = '', id] = rute.split('/');
  let html;
  if (nama === 'detail' && cari(id)) html = detail(cari(id));
  else if (nama === 'baru' || nama === 'ubah') { draf ||= drafBaru(cari(id)); html = formulir(); }
  else html = beranda();
  const y = scrollY;
  app.innerHTML = html;
  if (arah) app.firstElementChild.classList.add(arah);
  else $$('.kartu,.meter i', app).forEach(k => { k.style.animation = 'none'; });
  scrollTo(0, arah === 'masuk' ? 0 : arah === 'mundur' ? posisi : y);
}
addEventListener('hashchange', () => {
  const tingkat = h => h.startsWith('#/ubah') ? 2 : h.length > 2 ? 1 : 0;
  const baru = location.hash || '#/', maju = tingkat(baru) > tingkat(rute);
  if (rute === '#/') posisi = scrollY;
  dalam = Math.max(0, dalam + (maju ? 1 : -1));
  rute = baru; tutupSemua();
  if (!/#\/(baru|ubah)/.test(baru)) draf = null;
  tampil(maju ? 'masuk' : 'mundur');
});
async function muat() {
  try { data = await S.semua(); } catch { toast('Data tidak bisa dibuka.'); }
}

terapkan();
pasangTekan();
await muat();
rute = location.hash || '#/';
tampil('');

const P = A.P();
if (P) {
  P.App.addListener('backButton', () => { if (tutupTeratas()) return; if (rute !== '#/') kembali(); else P.App.exitApp(); });
  P.LocalNotifications.addListener('localNotificationActionPerformed', e => { const k = e.notification.extra?.ke; if (k) ke(k); });
  data.forEach(c => c.notif && A.pasangNotif(c).catch(() => {}));
  cekVersi(true);
}
