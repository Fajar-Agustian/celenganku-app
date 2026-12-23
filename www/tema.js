import { atur } from './simpan.js';
import { batangSistem } from './asli.js';
export const PALET = [
  ['Raspberry', '#BE285F'], ['Merah', '#C62F35'], ['Jingga', '#C2560C'], ['Emas', '#9A7100'], ['Hijau', '#1F7A46'],
  ['Toska', '#0B7A75'], ['Biru', '#1D63C9'], ['Nila', '#4B4FC4'], ['Ungu', '#7E3FB5'], ['Grafit', '#4A4F57'],
];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const campur = (a, b, t) => hex(rgb(a).map((v, i) => v * t + rgb(b)[i] * (1 - t)));
const terang = h => rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; })
  .reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
export function hslKeHex(h, s, l) {
  s /= 100; l /= 100;
  const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return hex([f(0), f(8), f(4)]);
}
const media = matchMedia('(prefers-color-scheme: dark)');
export function terapkan() {
  const gelap = atur.tema === 'gelap' || (atur.tema === 'sistem' && media.matches);
  const w = /^#[0-9a-f]{6}$/i.test(atur.warna) ? atur.warna : '#BE285F';
  const d = document.documentElement, s = d.style;
  d.dataset.tema = gelap ? 'gelap' : 'terang';
  d.dataset.animasi = atur.animasi ? 'ya' : 'tidak';
  s.setProperty('--aksen', w);
  s.setProperty('--di-aksen', terang(w) > .36 ? '#111' : '#fff');
  s.setProperty('--lembut', gelap ? campur(w, '#121214', .24) : w.toUpperCase() === '#BE285F' ? '#FCE4EC' : campur(w, '#FFFFFF', .12));
  s.setProperty('--teks-aksen', gelap ? campur(w, '#FFFFFF', .55) : terang(w) > .25 ? campur(w, '#000000', .6) : w);
  s.setProperty('--teks-lembut', gelap ? campur(w, '#FFFFFF', .35) : campur(w, '#000000', .74));
  batangSistem(gelap);
}
media.addEventListener('change', terapkan);
