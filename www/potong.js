// Editor foto: geser, cubit/zoom, putar, cermin, terang. Hasilnya 4:3, sama dengan bingkai di kartu.
import { $, ikon, lembar, toast } from './ui.js';
const W = 1080, H = 810, MAKS = 5;

export async function muatFoto(sumber) {
  const berkas = typeof sumber === 'string' ? await (await fetch(sumber)).blob() : sumber;
  const b = await createImageBitmap(berkas), s = Math.min(1, 2048 / Math.max(b.width, b.height));
  if (s === 1) return b;
  const kecil = await createImageBitmap(b, { resizeWidth: Math.round(b.width * s), resizeHeight: Math.round(b.height * s), resizeQuality: 'high' });
  b.close(); return kecil;
}

export function potongFoto(gbr, selesai) {
  let putar = 0, cermin = 1, zoom = 1, x = 0, y = 0, terang = 100;
  lembar(`<header class="edit-atas"><button data-tutup>Batal</button><h2>Atur Foto</h2><button class="pakai" id="pakai">Pakai</button></header>
    <div class="bingkai"><canvas width="${W}" height="${H}" aria-label="Geser atau cubit untuk mengatur foto"></canvas><i></i></div>
    <p class="redup">Geser untuk memindahkan, cubit untuk memperbesar</p>
    <label>Perbesar<input type="range" id="zm" min="1" max="${MAKS}" step="0.01" value="1"></label>
    <label>Terang<input type="range" id="tr" min="50" max="150" value="100"></label>
    <div class="alat"><button id="kiri">${ikon('putarKiri')}Putar kiri</button><button id="kanan">${ikon('putarKanan')}Putar kanan</button><button id="cermin">${ikon('cermin')}Cermin</button><button id="ulang">${ikon('ulang')}Ulang</button></div>`, (k, tutup) => {
    const kanvas = $('canvas', k), g = kanvas.getContext('2d');
    const ukuran = () => (putar % 2 ? [gbr.height, gbr.width] : [gbr.width, gbr.height]);
    const skala = () => { const [w, h] = ukuran(); return Math.max(W / w, H / h) * zoom; };
    let antre = 0;
    const gambar = () => {
      // foto tidak boleh meninggalkan celah kosong di dalam bingkai
      const [w, h] = ukuran(), s = skala(), bx = (w * s - W) / 2, by = (h * s - H) / 2;
      x = Math.max(-bx, Math.min(bx, x)); y = Math.max(-by, Math.min(by, y));
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      g.filter = `brightness(${terang}%)`;
      g.translate(W / 2 + x, H / 2 + y); g.scale(cermin * s, s); g.rotate(putar * cermin * Math.PI / 2);
      g.drawImage(gbr, -gbr.width / 2, -gbr.height / 2);
      g.filter = 'none';
    };
    const segar = () => { antre ||= requestAnimationFrame(() => { antre = 0; gambar(); }); };
    // Perbesar dengan titik (px, py) tetap di tempatnya.
    const perbesar = (baru, px = 0, py = 0) => {
      baru = Math.max(1, Math.min(MAKS, baru));
      const r = baru / zoom; x = px - (px - x) * r; y = py - (py - y) * r; zoom = baru;
      $('#zm', k).value = zoom; segar();
    };
    const jari = new Map();
    const titik = e => { const r = kanvas.getBoundingClientRect(), f = W / r.width; return [(e.clientX - r.left) * f - W / 2, (e.clientY - r.top) * f - H / 2]; };
    const ukur = () => { const [a, b] = [...jari.values()]; return { j: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    kanvas.onpointerdown = e => { kanvas.setPointerCapture(e.pointerId); jari.set(e.pointerId, titik(e)); };
    kanvas.onpointermove = e => {
      if (!jari.has(e.pointerId)) return;
      const lalu = jari.get(e.pointerId), kini = titik(e);
      if (jari.size === 1) { jari.set(e.pointerId, kini); x += kini[0] - lalu[0]; y += kini[1] - lalu[1]; return segar(); }
      const a = ukur(); jari.set(e.pointerId, kini); const b = ukur();
      x += b.x - a.x; y += b.y - a.y; perbesar(zoom * (a.j ? b.j / a.j : 1), b.x, b.y);
    };
    kanvas.onpointerup = kanvas.onpointercancel = e => jari.delete(e.pointerId);
    kanvas.onwheel = e => { e.preventDefault(); perbesar(zoom * (e.deltaY < 0 ? 1.1 : .9), ...titik(e)); };
    $('#zm', k).oninput = e => perbesar(Number(e.target.value));
    $('#tr', k).oninput = e => { terang = Number(e.target.value); segar(); };
    const berputar = arah => { putar = (putar + arah * cermin + 4) % 4; [x, y] = [-y * arah, x * arah]; segar(); };
    $('#kiri', k).onclick = () => berputar(-1);
    $('#kanan', k).onclick = () => berputar(1);
    $('#cermin', k).onclick = () => { cermin = -cermin; x = -x; segar(); };
    $('#ulang', k).onclick = () => { putar = x = y = 0; cermin = zoom = 1; terang = 100; $('#zm', k).value = 1; $('#tr', k).value = 100; segar(); };
    $('#pakai', k).onclick = () => {
      try { gambar(); const hasil = kanvas.toDataURL('image/jpeg', .84); tutup(); selesai(hasil); }
      catch { toast('Foto gagal diproses.'); }
    };
    gambar();
  }, 'layar');
}
