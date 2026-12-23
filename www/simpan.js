// Penyimpanan di perangkat (IndexedDB). Tidak ada server.
let db;
const buka = () => db ||= new Promise((ya, gagal) => {
  const r = indexedDB.open('celenganku', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('celengan', { keyPath: 'id' });
  r.onsuccess = () => ya(r.result); r.onerror = () => gagal(r.error);
});
async function tx(mode, kerja) {
  const d = await buka();
  return new Promise((ya, gagal) => {
    const t = d.transaction('celengan', mode), hasil = kerja(t.objectStore('celengan'));
    t.oncomplete = () => ya(hasil?.result); t.onerror = t.onabort = () => gagal(t.error);
  });
}
export const semua = () => tx('readonly', s => s.getAll());
export const taruh = c => tx('readwrite', s => s.put(c));
export const buang = id => tx('readwrite', s => s.delete(id));
export const atur = (() => {
  const awal = { tema: 'sistem', warna: '#BE285F', animasi: true, getar: true, urut: 'nama', naik: true };
  let isi; try { isi = { ...awal, ...JSON.parse(localStorage.getItem('atur')) }; } catch { isi = awal; }
  isi.simpan = () => { try { localStorage.setItem('atur', JSON.stringify(isi)); } catch {} };
  return isi;
})();
