# Laporan Pengujian dan Validasi

Tanggal: 23 Desember 2026. Dasar: commit `21066ad`. Mode: ASSESS_AND_ADD_TESTS. Semua langkah dijalankan di klon bersih dengan data sintetis.

## 1. Ringkasan

- Suite dapat dipercaya untuk aturan operasi, biaya, simulator, dan alur utama. Satu tes yang hasilnya bergantung kecepatan mesin (pembatalan Monte Carlo) ditemukan belakangan dan sudah diperbaiki.
- Sebelum perbaikan: 54 tes unit dan 8 tes e2e lulus. Sesudah: 57 tes unit dan 14 tes e2e lulus.
- Celah terbesar ada pada masukan API yang tidak rapi dan interaksi formulir. Celah itu menyembunyikan 11 bug, semuanya kini diperbaiki (lihat [bug-detection.md](bug-detection.md)).
- Kesiapan: layak rilis sebagai demo sandbox. Ini bukan penilaian untuk operasional nyata.

## 2. Stack dan CI

Next.js 16.5.3 (webpack), React 19, TypeScript 5 strict, Zod 4, Vitest 4.1.12, Playwright 1.64. Lokal: Node 25.2.1, npm 11.6.2, macOS dengan Google Chrome. CI: Node 22 (`.nvmrc`), Ubuntu, Chromium.

CI menjalankan `npm ci`, `check`, `format:check`, `test`, `build`, lalu e2e pada build produksi. Isinya cocok dengan skrip dan README. Linter dan laporan cakupan ditambahkan ke CI setelah audit. CI belum memiliki ambang cakupan atau pemindaian dependensi.

## 3. Penerapan dan inventaris

| Area | Berlaku | Catatan |
| --- | --- | --- |
| Unit dan domain | Ya | `npm test` |
| Integrasi penyimpanan | Ya | `tests/store.test.ts`, direktori sementara |
| E2E dan API | Ya | `npm run test:e2e`, server dan data sementara |
| Snapshot, mutasi, properti | Tidak | Tidak dipakai proyek |
| Migrasi database, pembayaran, autentikasi | Tidak | Tidak ada di proyek |

## 4. Hasil eksekusi dasar

| Langkah | Perintah | Durasi | Status |
| --- | --- | --- | --- |
| Install | `npm ci` | 13 dtk | Lulus |
| Tipe | `npm run check` | 3 dtk | Lulus |
| Format | `npm run format:check` | 2 dtk | Lulus |
| Unit, 3 kali | `npm test` | 1 sampai 2 dtk | 54/54 tiap kali |
| Unit acak, 2 seed | `vitest run --sequence.shuffle` | 1 dtk | 54/54 tiap kali |
| Laporan model | `npm run report` | 1 dtk | Lulus |
| Build | `npm run build` | 17 dtk | Lulus |
| E2E produksi, 3 kali | `npm run test:e2e` | 12 sampai 13 dtk | 8/8 tiap kali |
| Audit dependensi | `npm audit` | 11 dtk | **Tidak berjalan**: registry npm timeout, tiga percobaan |

## 5. Kesehatan suite

- Tidak ada tes yang dilewati, dinonaktifkan, tanpa assertion, atau memakai snapshot. Tidak ada mock pada domain.
- Tes unit memakai waktu dan seed tetap, dan tidak bergantung pada urutan.
- Tes e2e berbagi satu server dan satu berkas data, dengan satu worker. Tiap tes memilih data awal sendiri, tetapi `--repeat-each` bernilai besar akan menghabiskan retur contoh.
- Beberapa tes e2e memakai `fill()`, yang mengisi nilai sekaligus. Karena itu bug pengetikan angka demi angka lolos.

## 6. Cakupan berbasis risiko

Cakupan tes unit pada domain, penyimpanan, dan API diukur setelah audit: 96,7% statement dan 90,0% cabang. Sebelum tes tambahan, angkanya 83,4% dan 76,9%. Penilaian berikut dari pembacaan kode dan tes.

| Perilaku kritis | Sebelum | Sekarang |
| --- | --- | --- |
| Transisi status, QR, bukti foto, sengketa | Baik | Baik |
| Retur ganda | Hanya nilai persis | Termasuk ID dengan spasi |
| Origin, ukuran, tipe konten, versi | Baik | Ditambah `Origin: null` |
| Formulir setelah konflik versi | Tidak ada | Ada |
| Konsistensi grafik sensitivitas | Tidak ada | Ada untuk sumbu upah |
| Penyimpanan rusak dan balasan 500 | Tidak ada | Ada. Kegagalan tulis disk belum diuji |
| Aksi `expire` dan `reject` lewat `applyAction` | Tidak ada | Ada |

## 7. Regresi

Temuan audit Oktober punya tes regresi di `tests/audit.test.ts` dan semuanya lulus. Commit terbaru sebelum audit ini hanya mengubah dokumen, CI, dan dependensi.

## 8. Temuan

| ID | Tingkat | Temuan | Rekomendasi |
| --- | --- | --- | --- |
| TV-001 | Sedang | Interaksi formulir kurang teruji | Selesai, enam tes e2e baru |
| TV-002 | Rendah | Cakupan tidak terukur | Selesai, `npm run test:coverage` |
| TV-003 | Rendah | CI tidak memeriksa advisori dependensi | Pertimbangkan `npm audit` terjadwal |
| TV-004 | Rendah | `expire`, `reject`, dan galat disk belum diuji | Selesai, kecuali kegagalan tulis disk |

## 9. Perubahan

Ditambahkan 3 tes unit dan 6 tes e2e, serta satu pemeriksaan pada tes API. Kesepuluhnya gagal pada kode lama dan lulus setelah perbaikan. Tidak ada tes lama yang dihapus atau dilonggarkan.

Hasil akhir: 57/57 pada 3 kali jalan biasa dan 2 kali acak, 14/14 pada 3 kali e2e produksi, tipe, format, dan build lulus.

## 10. Bug aplikasi

Lihat [bug-detection.md](bug-detection.md).

## 11. Tidak dijalankan

- `npm audit` sempat gagal karena jaringan. Setelah audit dijalankan ulang: 0 kerentanan diketahui.
- Perangkat fisik dan beban banyak pengguna. Firefox dan WebKit menyusul diuji lewat CI pada hari yang sama, 16 tes lulus di masing-masing.
- E2E pada mode dev, dan Node 22 secara lokal. Node 22 dijalankan oleh CI.
