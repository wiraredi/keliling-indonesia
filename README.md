# Keliling Indonesia — Latihan Mandiri

Permainan *Traveling Salesman Problem* (TSP) untuk kelas Riset Operasi. Pemain menyusun perjalanan pulang-pergi tercepat melalui ibu kota ke-38 provinsi Indonesia, membandingkannya dengan rute optimal yang dibuktikan solver eksak, lalu membagikan kartu hasil ke media sosial.

- Tanpa server, tanpa akun, tanpa *build*: HTML + CSS + JavaScript murni.
- Progres pemain tersimpan di browser HP masing-masing.

## Menjalankan

| Cara | Langkah |
|---|---|
| Coba cepat | Klik dua kali `index.html` |
| Server lokal | `python3 -m http.server 8000` di folder ini, lalu buka `http://localhost:8000` |
| GitHub Pages | Unggah seluruh isi folder → **Settings → Pages → Deploy from a branch → main / (root)** → situs aktif di `https://NAMA-AKUN.github.io/NAMA-REPO/` |

Tombol **Bagikan** (WhatsApp, Instagram, dll.) dan **tautan tantangan** aktif setelah situs di-hosting dengan https.

## Mempelajari kode

Mulai dari **[CODE-GUIDE.md](CODE-GUIDE.md)**. Isinya: peta file, alur program, bentuk data, rumus skor, cara kerja solver, dan tabel "ingin mengubah X → buka file Y".

## Data

- **Ibu kota provinsi:** 38 provinsi, diverifikasi 3 Desember 2026 terhadap Kepmendagri 2025 dan undang-undang pembentukan provinsi (sumber lengkap tampil di aplikasi, bagian *Tentang data*).
- **Waktu tempuh:** *Data simulasi* untuk latihan, bukan jadwal nyata. Matriksnya berarah (A→B bisa berbeda dari B→A).
- **Rute optimal Data simulasi:** waktu tempuh 141 j 20 m, total perjalanan 179 j 20 m. Terbukti dengan solver branch-and-bound di aplikasi dan dicek ulang dengan MILP (`tools/verify_optimal.py`).
