// Semua hitungan murni (tanpa DOM), supaya bisa diuji dengan `npm test`.
// Uang disimpan sebagai bilangan bulat satuan terkecil (sen), agar tidak ada selisih pecahan.
export const MATA_UANG = [
  { kode: 'IDR', nama: 'Indonesia Rupiah', simbol: 'Rp', des: 0 },
  { kode: 'USD', nama: 'Dolar Amerika', simbol: '$', des: 2 },
  { kode: 'EUR', nama: 'Euro', simbol: '€', des: 2 },
  { kode: 'MYR', nama: 'Ringgit Malaysia', simbol: 'RM', des: 2 },
  { kode: 'SGD', nama: 'Dolar Singapura', simbol: 'S$', des: 2 },
  { kode: 'SAR', nama: 'Riyal Arab Saudi', simbol: 'SR', des: 2 },
  { kode: 'JPY', nama: 'Yen Jepang', simbol: '¥', des: 0 },
  { kode: 'GBP', nama: 'Pound Inggris', simbol: '£', des: 2 },
  { kode: 'AUD', nama: 'Dolar Australia', simbol: 'A$', des: 2 },
  { kode: 'KRW', nama: 'Won Korea', simbol: '₩', des: 0 },
];
export const uang = kode => MATA_UANG.find(m => m.kode === kode) || MATA_UANG[0];
export const RENCANA = {
  harian: { label: 'Harian', per: 'Perhari', satuan: 'Hari' },
  mingguan: { label: 'Mingguan', per: 'Perminggu', satuan: 'Minggu' },
  bulanan: { label: 'Bulanan', per: 'Perbulan', satuan: 'Bulan' },
};
const MAKS = 1e15;
const ribuan = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function format(n, kode) {
  const m = uang(kode), f = 10 ** m.des, a = Math.abs(Math.round(n));
  const bulat = ribuan(String(Math.floor(a / f)));
  const sisa = a % f ? ',' + String(a % f).padStart(m.des, '0') : '';
  return `${n < 0 ? '-' : ''}${m.simbol}${bulat}${sisa}`;
}
// Teks yang sedang diketik ("5000000" / "12,5") -> teks rapi ("5.000.000" / "12,5")
export function rapikan(teks, kode) {
  const { des } = uang(kode);
  let [a, ...b] = String(teks).replace(/[^\d,]/g, '').split(',');
  a = a.replace(/^0+(?=\d)/, '').slice(0, 13);
  if (!des) return ribuan(a);
  return b.length ? `${ribuan(a || '0')},${b.join('').slice(0, des)}` : ribuan(a);
}
export function urai(teks, kode) {
  const { des } = uang(kode);
  const [a, b = ''] = String(teks).replace(/[^\d,]/g, '').split(',');
  const n = Number(a || 0) * 10 ** des + (des ? Number(b.slice(0, des).padEnd(des, '0')) : 0);
  return Math.min(n, MAKS);
}
export const keTeks = (n, kode) => n ? format(n, kode).slice(uang(kode).simbol.length) : '';

export const terkumpul = c => c.riwayat.reduce((t, r) => t + r.jumlah, 0);
export const tercapai = c => terkumpul(c) >= c.target;
export const persen = c => c.target > 0 ? Math.max(0, Math.min(100, Math.floor(terkumpul(c) / c.target * 100))) : 0;
export const kurang = c => Math.max(0, c.target - terkumpul(c));
export const sisaPeriode = c => c.nominal > 0 ? Math.ceil(kurang(c) / c.nominal) : 0;
export const nominalUntuk = (sisa, periode) => periode > 0 ? Math.ceil(sisa / periode) : 0;

const hari = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
// Berapa kali mengisi dari sekarang sampai tanggal tujuan (minimal 1 bila tanggalnya di depan).
export function periodeSampai(tanggal, rencana, kini = new Date()) {
  const tuju = new Date(tanggal + 'T00:00:00');
  const h = hari(tuju) - hari(kini);
  if (!(h > 0)) return 0;
  if (rencana === 'harian') return h;
  if (rencana === 'mingguan') return Math.max(1, Math.ceil(h / 7));
  const bulan = (tuju.getFullYear() - kini.getFullYear()) * 12 + tuju.getMonth() - kini.getMonth();
  return Math.max(1, bulan + (tuju.getDate() > kini.getDate() ? 1 : 0));
}
export function urutkan(daftar, kunci, naik) {
  const nilai = { nama: c => c.nama.toLowerCase(), target: c => c.target, progres: persen, dibuat: c => c.dibuat }[kunci];
  return [...daftar].sort((a, b) => {
    const x = nilai(a), y = nilai(b);
    const h = typeof x === 'string' ? x.localeCompare(y, 'id') : x - y;
    return naik ? h : -h;
  });
}
// Jadwal untuk @capacitor/local-notifications. weekday: 1 = Minggu.
export function jadwal(c) {
  const [hour, minute] = c.jam.split(':').map(Number), d = new Date(c.dibuat);
  if (c.rencana === 'mingguan') return { weekday: d.getDay() + 1, hour, minute };
  if (c.rencana === 'bulanan') return { day: Math.min(d.getDate(), 28), hour, minute };
  return { hour, minute };
}
// Saring berkas cadangan: hanya data yang bentuknya benar yang diterima.
export function bersihkan(x) {
  const angka = v => Number.isSafeInteger(v) ? v : 0;
  if (!x || typeof x.id !== 'string' || typeof x.nama !== 'string' || !(angka(x.target) > 0)) return null;
  return {
    id: x.id.slice(0, 40), nama: x.nama.slice(0, 60), target: x.target,
    mata: uang(x.mata).kode, rencana: RENCANA[x.rencana] ? x.rencana : 'harian', nominal: Math.max(0, angka(x.nominal)),
    notif: x.notif === true, jam: /^([01]\d|2[0-3]):[0-5]\d$/.test(x.jam) ? x.jam : '12:00',
    foto: typeof x.foto === 'string' && x.foto.startsWith('data:image/') ? x.foto : '',
    dibuat: angka(x.dibuat) || Date.now(),
    riwayat: (Array.isArray(x.riwayat) ? x.riwayat : []).filter(r => Number.isSafeInteger(r?.jumlah))
      .map(r => ({ jumlah: r.jumlah, waktu: angka(r.waktu), catatan: String(r.catatan || '').slice(0, 80) })),
  };
}
