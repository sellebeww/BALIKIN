# Laporan Kualitas Kode

Tanggal: 23 Desember 2026. Dasar: commit `21066ad`. Mode: APPLY_SAFE_REFACTORS.

## 1. Ringkasan

Kemudahan pemeliharaan: **baik**. Domain murni terpisah dari penyimpanan dan tampilan, tipe ketat, dan komentar menjelaskan alasan. Tidak ada temuan tingkat tinggi. Lima hal utama: tipe aksi longgar, berkas simulator panjang, logika Monte Carlo ganda, skema dan tipe ditulis dua kali, serta belum ada linter. Dua di antaranya, Monte Carlo dan linter, sudah selesai.

## 2. Struktur

`app` dan `components` memakai `domain`. `server` memakai `domain`. `domain` hanya memakai Zod dan `config`. Tidak ada ketergantungan melingkar yang terlihat saat dibaca. Konvensi: Prettier, TypeScript strict, teks antarmuka Bahasa Indonesia.

## 3. Penerapan

| Area | Berlaku |
| --- | --- |
| Arsitektur, keterbacaan, tipe, galat, konkurensi | Ya |
| Konfigurasi, dokumentasi, alat, dependensi | Ya |
| Migrasi dan observabilitas produksi | Tidak, prototipe sandbox |

## 4. Sinyal dasar

Tipe dan format lulus. Tidak ada `any`, `@ts-ignore`, TODO, atau FIXME di `src`, `tests`, dan `scripts`. Berkas terpanjang: `simulator.tsx` 600 baris, `domain/simulator.ts` 369, `operations.ts` 309. Kompleksitas dan duplikasi dinilai manual, tanpa alat.

## 5. Temuan

| ID | Tingkat | Lokasi | Temuan | Rekomendasi | Upaya |
| --- | --- | --- | --- | --- | --- |
| CQ-001 | Sedang | `operations.ts:7` | `Action` menerima kunci apa pun, jadi salah ketik nama aksi atau kolom baru terlihat saat dijalankan | Union bertipe per aksi, idealnya diturunkan dari skema Zod | M |
| CQ-002 | Sedang | `persistence-schema.ts`, `types.ts` | Bentuk data ditulis dua kali dan dapat berbeda diam-diam | Turunkan tipe dengan `z.infer` | M |
| CQ-003 | Sedang | `simulator.tsx` | Satu komponen memuat kontrol, grafik, Monte Carlo, ekspor, dan tabel | Pisahkan saat layar ini diubah lagi | M |
| CQ-004 | Rendah | `workers/monte-carlo.ts`, `domain/simulator.ts` | Perulangan Monte Carlo dan konstanta seed 7919 ditulis dua kali | **Selesai**, worker memakai `monteCarlo` dengan callback progres | S |
| CQ-005 | Rendah | `evaluation.tsx` | Pencarian ambang dihitung ulang pada tiap gerakan slider, sekitar 0,3 detik pada kasus terburuk | **Selesai**, memakai `useMemo` dan nilai `threshold` yang sudah ada | S |
| CQ-006 | Rendah | `package.json` | Tidak ada linter, jadi dependensi hook React tidak diperiksa | **Selesai**, ESLint dengan `eslint-config-next` berjalan di CI dan semua temuannya diperbaiki | S |
| CQ-007 | Rendah | `store.ts`, `playwright.config.ts` | Nama lama `RETURRUKUN` masih dipakai di variabel lingkungan | Ganti dengan masa transisi bila perlu | S |
| CQ-008 | Rendah | `operator.tsx` | Nilai awal checklist ditulis dua kali | **Selesai**, satu konstanta | S |

## 6. Yang sudah baik

- Fungsi domain tidak mengubah masukan dan menerima waktu dari luar, sehingga mudah diuji.
- Penyimpanan menulis secara atomik, memakai versi, dan tidak menimpa berkas rusak.
- Batasan diakui di README dan komentar, termasuk penyimpanan sementara di Vercel.
- Tabel, menu, dan grafik memiliki label aksesibilitas.

## 7. Daftar utang teknis

| Tema | Dampak | Upaya | Biaya menunda |
| --- | --- | --- | --- |
| Tipe aksi dan skema (CQ-001, CQ-002) | Kesalahan kontrak lolos kompilasi | M | Naik tiap aksi baru |
| Ukuran layar simulator (CQ-003) | Perubahan lebih lambat | M | Sedang |
| Penyimpanan JSON | Tidak cocok untuk banyak proses | L | Rendah selama masih demo |

## 8. Refaktor aman yang diterapkan

CQ-005, lalu CQ-004, CQ-006, dan CQ-008. Linter, tipe, format, build, 83 tes unit, dan 17 tes e2e lulus sesudahnya.

## 9. Urutan perbaikan

1. Berikutnya: CQ-001 dan CQ-002 bersamaan.
2. Saat fitur bertambah: CQ-003 dan database.
