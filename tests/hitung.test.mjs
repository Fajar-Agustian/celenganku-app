import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../www/hitung.js';

test('format dan urai uang', () => {
  assert.equal(H.format(5000000, 'IDR'), 'Rp5.000.000');
  assert.equal(H.format(1250, 'USD'), '$12,50');
  assert.equal(H.urai('5.000.000', 'IDR'), 5000000);
  assert.equal(H.urai('12,5', 'USD'), 1250);
  assert.equal(H.rapikan('0005000', 'IDR'), '5.000');
  assert.equal(H.rapikan('12,', 'USD'), '12,');
});
test('contoh pada gambar acuan: 50 hari lagi', () => {
  const c = { target: 5000000, nominal: 100000, riwayat: [] };
  assert.equal(H.sisaPeriode(c), 50);
  assert.equal(H.persen(c), 0);
  c.riwayat.push({ jumlah: 5000000 });
  assert.ok(H.tercapai(c));
  assert.equal(H.sisaPeriode(c), 0);
});
test('periode sampai tanggal', () => {
  const kini = new Date(2026, 11, 23);
  assert.equal(H.periodeSampai('2027-01-02', 'harian', kini), 10);
  assert.equal(H.periodeSampai('2027-01-02', 'mingguan', kini), 2);
  assert.equal(H.periodeSampai('2027-02-23', 'bulanan', kini), 2);
  assert.equal(H.periodeSampai('2026-12-23', 'harian', kini), 0);
});
test('jadwal bulanan tidak melewati tanggal 28', () => {
  const c = { rencana: 'bulanan', jam: '07:30', dibuat: new Date(2027, 0, 31).getTime() };
  assert.deepEqual(H.jadwal(c), { day: 28, hour: 7, minute: 30 });
});
test('cadangan rusak ditolak', () => {
  assert.equal(H.bersihkan({ id: 'a', nama: 'x', target: 0 }), null);
  assert.equal(H.bersihkan({ id: 'a', nama: 'x', target: 5, foto: 'http://jahat' }).foto, '');
});
