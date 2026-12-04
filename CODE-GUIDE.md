# Panduan Kode — Keliling Indonesia (versi latihan mandiri)

Dokumen ini menjelaskan cara kerja aplikasi dan file mana yang perlu dibuka untuk mengubah sesuatu. Seluruh aplikasi ditulis dengan **HTML, CSS, dan JavaScript murni**, tanpa framework dan tanpa langkah *build*. File yang Anda baca di sini sama dengan file yang dijalankan browser.

---

## 1. Isi folder

```
keliling-indonesia-solo/
├── index.html                kerangka halaman + urutan pemuatan file (59 baris)
├── css/styles.css            seluruh tampilan (297 baris)
├── js/
│   ├── 01-cities.js          38 ibu kota, koordinat, sumber resmi
│   ├── 02-matrix-data.js     matriks waktu tempuh (teks CSV, 1.406 baris data)
│   ├── 03-rules.js           aturan skor & validasi rute
│   ├── 04-solver.js          solver eksak branch-and-bound
│   ├── 05-map.js             peta SVG, warna leg, zoom
│   ├── 06-utils.js           fungsi bantu & potongan tampilan bersama
│   ├── 07-game.js            simpanan permainan, rute optimal, predikat, tantangan
│   ├── 08-route-builder.js   layar menyusun rute
│   ├── 09-results.js         layar hasil & kartu berbagi
│   └── 10-main.js            beranda & perpindahan layar
├── simulated-matrix.csv      salinan matriks untuk dibuka di Excel
├── tools/verify_optimal.py   verifikasi independen optimum (MILP, Python)
├── CODE-GUIDE.md             dokumen ini
└── README.md                 cara menjalankan & mengunggah
```

**Nomor di depan nama file = urutan dimuat.** Setiap file hanya boleh memakai file bernomor lebih kecil. Setiap file mengekspor satu objek global (misalnya `window.KIAlat`), dan file berikutnya mengambilnya dari sana.

| Nomor | Ekspor | Isi | Menggambar layar? |
|---|---|---|---|
| 01 | `KICities` | daftar kota | tidak |
| 02 | `KI_MATRIKS` | teks CSV matriks | tidak |
| 03 | `KIGame` | `evaluateRoute`, `scoreRoute`, `formatHM`, … | tidak |
| 04 | `KISolver` | `solveATSP` | tidak |
| 05 | `KIMap` | `render` (SVG), `createZoom` | menghasilkan SVG |
| 06 | `KIAlat` | `$`, `esc`, `fmt`, `simpan`, `toast`, `tabelLeg`, … | potongan HTML |
| 07 | `KIPermainan` | `matriks`, `mulaiGame`, `catatSelesai`, `optimalUntuk`, `predikat`, `tautanTantangan` | tidak |
| 08 | `KIPenyusunRute` | kelas layar penyusun rute | ya |
| 09 | `KIHasil` | `tampilkan()` layar hasil | ya |
| 10 | — | `pindah()` & beranda; menjalankan aplikasi | ya |

---

## 2. Alur program

```
index.html dimuat
  └─ 10-main.js: pindah('beranda')
        └─ tampilkanBeranda()  ── pemain isi nama & kota awal, tekan "Mulai"
              └─ KIPermainan.mulaiGame()  → simpan objek game di HP
              └─ pindah('main')
                    └─ new KIPenyusunRute({...})          (08)
                          setiap aksi pemain → ubah(ruteBaru)
                             ├─ evaluateRoute()  hitung total            (03)
                             ├─ buatUmpanBalik() chip ▼/▲ + leg baru
                             ├─ catatRiwayat()   titik grafik perbaikan
                             ├─ simpan draf ke localStorage
                             └─ segarkan()       gambar ulang layar
                          tombol "Selesai" → onSelesai(rute, ev, versi)
                    └─ KIPermainan.catatSelesai() → simpan hasil terbaik
                    └─ pindah('hasil')
                          └─ KIHasil.tampilkan()                   (09)
                                ├─ optimalUntuk() & predikat()      (07)
                                ├─ gambarKartu()  PNG 1080×1350 di canvas
                                └─ tombol Perbaiki → pindah('main')
```

Di latar belakang, sejak beranda tampil, `pastikanOptimum()` (07) menjalankan solver (04) di **Web Worker**, sehingga layar tidak macet. Hasilnya disimpan di HP dan hanya dihitung sekali.

---

## 3. Bentuk data

**Rute** adalah array id kota **tanpa** kota awal. Kota awal di depan dan leg kembali ke kota awal ditambahkan otomatis saat menghitung.
```js
rute = ['36', '18', '16', /* … 37 kota */ '32']   // 36 = Serang, 18 = Bandar Lampung, …
```

**Matriks** (dibuat di 07 dari teks CSV di 02):
```js
matriks.ids      // ['11','12',…,'96']  — 38 id kota
matriks.minutes  // { '31>36': 105, '36>31': 100, … }  — menit per leg BERARAH
matriks.modes    // { '31>36': 'Darat', … }
```

**Hasil hitung** `KIGame.evaluateRoute(matriks, kotaAwal, rute)` (03):
```js
{ legs: [{from, to, minutes, mode, missing}], travelMinutes, stayMinutes, totalMinutes,
  complete, valid, missingCities, missingLegs, visitedCount, requiredCount }
```

**Permainan** yang tersimpan di HP (`localStorage`, kunci `ki:solo:game`):
```js
{ id, start, name, startedAt, best, last, finishes, challenge }
best = { route, total, travel, stay, versions, elapsed, at }
```

---

## 4. Rumus dan aturan

| Hal | Rumus / aturan | File & fungsi |
|---|---|---|
| Total waktu perjalanan | Σ waktu tempuh semua leg (termasuk leg kembali) + 60 × 38 | 03 · `evaluateRoute` |
| Menginap per kota | 60 menit (`STAY_MIN`) | 03 · baris 10 |
| Rute valid | 37 kota tepat sekali, tanpa duplikat, semua leg ada di matriks | 03 · `evaluateRoute` |
| Chip selisih | total sesudah − total sebelum (rute lengkap); waktu tempuh bila parsial | 08 · `buatUmpanBalik` |
| Persentase dari optimum | (total pemain − total optimal) ÷ waktu tempuh optimal × 100% | 07 · `predikat` |
| Predikat bintang | 0 → Rute optimal!, ≤1% ★5, ≤3% ★4, ≤7% ★3, ≤15% ★2, >15% ★1 | 07 · `AMBANG` |

---

## 5. Solver eksak (04-solver.js), ringkas

1. **Batas bawah dari Assignment Problem.** Pilih satu leg keluar dan satu leg masuk per kota dengan biaya minimum (metode Hungaria, `assignment()`). Hasilnya bisa berupa beberapa subtur, jadi nilainya ≤ tur terbaik.
2. Jika hasilnya sudah **satu tur utuh**, tur itu optimal untuk cabang tersebut.
3. Jika ada subtur, **bercabang**: setiap cabang melarang satu leg dari subtur terkecil.
4. Cabang yang batas bawahnya ≥ tur terbaik yang sudah ditemukan **dipangkas**.
5. Selesai bila tidak ada cabang tersisa: batas bawah = nilai tur terbaik, jadi **optimum terbukti**.

Untuk Data simulasi, prosesnya ±3 detik dan menghasilkan waktu tempuh 141 j 20 m (total 179 j 20 m). Hasil ini dicek ulang secara independen dengan MILP:
```
pip install scipy numpy
python3 tools/verify_optimal.py
python3 tools/verify_optimal.py --rute "Serang,Bandar Lampung,…"   # periksa rute siapa pun
```

---

## 6. "Saya ingin mengubah …" → buka file ini

| Ingin mengubah | Buka | Cari |
|---|---|---|
| Angka waktu tempuh (matriks) | `js/02-matrix-data.js` | teks di antara backtick `` ` `` (format sama dengan `simulated-matrix.csv`); ubah juga `versi` agar solver menghitung ulang |
| Lama menginap per kota | `js/03-rules.js` | `STAY_MIN = 60` |
| Ambang & label bintang | `js/07-game.js` | `AMBANG` |
| Teks aturan di beranda | `js/06-utils.js` | `ATURAN` |
| Teks & tata letak kartu media sosial | `js/09-results.js` | `gambarKartu` |
| Teks ajakan saat membagikan | `js/09-results.js` | `teksBagikan` |
| Warna utama | `css/styles.css` | `--sea`, `--sun` di `:root` |
| Warna leg (biru/kuning/oranye/merah) & batas jamnya | `js/05-map.js` | `HEAT` |
| Warna wilayah | `js/05-map.js` | `REGIONS` |
| Chip wilayah untuk zoom | `js/05-map.js` | `ZREGIONS` |
| Tampilan beranda | `js/10-main.js` | `tampilkanBeranda` |
| Daftar kota & sumber resmi | `js/01-cities.js` | `DATASET`, baris `['31', 'DKI Jakarta', …]` |

> Setelah mengubah matriks, ganti nilai `versi` di `02-matrix-data.js` (misalnya `simulasi-v2`). Rute optimal disimpan di HP per versi, sehingga versi baru membuat solver menghitung ulang.

---

## 7. Menjalankan & mengunggah

- **Coba cepat:** klik dua kali `index.html`. Semua fitur jalan, kecuali tautan tantangan yang baru aktif setelah di-hosting. Solver berjalan tanpa Web Worker, jadi layar bisa tertahan ±3 detik sekali saja.
- **Server lokal** (sama persis dengan hosting): di folder ini jalankan `python3 -m http.server 8000`, lalu buka `http://localhost:8000`.
- **GitHub Pages:** unggah seluruh isi folder ke repositori, lalu buka **Settings → Pages → Deploy from a branch → main / (root)**.

---

## 8. Ide latihan untuk mahasiswa

1. **Heuristik tetangga terdekat:** tambahkan tombol "Isi otomatis" yang menyusun rute dengan memilih kota tercepat dari kota terakhir. Bandingkan totalnya dengan optimum.
2. **2-opt / or-opt:** perbaiki rute pemain secara otomatis dan catat berapa versi yang dibutuhkan untuk mencapai ≤ 3% dari optimum.
3. **Formulasi MILP:** pelajari `tools/verify_optimal.py`, lalu ganti kendala subtur DFJ dengan MTZ dan bandingkan waktu penyelesaiannya.
4. **Data nyata:** isi matriks dengan waktu tempuh dari jadwal sungguhan, lalu bandingkan rute optimalnya dengan Data simulasi.
5. **Fungsi tujuan lain:** ganti menit dengan jarak (km) atau biaya (Rp). Apakah rute optimalnya berubah?
