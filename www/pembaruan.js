// Pembaruan dalam aplikasi: cek rilis terbaru di GitHub, unduh APK, lalu buka pemasang Android.
// Hanya bagian ini yang memakai internet; sisanya offline.
import { P } from './asli.js';
import { $, aman, lembar, toast } from './ui.js';

const json = async url => (await fetch(url, { cache: 'no-store' }));
const repo = async () => { try { return (await (await fetch('versi.json')).json()).repo; } catch { return ''; } };

export async function cekVersi(diam) {
  const N = P(); if (!N) return diam || toast('Pembaruan hanya berjalan di APK.');
  try {
    const { build, version } = await N.App.getInfo();
    const r = await json(`https://api.github.com/repos/${await repo()}/releases/latest`);
    if (r.status === 404) return diam || toast('Belum ada rilis, atau repo GitHub masih privat.');
    if (!r.ok) throw new Error(r.status);
    const rilis = await r.json(), apk = rilis.assets.find(a => a.name.endsWith('.apk'));
    if (apk && Number(rilis.tag_name.slice(1)) > Number(build)) return tawarkan(N.Unduh, rilis, apk.browser_download_url);
    if (!diam) toast(`Belum ada versi baru. Kamu memakai ${version}.`);
  } catch { if (!diam) toast(navigator.onLine ? 'Gagal memeriksa. Coba lagi sebentar.' : 'Tidak ada internet.'); }
}
function tawarkan(U, rilis, url) {
  if ($('#pasang')) return;
  lembar(`<h2>${aman(rilis.name)} tersedia</h2><p class="redup" style="white-space:pre-line" id="st">${aman(rilis.body || 'Versi baru siap dipasang.')}</p>
    <button class="tbl penuh lebar" id="pasang">Perbarui sekarang</button><button class="tbl lunak lebar" data-tutup>Nanti</button>`, k => {
    const ya = $('#pasang', k), status = $('#st', k);
    let siap = false;
    const pasang = async () => { const { izin } = await U.pasang(); if (!izin) status.textContent = 'Izinkan Celenganku memasang aplikasi, kembali ke sini, lalu ketuk Pasang.'; };
    ya.onclick = async () => {
      if (siap) return pasang();
      ya.disabled = true;
      const gagal = () => { status.textContent = 'Unduhan gagal. Coba lagi.'; ya.disabled = false; };
      try {
        const { id } = await U.unduhApk({ url });
        const pantau = async () => {
          const s = await U.statusApk({ id });
          if (s.gagal) return gagal();
          if (s.selesai) { siap = true; ya.disabled = false; ya.textContent = 'Pasang'; status.textContent = 'Unduhan selesai.'; return pasang(); }
          status.textContent = `Mengunduh ${s.persen}%`; setTimeout(() => pantau().catch(gagal), 800);
        };
        await pantau();
      } catch { gagal(); }
    };
  });
}
// Riwayat perubahan: dari GitHub bila ada internet, kalau tidak dari CATATAN bawaan.
export async function infoUpdate() {
  let daftar;
  try {
    const r = await json(`https://api.github.com/repos/${await repo()}/releases?per_page=10`);
    if (r.ok) daftar = (await r.json()).map(x => [x.name, x.body]);
  } catch {}
  if (!daftar?.length) {
    const teks = await fetch('catatan.txt').then(r => r.ok ? r.text() : '').catch(() => '');
    daftar = [['Versi terpasang', teks || 'Belum ada catatan.']];
  }
  lembar(`<h2>Info Update</h2>${daftar.map(([n, b]) => `<h3>${aman(n || '')}</h3><p style="white-space:pre-line">${aman(b || '')}</p>`).join('')}`);
}
