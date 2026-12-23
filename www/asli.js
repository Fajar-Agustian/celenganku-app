// Jembatan ke fitur Android. Di browser biasa semua fungsi ini diam saja.
import { jadwal, format, RENCANA, tercapai } from './hitung.js';
import { atur } from './simpan.js';
export const P = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;

export const getar = (gaya = 'LIGHT') => { if (atur.getar) P()?.Haptics?.impact({ style: gaya }).catch(() => {}); };
export function batangSistem(gelap) {
  P()?.SystemBars?.setStyle({ style: gelap ? 'DARK' : 'LIGHT' }).catch(() => {});
}
// Nomor notifikasi tetap untuk tiap celengan (bilangan positif 31 bit).
const nomor = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 1) || 1; };

export async function izinNotif() {
  const N = P()?.LocalNotifications; if (!N) return true;
  let s = await N.checkPermissions();
  if (s.display !== 'granted') s = await N.requestPermissions();
  return s.display === 'granted';
}
export async function batalNotif(id) {
  await P()?.LocalNotifications?.cancel({ notifications: [{ id: nomor(id) }] }).catch(() => {});
}
export async function pasangNotif(c) {
  const N = P()?.LocalNotifications; if (!N) return;
  await batalNotif(c.id);
  if (!c.notif || tercapai(c)) return;
  await N.createChannel({ id: 'pengingat', name: 'Pengingat menabung', importance: 4, visibility: 1, vibration: true });
  await N.schedule({ notifications: [{
    id: nomor(c.id), channelId: 'pengingat', title: `Waktunya menabung: ${c.nama}`,
    body: c.nominal ? `Isi ${format(c.nominal, c.mata)} ${RENCANA[c.rencana].per.toLowerCase()}.` : 'Isi celenganmu hari ini.',
    schedule: { on: jadwal(c), allowWhileIdle: true }, extra: { ke: `#/detail/${c.id}` },
  }] });
}
export async function cobaNotif() {
  const N = P()?.LocalNotifications; if (!N) return 'Notifikasi hanya berjalan di APK.';
  if (!await izinNotif()) return 'Izin notifikasi ditolak. Aktifkan di Pengaturan HP.';
  await N.createChannel({ id: 'pengingat', name: 'Pengingat menabung', importance: 4, visibility: 1, vibration: true });
  await N.schedule({ notifications: [{ id: 1, channelId: 'pengingat', title: 'Celenganku', body: 'Notifikasi berhasil.', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] });
  return 'Notifikasi percobaan muncul dalam 5 detik.';
}
// true = sudah tepat waktu; false = Android masih boleh menundanya.
export async function tepatWaktu(minta) {
  const N = P()?.LocalNotifications; if (!N?.checkExactNotificationSetting) return true;
  try {
    const s = minta ? await N.changeExactNotificationSetting() : await N.checkExactNotificationSetting();
    return s.exact_alarm === 'granted';
  } catch { return true; }
}
