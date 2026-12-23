// Alat bantu tampilan: elemen, ikon, lembar bawah, dialog, toast, konfeti.
import { getar } from './asli.js';
import { atur } from './simpan.js';

export const aman = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, di = document) => di.querySelector(s);
export const $$ = (s, di = document) => [...di.querySelectorAll(s)];

const G = {
  titik: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
  urut: '<path d="M4 6h16M4 12h11M4 18h6"/>',
  naik: '<path d="M7 11.5l5-5 5 5M7 18l5-5 5 5"/>',
  turun: '<path d="M7 6l5 5 5-5M7 12.500l5 5 5-5"/>',
  kanan: '<path d="M9 5l7 7-7 7"/>',
  kiri: '<path d="M15 5l-7 7 7 7"/>',
  tambah: '<path d="M12 4v16M4 12h16"/>',
  kurang: '<path d="M4 12h16"/>',
  foto: '<path d="M14 4H6a3 3 0 00-3 3v11a3 3 0 003 3h11a3 3 0 003-3v-8M19 2v6M16 5h6"/><path d="M6.500 17l3.500-4.500 2.500 3 1.500-1.500 3 3z" fill="currentColor" stroke="none"/>',
  nama: '<path d="M4 9h16M4 15h10"/>',
  seratus: '<rect x="1.500" y="4.500" width="21" height="15" rx="3.500"/><text x="12" y="15.200" text-anchor="middle" font-size="8.500" font-weight="700" fill="currentColor" stroke="none">100</text>',
  kalender: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15.500l2 2 4-4"/>',
  pensil: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
  pilih: '<path d="M6 9l6-6 6 6M6 15l6 6 6-6"/>',
  silang: '<path d="M6 6l12 12M18 6L6 18"/>',
  putarKiri: '<path d="M4 4v6h6M4.500 10a8 8 0 112 7"/>',
  putarKanan: '<path d="M20 4v6h-6M19.500 10a8 8 0 10-2 7"/>',
  cermin: '<path d="M12 3v18M8 7l-5 10h5zM16 7l5 10h-5z"/>',
  ulang: '<path d="M5 12a7 7 0 1012-5M17 3v4h-4"/>',
  centang: '<path d="M5 12.500l5 5L19 7"/>',
  sampah: '<path d="M4 7h16M10 3h4M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
};
export const ikon = n => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${G[n]}</svg>`;

// Bendera digambar sendiri agar sama di semua HP.
const B = {
  IDR: '<path fill="#CE1126" d="M0 0h18v6H0z"/><path fill="#fff" d="M0 6h18v6H0z"/>',
  USD: '<path fill="#fff" d="M0 0h18v12H0z"/><path stroke="#B22234" stroke-width="1.7" d="M0 1h18M0 4.3h18M0 7.7h18M0 11h18"/><path fill="#3C3B6E" d="M0 0h8v6H0z"/>',
  EUR: '<path fill="#039" d="M0 0h18v12H0z"/><circle cx="9" cy="6" r="3.3" fill="none" stroke="#FC0" stroke-width="1.2" stroke-dasharray="1 .73"/>',
  MYR: '<path fill="#fff" d="M0 0h18v12H0z"/><path stroke="#C00" stroke-width="1.5" d="M0 .8h18M0 4h18M0 7.2h18M0 10.4h18"/><path fill="#010066" d="M0 0h9v7H0z"/><circle cx="4" cy="3.5" r="2.2" fill="#FC0"/><circle cx="4.9" cy="3.5" r="1.9" fill="#010066"/>',
  SGD: '<path fill="#fff" d="M0 0h18v12H0z"/><path fill="#EF3340" d="M0 0h18v6H0z"/><circle cx="4" cy="3" r="2" fill="#fff"/><circle cx="5" cy="3" r="1.8" fill="#EF3340"/>',
  SAR: '<path fill="#006C35" d="M0 0h18v12H0z"/><path stroke="#fff" stroke-width="1.2" d="M4 4.5h10M5 8.5h8"/>',
  JPY: '<path fill="#fff" d="M0 0h18v12H0z"/><circle cx="9" cy="6" r="3.4" fill="#BC002D"/>',
  GBP: '<path fill="#012169" d="M0 0h18v12H0z"/><path stroke="#fff" stroke-width="2.4" d="M0 0l18 12M18 0L0 12M9 0v12M0 6h18"/><path stroke="#C8102E" stroke-width="1.3" d="M9 0v12M0 6h18"/>',
  AUD: '<path fill="#012169" d="M0 0h18v12H0z"/><path stroke="#fff" d="M0 0l8 6M8 0L0 6M4 0v6M0 3h8"/><circle cx="13" cy="4" r="1" fill="#fff"/><circle cx="12" cy="9" r="1" fill="#fff"/><circle cx="4" cy="9" r="1.4" fill="#fff"/>',
  KRW: '<path fill="#fff" d="M0 0h18v12H0z"/><path fill="#CD2E3A" d="M5.8 6a3.2 3.2 0 016.4 0z"/><path fill="#0047A0" d="M5.8 6a3.2 3.2 0 006.4 0z"/>',
};
export const bendera = k => `<svg class="bendera" viewBox="0 0 18 12" aria-hidden="true">${B[k]}</svg>`;

export function toast(teks) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = teks;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

// Lembar bawah. `isi` adalah HTML; `siap(kotak, tutup)` memasang aksinya.
// jenis: '' = dari bawah, 'tengah' = dialog, 'layar' = satu layar penuh.
const tumpuk = [];
export function lembar(isi, siap, jenis = '') {
  const l = document.createElement('div');
  l.className = 'tirai ' + jenis;
  const nav = jenis ? '' : `<nav class="lembar-nav"><button class="bulat" data-tutup aria-label="Kembali">${ikon('kiri')}</button><i class="pegang"></i><button class="bulat" data-semua aria-label="Tutup">${ikon('silang')}</button></nav>`;
  l.innerHTML = `<div class="lembar" role="dialog" aria-modal="true">${nav}${isi}</div>`;
  const tutup = () => {
    const i = tumpuk.indexOf(tutup); if (i < 0) return;
    tumpuk.splice(i, 1); l.classList.add('pergi'); setTimeout(() => l.remove(), atur.animasi ? 220 : 0);
  };
  tumpuk.push(tutup);
  l.addEventListener('click', e => {
    if (e.target.closest('[data-semua]')) tutupSemua();
    else if (e.target === l || e.target.closest('[data-tutup]')) tutup();
  });
  // geser bagian atas lembar ke bawah untuk menutup
  const atas = l.querySelector('.lembar-nav');
  if (atas) {
    let awal = null;
    atas.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { awal = e.clientY; atas.setPointerCapture(e.pointerId); } });
    atas.addEventListener('pointerup', e => { if (awal !== null && e.clientY - awal > 60) tutup(); awal = null; });
  }
  document.body.append(l);
  siap?.(l.firstElementChild, tutup);
  return tutup;
}
export const tutupTeratas = () => { const t = tumpuk.at(-1); t?.(); return !!t; };
export const tutupSemua = () => [...tumpuk].forEach(t => t());

export const tanya = (judul, teks, ya = 'Hapus') => new Promise(jawab => {
  let hasil = false;
  const tutup = lembar(`<h2>${aman(judul)}</h2><p class="redup">${aman(teks)}</p><div class="dua"><button class="tbl lunak" data-tutup>Batal</button><button class="tbl penuh">${aman(ya)}</button></div>`, (k, t) => {
    $('.penuh', k).onclick = () => { hasil = true; t(); };
    new MutationObserver((_, o) => { if (k.parentElement.classList.contains('pergi')) { o.disconnect(); jawab(hasil); } })
      .observe(k.parentElement, { attributeFilter: ['class'] });
  }, 'tengah');
});

export function konfeti() {
  if (!atur.animasi) return;
  const k = document.createElement('div'); k.className = 'konfeti';
  const w = ['var(--aksen)', '#FFC53D', '#36CFC9', '#597EF7', '#73D13D'];
  k.innerHTML = Array.from({ length: 36 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${w[i % 5]};animation-delay:${Math.random() * .4}s;--x:${(Math.random() - .5) * 30}vw;--r:${Math.random() * 720}deg"></i>`).join('');
  document.body.append(k); setTimeout(() => k.remove(), 2600);
}

// Efek "ditekan": mengecil selama jari menempel, batal bila layar digulir.
export function pasangTekan() {
  let el;
  const lepas = () => { el?.classList.remove('ditekan'); el = null; };
  addEventListener('pointerdown', e => {
    el = e.target.closest('button,.kartu,[data-tekan]');
    if (el && !el.disabled) { el.classList.add('ditekan'); }
  }, { passive: true });
  addEventListener('pointerup', () => { if (el) getar(); lepas(); }, { passive: true });
  addEventListener('pointercancel', lepas, { passive: true });
  addEventListener('scroll', lepas, { passive: true, capture: true });
}
