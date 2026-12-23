# Status verifikasi BALIKIN

Dokumen ini memisahkan apa yang sudah diverifikasi dari apa yang belum. Pemeriksaan terakhir: 23 Desember 2026. Riwayat audit 18 Oktober 2026 ada di bagian akhir.

BALIKIN adalah prototipe sandbox. Semua data sintetis dan semua biaya adalah asumsi, jadi hasil di bawah membuktikan perilaku kode, bukan kelayakan bisnis.

## Sudah diverifikasi

| Yang diperiksa | Perintah | Hasil |
| --- | --- | --- |
| Tipe TypeScript | `npm run check` | Lulus |
| Format kode | `npm run format:check` | Lulus |
| Linter, termasuk aturan hook React | `npm run lint` | Lulus, 0 peringatan |
| Aturan biaya, batch, operasi, simulator, penyimpanan, dan API | `npm test` | 83 tes lulus, 29 di antaranya regresi audit |
| Cakupan tes unit pada domain, penyimpanan, dan API | `npm run test:coverage` | 96,7% statement, 90,0% cabang. Komponen tampilan diuji lewat tes browser dan tidak masuk angka ini |
| Build produksi | `npm run build` | Lulus |
| Tujuh layar, alur retur penuh, sengketa, simulator, formulir, tampilan ponsel 390 px, dan validasi API | `npm run test:e2e` | 17 tes lulus di Chrome (macOS), serta di Chromium, Firefox, dan WebKit (CI Ubuntu) |
| Kerentanan dependensi | `npm audit` | 0 kerentanan diketahui, rincian di [SECURITY-NOTES.md](SECURITY-NOTES.md) |
| Angka model biaya | `npm run report` | Sama dengan tabel berikut |

### Angka model dengan asumsi awal

| Ukuran | Hasil |
| --- | --- |
| Proyeksi biaya pada 42 retur per minggu | Rp27.344 per retur |
| Volume pertama agar semua merek hemat | 55 retur per minggu |
| Simulasi 4 minggu, seed 42 | Rp29.067 per retur |
| Durasi selesai, seed 42 | rata-rata 4,94 hari, P90 6,26 hari |
| Skenario promo | antrean 118 barang, P90 11,14 hari |
| Monte Carlo 200 putaran, P5 sampai P95 | Rp26.960 sampai Rp34.709 |

**Kesimpulan: NO-GO untuk operasional nyata pada kepadatan awal.** Volume asumsi 42 retur per minggu masih di bawah ambang 55.

Laporan audit 23 Desember 2026: [pengujian](../audit-reports/testing-validation.md), [bug](../audit-reports/bug-detection.md), dan [kualitas kode](../audit-reports/code-quality.md).

## Belum diverifikasi

- Kelayakan bisnis. Biaya, volume, risiko, jam buka, dan waktu transit belum dikalibrasi dengan data lapangan.
- Perangkat fisik dan Safari asli. WebKit di CI mendekati Safari, tetapi tidak sama persis.
- Aksesibilitas oleh auditor bersertifikat.
- Beban produksi dan penggunaan oleh banyak pengguna.
- Kebebasan dari semua bug. Tes hanya mencakup kasus yang ditulis.

## Batas yang diketahui

- Tidak ada autentikasi atau pemisahan hak akses. Semua peran terbuka di demo.
- Tidak ada pembayaran, integrasi kurir, pemindaian QR lewat kamera, atau unggahan foto. QR dan foto hanya simulasi.
- Data JSON hanya cocok untuk satu proses Node. Di Vercel datanya sementara.
- Sengketa di simulator tidak memiliki durasi penyelesaian acak.
- Estimasi biaya berjalan bukan catatan historis: komponen selain batch memakai asumsi terkini.
- Belum ada penjadwal otomatis untuk retur kedaluwarsa.

Prioritas berikutnya adalah kalibrasi dengan data lapangan.

## Riwayat audit 18 Oktober 2026

Cakupan: semua modul domain, alur API dan JSON, tujuh layar, biaya dan simulasi, ketahanan input, serta penggunaan desktop dan ponsel.

### Temuan yang diperbaiki

| Temuan | Dampak sebelum perbaikan | Perbaikan dan bukti regresi |
| --- | --- | --- |
| Barang tidak sesuai bisa melewati “ditahan” lalu inspeksi | Barang salah dapat masuk batch sebagai barang otorisasi | Pemeriksaan dan perencana memverifikasi kecocokan; jalur eskalasi/keputusan merek tersedia; unit + browser |
| QR mengikuti tanggal pengajuan | Persetujuan terlambat menerbitkan QR hangus | Masa serah dihitung dari persetujuan; waktu batas eksak dan tanggal invalid diuji |
| Foto kosong/duplikat spasi lolos perhitungan | Bukti minimum tidak benar-benar tersedia | Normalisasi, deduplikasi, validasi bukti kedua pihak |
| Kejadian bertanggal mundur | Audit waktu dan durasi tidak konsisten | Fungsi transisi menolak waktu mundur; aksi simulasi menjaga urutan |
| Batch baru setiap klik | Angkut tetap berlebihan dan utilisasi turun | Isi ulang batch terbuka sesuai cut-off dan kapasitas; kutipan tarif disimpan |
| Sengketa selesai masih diproses saat pengiriman | Transisi `selesai → dikirim` gagal dan menghambat batch | Anggota berinsiden/selesai dilewati; keputusan sengketa eksplisit dan tercatat |
| Penilaian impas hanya membandingkan volume dengan ambang pertama | Klaim layak bisa salah akibat biaya bertangga atau variasi per merek | Keputusan menggunakan biaya tiap merek pada hasil aktual/proyeksi aktif |
| Waktu kerja tidak selalu dimulai setelah kedatangan | Barang datang siang bisa langsung selesai; antrean kurang akurat | FIFO berbasis waktu mulai/selesai dan jam buka; kapasitas tidak direset ketika backlog melintasi hari |
| Sampel S7 berubah setelah satu merek dihapus | Efek penghapusan bercampur perubahan acak | Aliran acak per merek/minggu/barang; sampel peserta tersisa identik |
| Sengketa masuk statistik selesai | Durasi resolusi tampak lebih pendek | Hanya retur selesai masuk rata-rata/P90; jumlah sengketa terpisah |
| Kerugian hilang selalu diberi label rusak | Metrik insiden tidak sesuai parameter | Kejadian hilang/rusak dibedakan; semua sengketa terbuka tidak dihitung selesai |
| Ekor antrean BALIKIN menaikkan biaya toko pembanding | Mode pembanding tampak lebih mahal secara tidak adil | Horizon biaya toko tetap sama dengan periode permintaan; ekor hanya ditagihkan pada jaringan |
| Monte Carlo mengunci thread UI dan hasil lama bisa tertinggal | Navigasi macet atau angka tidak cocok dengan input terbaru | Web Worker, progres, batal, terminasi pada pergantian input/layar |
| Hasil tanpa retur terlihat seperti Rp0 | Salah dibaca sebagai gratis/efisien | Rasio/rentang tidak terdefinisi ditampilkan sebagai tanda strip; putaran kosong dihitung |
| Query halaman pecahan dan input volume pecahan | Pilihan halaman/array alokasi tidak valid | Query integer tervalidasi, volume UI dibulatkan, fungsi domain menolak input invalid |
| Mutasi tab ganda dan payload buruk | Penimpaan atau pesan galat membingungkan | Antrean tahan hot reload, versi optimistis HTTP 409, refresh tanpa replay, validasi ukuran/JSON/origin |
| JSON valid secara sintaks tetapi bentuk rusak | UI gagal jauh setelah membaca data | Skema lengkap saat baca; data rusak tidak diam-diam diganti seed |
| Kode UI satu berkas panjang | Sulit memelihara tiap alur | Komponen per layar, helper bersama, format konsisten dan impor dirapikan |

### Peningkatan penggunaan

- Cari retur berdasarkan kode, pesanan, barang, atau merek; filter status dan paginasi.
- Biaya kini setiap merek dapat diedit untuk kalibrasi pembanding.
- Ekspor hasil simulator CSV dengan perlindungan formula spreadsheet.
- Tabel data di bawah grafik; tabel lebar dapat difokuskan/digeser melalui keyboard.
- Navigasi back/forward, label menu aksesibel, tutup menu ponsel dengan backdrop atau Escape.
- Kontras teks pendukung diperbaiki; tata letak ponsel diperiksa pada lebar 390 px.
- Estimasi operasi menggunakan ongkos batch yang telah dicatat, bukan menghitung ulang tarif lama saat asumsi angkut berubah.

### Dependensi

Audit awal seluruh dependensi menemukan tiga entri advisori (dua kritis, satu moderat) pada Vitest lama, tinypool, dan mocker. Pembaruan mengikuti perbaikan yang tersedia untuk [mocker](https://github.com/advisories/GHSA-82fw-gwwq-j7x9), [tinypool worker options](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3), dan [tinypool run options](https://github.com/advisories/GHSA-85c8-ppgw-ccpr).
