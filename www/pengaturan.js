import * as S from './simpan.js';
import * as A from './asli.js';
import { bersihkan } from './hitung.js';
import { $, $$, ikon, lembar, toast, tanya } from './ui.js';
import { terapkan, PALET, hslKeHex } from './tema.js';
import { cekVersi, infoUpdate } from './pembaruan.js';
const { atur } = S;

const opsi = (id, judul, ket, kanan = ikon('kanan')) => `<button class="opsi" id="${id}"><span>${judul}${ket ? `<small>${ket}</small>` : ''}</span>${kanan}</button>`;
const saklar = (k, judul, ket) => `<div class="opsi"><span>${judul}<small>${ket}</small></span><button class="saklar" role="switch" data-saklar="${k}" aria-checked="${atur[k]}" aria-label="${judul}"></button></div>`;

export function bukaPengaturan(app) {
  const tema = [['sistem', 'Sistem'], ['terang', 'Terang'], ['gelap', 'Gelap']];
  lembar(`<h2>Pengaturan</h2>
  <h3>Mode</h3><div class="segmen"><i></i>${tema.map(([k, v]) => `<button data-tema-pilih="${k}">${v}</button>`).join('')}</div>
  <h3>Warna tampilan</h3><div class="kotak">
    <div class="palet">${PALET.map(([n, w]) => `<button style="background:${w}" data-warna="${w}" aria-label="${n}" title="${n}"></button>`).join('')}</div>
    <div class="racik"><b id="kode"></b><span class="redup"> · racik sendiri</span>
      <label>Warna<input type="range" id="h" min="0" max="359" style="background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)"></label>
      <label>Kepekatan<input type="range" id="s" min="0" max="100" style="background:linear-gradient(90deg,#888,var(--aksen))"></label>
      <label>Terang-gelap<input type="range" id="l" min="20" max="75" style="background:linear-gradient(90deg,#000,var(--aksen),#fff)"></label>
      <input class="masukan" id="hx" placeholder="Atau ketik kode, mis. #BE285F" maxlength="7" autocomplete="off" style="background:var(--latar)">
    </div></div>
  <h3>Kenyamanan</h3><div class="kotak">${saklar('animasi', 'Animasi', 'Matikan bila HP terasa berat')}${saklar('getar', 'Getar saat ditekan', 'Hanya di aplikasi Android')}</div>
  <h3>Notifikasi</h3><div class="kotak">${opsi('coba', 'Coba notifikasi', 'Muncul setelah 5 detik')}${opsi('tepat', 'Pengingat tepat waktu', 'Memeriksa…')}</div>
  <h3>Data (tersimpan di HP ini saja)</h3><div class="kotak">${opsi('cadang', 'Cadangkan data', 'Simpan sebelum ganti HP')}${opsi('pulih', 'Pulihkan data', 'Dari berkas cadangan')}<input type="file" id="bk" accept=".json,application/json" hidden></div>
  <h3>Aplikasi</h3><div class="kotak">${opsi('cek', 'Periksa pembaruan', 'Perlu internet')}${opsi('info', 'Info update', 'Apa yang baru')}</div>
  <p class="bantu" id="versi">Celenganku</p>`, kotak => {
    const tandai = () => {
      $('.segmen i', kotak).style.transform = `translateX(${tema.findIndex(t => t[0] === atur.tema) * 100}%)`;
      $$('[data-tema-pilih]', kotak).forEach(b => b.setAttribute('aria-pressed', b.dataset.temaPilih === atur.tema));
      $$('[data-warna]', kotak).forEach(b => { b.innerHTML = b.dataset.warna === atur.warna ? ikon('centang') : ''; });
      $('#kode', kotak).textContent = atur.warna;
    };
    const pakai = () => { atur.simpan(); terapkan(); tandai(); };
    tandai();
    kotak.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.temaPilih) { atur.tema = b.dataset.temaPilih; pakai(); }
      else if (b.dataset.warna) { atur.warna = b.dataset.warna; pakai(); }
      else if (b.dataset.saklar) { const k = b.dataset.saklar; atur[k] = !atur[k]; b.setAttribute('aria-checked', atur[k]); pakai(); }
    });
    // penggeser warna
    const [r, g, bl] = [1, 3, 5].map(i => parseInt(atur.warna.slice(i, i + 2), 16) / 255);
    const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), d = mx - mn, l = (mx + mn) / 2;
    const h = !d ? 0 : mx === r ? ((g - bl) / d + 6) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4;
    $('#h', kotak).value = Math.round(h * 60); $('#s', kotak).value = Math.round(d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0); $('#l', kotak).value = Math.round(l * 100);
    $('.racik', kotak).addEventListener('input', e => {
      if (e.target.id === 'hx') { const v = '#' + e.target.value.replace(/[^0-9a-f]/gi, ''); if (v.length !== 7) return; atur.warna = v.toUpperCase(); }
      else atur.warna = hslKeHex(+$('#h', kotak).value, +$('#s', kotak).value, +$('#l', kotak).value);
      pakai();
    });
    $('#coba', kotak).onclick = () => A.cobaNotif().then(toast, () => toast('Notifikasi gagal dipasang.'));
    const ketTepat = ya => { $('#tepat small', kotak).textContent = ya ? 'Aktif' : 'Ketuk untuk mengizinkan alarm tepat waktu'; };
    A.tepatWaktu().then(ketTepat);
    $('#tepat', kotak).onclick = () => A.tepatWaktu(true).then(ketTepat);
    $('#cadang', kotak).onclick = () => cadangkan(app.data()).catch(e => { if (!/cancel/i.test(e?.message)) toast('Gagal mencadangkan.'); });
    $('#pulih', kotak).onclick = () => $('#bk', kotak).click();
    $('#bk', kotak).onchange = async e => {
      try {
        const isi = JSON.parse(await e.target.files[0].text()).celengan.map(bersihkan).filter(Boolean);
        if (!isi.length) throw 0;
        if (!await tanya('Pulihkan data?', `${isi.length} celengan akan dimasukkan. Yang sama akan ditimpa.`, 'Pulihkan')) return;
        for (const c of isi) { await S.taruh(c); await A.pasangNotif(c).catch(() => {}); }
        await app.muat(); app.segar(); toast('Data dipulihkan.');
      } catch { toast('Berkas cadangan tidak dikenali.'); }
      e.target.value = '';
    };
    $('#cek', kotak).onclick = () => cekVersi(false);
    $('#info', kotak).onclick = infoUpdate;
    A.P()?.App.getInfo().then(i => { $('#versi', kotak).textContent = `Celenganku versi ${i.version}`; });
  });
}
async function cadangkan(data) {
  const isi = JSON.stringify({ aplikasi: 'Celenganku', celengan: data }), nama = `celenganku-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
  const P = A.P();
  if (P) {
    const { uri } = await P.Filesystem.writeFile({ path: nama, data: isi, directory: 'CACHE', encoding: 'utf8' });
    return P.Share.share({ title: nama, files: [uri] });
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: 'application/json' })); a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
