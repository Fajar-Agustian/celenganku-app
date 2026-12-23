# Celenganku

Aplikasi tabungan Android, offline. HTML/CSS/JS tanpa framework di `www/`, dibungkus Capacitor 8.

## Membuat APK lewat GitHub (cara yang sama seperti Quranku)
1. Buat repo baru yang **Public** (perlu publik supaya pembaruan dalam aplikasi bisa diunduh).
2. Unggah semua isi folder ini, termasuk folder `.github`.
3. Settings → Secrets and variables → Actions → New repository secret.
   Nama: `KUNCI_APK`. Isi: seluruh teks di berkas `kunci-apk.txt` (dikirim terpisah).
4. Tab Actions → "Buat APK" → Run workflow. Tunggu sampai hijau.
5. Buka halaman Releases di HP, unduh `celenganku.apk`, lalu pasang.

**Simpan `kunci-apk.txt` baik-baik dan jangan diunggah sebagai berkas.** Kalau kuncinya berganti,
pembaruan tidak bisa menimpa aplikasi lama, dan data di dalamnya hilang saat aplikasi dicopot.

## Merilis pembaruan
1. Ubah kodenya.
2. Tulis perubahan di `CATATAN.md` (muncul di "Info update").
3. Jalankan lagi "Buat APK". Pengguna mendapat tawaran "Perbarui sekarang".

## Mencoba di komputer
`npm test` (tes hitungan) dan `npm run web` (buka di browser, lebar 360 px).
Notifikasi, getar, dan pembaruan hanya berjalan di APK.

## Catatan
- Data tersimpan di HP masing-masing pengguna. Pakai Pengaturan → Cadangkan data sebelum ganti HP.
- Sebagian HP (Xiaomi, Oppo, Vivo, dll.) membunuh pengingat demi hemat baterai.
  Buka info aplikasi → Baterai → "Tanpa batasan", dan izinkan "Mulai otomatis".
- APK ini bertanda tangan kunci "debug". Untuk Play Store perlu kunci rilis sendiri.
- Huruf Inter berlisensi SIL OFL (`www/fonts/LISENSI-Inter.txt`).
