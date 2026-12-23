# Catatan keamanan dependensi

Pemeriksaan terakhir: 23 Desember 2026.

| Perintah | Hasil |
| --- | --- |
| `npm audit --omit=dev` | 0 kerentanan diketahui |
| `npm audit` | 0 kerentanan diketahui |

Tidak ada sisa kerentanan yang ditunda.

## Yang diperbaiki

- **Next.js 16.4.2 ke 16.5.3.** Versi lama terkena tujuh advisori tingkat sedang, semuanya diperbaiki sejak 16.4.5: [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2), [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2), [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385), [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj), [GHSA-vvgp-ww4w-46vf](https://github.com/advisories/GHSA-vvgp-ww4w-46vf), [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8), dan [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h).
- **semver** (dependensi transitif): [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6), tingkat sedang, ikut diperbarui bersama Next.js.
- **Vite 8.3.4 ke 8.4.5** (hanya pengembangan, lewat Vitest): [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7), tingkat kritis.

## Tentang SecurityFatalError

Error ini berasal dari pemeriksaan advisori Next.js saat `next build` atau `next dev` dijalankan oleh agen AI. Percobaan pertama dihentikan bila versi terpasang terkena advisori, sedangkan percobaan ulang dalam lima menit diteruskan dengan peringatan. Build yang lolos saat diulang belum berarti versinya aman, jadi periksa juga dengan `npm audit`.
