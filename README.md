<div align="center">

<img src="public/logo.png" alt="BALIKIN" width="260">

### Retur gampang, tinggal Balikin.

<p>Jaringan retur bersama untuk merek lokal: retur dari banyak merek dikumpulkan di satu titik dekat pembeli, lalu dipulangkan dalam satu perjalanan.</p>

<p><a href="https://github.com/sellebeww/BALIKIN/actions/workflows/ci.yml"><img src="https://github.com/sellebeww/BALIKIN/actions/workflows/ci.yml/badge.svg?branch=main" alt="Status CI"></a> <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white&labelColor=3a3f47" alt="Next.js 16"> <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&labelColor=3a3f47" alt="React 19"> <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&labelColor=3a3f47" alt="TypeScript 5"> <img src="https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss&logoColor=white&labelColor=3a3f47" alt="Tailwind 4"> <img src="https://img.shields.io/badge/mode-sandbox%20%28data%20sintetis%29-d4a017?labelColor=3a3f47" alt="mode sandbox (data sintetis)"> <img src="https://img.shields.io/badge/license-All%20rights%20reserved-1e3a8a?labelColor=3a3f47" alt="license All rights reserved"></p>

<p><a href="https://balikin-uyy.vercel.app"><b>Lihat demo langsung &rarr;</b></a></p>
</div>

---

## Tentang

BALIKIN adalah prototipe untuk menguji satu pertanyaan: **kapan retur bersama lebih hemat daripada tiap merek mengurus returnya sendiri?** Proyek ini terdiri dari dua bagian dalam satu aplikasi Next.js:

- **Profil perusahaan** di `/`: pengenalan BALIKIN, cara kerja, keunggulan, dan peran pengguna.
- **Aplikasi demo** di `/aplikasi`: ruang kerja dengan tujuh layar untuk menjalankan alur retur dan mengukur biayanya.

> **Semua data di proyek ini sintetis.** Merek, pembeli, pesanan, dan retur dibuat untuk demo, semua biaya adalah asumsi, dan tidak ada transaksi nyata. Hasilnya bukan bukti kelayakan bisnis.

## Batasan

- Mode sandbox: tidak ada login, pembayaran, atau integrasi kurir. Semua peran terbuka untuk dicoba.
- QR dan foto bukti hanya simulasi, tanpa kamera dan tanpa unggahan berkas.
- Data demo di Vercel bersifat sementara dan dapat kembali ke data awal.
- Dengan asumsi awal (42 retur per minggu), model belum hemat untuk semua merek. Ambangnya 55 retur per minggu.

Rincian yang sudah dan belum diperiksa ada di [Status verifikasi](docs/VERIFIKASI.md).

## Tampilan

![Profil BALIKIN](docs/screenshots/profil.png)

| Dasbor jaringan | Simulator biaya |
| --- | --- |
| ![Dasbor](docs/screenshots/dasbor.png) | ![Simulator](docs/screenshots/simulator.png) |
| **Portal merek** | **Portal pembeli** |
| ![Portal merek](docs/screenshots/portal-merek.png) | ![Portal pembeli](docs/screenshots/portal-pembeli.png) |
| **Titik penerimaan** | **Perencana batch** |
| ![Titik penerimaan](docs/screenshots/titik-penerimaan.png) | ![Perencana batch](docs/screenshots/perencana-batch.png) |
| **Evaluasi model** | **Tampilan ponsel** |
| ![Evaluasi](docs/screenshots/evaluasi.png) | <img src="docs/screenshots/mobile-profil.png" width="48%" /> <img src="docs/screenshots/mobile-dasbor.png" width="48%" /> |

## Fitur utama

| Layar | Fungsi |
| --- | --- |
| Dasbor jaringan | Kepadatan, biaya per retur, titik impas, dan kesehatan ekonomi tiap merek. |
| Portal merek | Atur kebijakan retur, setujui pengajuan, putuskan sengketa, pantau biaya per barang. |
| Portal pembeli | Ajukan retur, dapatkan QR serah terima (simulasi), lacak status. |
| Titik penerimaan | Terima barang lewat kode QR dan nama berkas foto (simulasi), pemeriksaan standar, dan sengketa. |
| Perencana batch | Gabungkan retur per merek ke satu perjalanan pulang sesuai jadwal dan kapasitas. |
| Simulator biaya | Skenario S1–S7, analisis sensitivitas, Monte Carlo, dan ekspor CSV. |
| Evaluasi model | Perbandingan biaya kurir individual, titik milik merek, dan BALIKIN. |

## Menjalankan

Butuh Node.js 22.12 atau lebih baru.

```bash
npm install
npm run dev
```

Buka <http://127.0.0.1:3000> untuk profil dan <http://127.0.0.1:3000/aplikasi> untuk aplikasi.

| Perintah | Fungsi |
| --- | --- |
| `npm run build` lalu `npm start` | Build dan jalankan versi produksi. |
| `npm test` | Tes unit (Vitest). |
| `npm run test:e2e` | Tes browser (Playwright, memakai Google Chrome di macOS). Di sistem lain, jalankan dulu `npx playwright install chromium`. CI juga menjalankannya di Firefox dan WebKit. |
| `npm run test:coverage` | Tes unit beserta persentase cakupan. |
| `npm run lint` | Periksa kode dengan ESLint, termasuk aturan hook React. |
| `npm run check` | Type-check TypeScript. |
| `npm run format` / `npm run format:check` | Format kode dengan Prettier. |
| `npm run report` | Cetak ringkasan angka model biaya di terminal. |

## Struktur proyek

```text
src/
  app/            Halaman profil (page.tsx), aplikasi (aplikasi/), dan API (api/network/)
  components/     Layar aplikasi, grafik, dan komponen bersama
  domain/         Aturan bisnis: biaya, batch, operasi, simulator, validasi, data awal
  server/         Penyimpanan data JSON dengan kontrol versi
  workers/        Web Worker untuk simulasi Monte Carlo
  config/         Asumsi biaya dan operasi (ganti dengan data nyata)
tests/            Tes unit dan tes browser (e2e/)
scripts/          Skrip laporan model biaya
docs/             Status verifikasi, catatan keamanan, dan screenshot
```

## Data

Data aplikasi disimpan di `data/network.json`. File ini dibuat otomatis dari data awal dan tidak di-commit. Lokasinya dapat diganti dengan variabel lingkungan `RETURRUKUN_DATA_DIR`. Di Vercel dipakai `/tmp/balikin` yang bersifat sementara, jadi gunakan database sungguhan bila data harus awet.

## Teknologi

Next.js, React, TypeScript, Tailwind CSS, Zod, dan Lucide.

## Lisensi

© 2026 Vassel Goleyu. All rights reserved. Kode dapat dilihat, tetapi ini bukan proyek open source: penyalinan, perubahan, distribusi, atau penggunaan perlu izin tertulis. Lihat [LICENSE](LICENSE).
