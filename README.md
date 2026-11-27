# NusaStat — Indonesia in Numbers

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node-22.18%2B-green.svg)](https://nodejs.org/)
[![make.fun entry](https://img.shields.io/badge/make.fun-entry-blue.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

Situs statistik nasional Indonesia: penduduk, ekonomi, harga, dan tenaga
kerja 2015–2025, dari 38 provinsi sampai angka nasional. Situs statis satu
halaman dengan hash-routing, semua data tertanam lokal, nol permintaan
jaringan, semua grafik SVG buatan sendiri.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

## Halaman

- `#/` Dashboard — angka kunci nasional, tren 2015–2025, 5 provinsi teratas
- `#/population` Penduduk — piramida 2025, tren, tabel 38 provinsi (sort + cari)
- `#/economy` Ekonomi — PDB per sektor (total 100%), pertumbuhan PDB, toggle IDR/USD
- `#/prices` Harga — inflasi tahunan dan per kelompok pengeluaran, pemilih tahun
- `#/labour` Tenaga Kerja — pengangguran, partisipasi, upah minimum provinsi
- `#/regions` Provinsi — 38 kartu provinsi per pulau, klik untuk halaman detail
- `#/province/<slug>` Detail provinsi — tren penduduk, PDB per kapita,
  pengangguran, dan 3 provinsi tetangga terdekat
- `#/compare` Bandingkan — pilih 2–3 provinsi, grafik berkelompok + tabel
- `#/about` Tentang — sumber data, metodologi, catatan konsistensi

Pemilih tahun dan toggle IDR/USD di header berlaku untuk semua halaman.
Pencarian global di header mencari provinsi dan halaman.

## File

- `app/index.html` — kerangka halaman dan header
- `app/style.css` — seluruh tampilan
- `app/data.js` — semua data (38 provinsi, seri nasional 2015–2025)
- `app/charts.js` — grafik SVG buatan sendiri (garis, batang, piramida, sparkline)
- `app/views.js` — perender tiap halaman
- `app/format.js` — format angka dan uang (id-ID)
- `app/main.js` — routing, state, pencarian, sort tabel, tooltip
- `main.ts` — program penyerahan: menyalin app/ + screenshots/ dan menulis
  dossier.json lewat `vendor/makefun-frontend.ts`
- `serve.ts` — server statis lokal untuk pengujian

## Data

Angka ilustratif berbasis angka publik gaya BPS. Total provinsi sama dengan
total nasional, pangsa sektor berjumlah 100%, dan rata-rata provinsi yang
dibobot penduduk mendekati angka nasional. Lihat halaman Tentang untuk
metodologi lengkap.
