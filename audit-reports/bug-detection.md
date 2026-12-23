# Laporan Deteksi Bug

Tanggal: 23 Desember 2026. Dasar: commit `21066ad`. Mode: FIND_AND_FIX.

## 1. Ringkasan

Sebelas bug ditemukan dan diperbaiki: 1 tinggi, 4 sedang, 6 rendah. Sepuluh punya tes regresi yang gagal sebelum perbaikan. BUG-011 hanya dibuktikan dari kode.

Yang paling berbahaya adalah BUG-001: satu barang bisa memiliki dua retur aktif. Perhitungan biaya, pembentukan batch, antrean simulator, dan penyimpanan atomik terlihat solid.

## 2. Cakupan peninjauan

Dibaca penuh: `src/domain`, `src/server`, `src/workers`, `src/config`, API, seluruh komponen aplikasi, skrip, dan tes. Sebagian: halaman profil. Dilewati: CSS dan dependensi pihak ketiga. Hasil dasar ada di [testing-validation.md](testing-validation.md).

## 3. Urutan risiko

1. `operations.ts` dan `state.ts`: aturan uang dan status.
2. `route.ts` dan `store.ts`: masukan luar dan data tersimpan.
3. `cost.ts`, `simulator.ts`, `batches.ts`: angka keputusan.
4. Komponen formulir: state dan sinkronisasi.

## 4. Bug terkonfirmasi

| ID | Tingkat | Lokasi | Pemicu dan dampak | Akar masalah |
| --- | --- | --- | --- | --- |
| BUG-001 | Tinggi | `src/domain/operations.ts`, `submit` | ID barang dengan spasi di ujung lolos pemeriksaan ganda, sehingga satu barang punya dua retur aktif. Hanya lewat API | Pemeriksaan pesanan memakai nilai yang dirapikan, pemeriksaan ganda memakai nilai mentah |
| BUG-002 | Sedang | `src/components/evaluation.tsx` | Mengetik 100 menghasilkan 500 | Nilai dibatasi pada setiap ketukan |
| BUG-003 | Sedang | `src/components/simulator.tsx` | Dengan 3 jadwal, grafik upah menampilkan Rp27.344, padahal biaya pada volume sama Rp31.039. Sumbu jumlah merek juga terkena | Jadwal pilihan tidak diteruskan ke proyeksi |
| BUG-004 | Sedang | `src/components/brands.tsx` | Setelah konflik versi, formulir tetap memuat biaya lama dan simpan ulang menimpa perubahan sesi lain | Kunci formulir tidak memuat `currentCost` |
| BUG-005 | Sedang | `src/components/dashboard.tsx` | Dasbor selalu menulis cut-off 12.00 walau parameternya diubah | Teks ditulis tetap |
| BUG-006 | Rendah | `src/domain/operations.ts`, `receive` | Kode QR dengan spasi di ujung ditolak sebagai tidak dikenal | Pencarian memakai nilai mentah |
| BUG-007 | Rendah | `src/app/api/network/route.ts` | `Origin: null` dibalas 500 dengan pesan penyimpanan rusak. Permintaan tetap tertolak | Galat URL dianggap galat penyimpanan |
| BUG-008 | Rendah | `src/domain/scenarios.ts` | S4 tanpa retur menulis "undefined → undefined" dan mengaku mencatat kerugian (seed 102, 2 minggu, pengali 0,05) | Hasil kosong tidak ditangani |
| BUG-009 | Rendah | `src/components/dashboard.tsx` | Rerata pecahan tampil sebagai 12.700000000000003 | Angka tidak diformat |
| BUG-010 | Rendah | `src/components/operator.tsx` | Tombol antrean batch muncul untuk barang tidak sesuai, dan formulir pemeriksaan tetap terbuka setelah eskalasi. Keduanya berujung galat | Tampilan tidak mengikuti status |
| BUG-011 | Rendah | `simulator.tsx`, `dashboard.tsx` | Rerata sangat kecil membulat ke 0 sehingga grafik menampilkan Rp0, dan selisih kosong tampil sebagai "+—" | Nilai kosong diperlakukan sebagai angka |

Riwayat git tidak menunjukkan versi yang bebas dari bug ini, jadi tidak ada yang dicatat sebagai regresi.

## 5. Keputusan aturan (selesai)

- **PB-001, sengketa dapat dibuka ulang. Selesai:** keputusan sengketa kini final. Dulu retur yang sudah diputus dapat digugat lagi selama batas hari gugatan belum lewat, dan keputusan lama tertimpa. Sekarang `dispute` menolaknya dan formulir gugatan disembunyikan. Retur yang selesai tanpa sengketa tetap dapat digugat dalam batas hari.
- **PB-002, "Penyelesaian historis" di dasbor. Selesai:** retur yang pernah bersengketa tidak lagi dihitung, sama seperti di simulator.

## 6. Kandidat yang ditolak

- Status tersimpan yang gagal dibaca kembali: semua aksi diperiksa terhadap skema dan tidak ditemukan jalurnya.
- Bias generator acak: rata-rata 100 seed 42,03 retur per minggu, sesuai asumsi 42.
- Hari jadwal bergeser karena zona waktu: 09.00 UTC selalu hari yang sama di WIB.
- Biaya tetap minggu tambahan pada simulasi: disengaja dan tercatat sebagai ekor antrean.
- Titik impas bukan ambang permanen: sudah dijelaskan di layar.

## 7. Perbaikan

BUG-001, 006, dan 008 diuji di `tests/audit.test.ts`. BUG-002, 003, 004, 005, 007, 009, dan 010 diuji di `tests/e2e/app.spec.ts`. Setelah perbaikan, seluruh suite lulus.

## 8. Pola

- **Nilai mentah dan nilai rapi bercampur.** Rapikan sekali, lalu pakai hasilnya.
- **Tampilan menyalin aturan domain.** Ambil angka dan syarat dari data, bukan teks tetap.

## 9. Tindak lanjut

PB-001 dan PB-002 sudah diterapkan. Tes regresinya ada di `tests/audit.test.ts` dan `tests/e2e/app.spec.ts`, dan gagal pada kode sebelumnya.
