/*
 * 02 · DATA MATRIKS WAKTU TEMPUH ("Data simulasi")
 * -------------------------------------------------
 * Matriks berarah 38 × 37 = 1.406 baris: waktu dari pintu ke pintu antar-ibu kota, dalam menit.
 * A → B boleh berbeda dari B → A (TSP asimetris).
 *
 * Kolom:
 *   asal, tujuan  = id provinsi (lihat 01-cities.js, mis. 31 = Jakarta)
 *   menit         = waktu tempuh leg itu
 *   moda          = keterangan moda (Udara, Darat, Darat + Feri, …), hanya untuk tampilan
 *   keterangan    = catatan tambahan (mis. kota transit)
 *
 * PENTING: angka ini SIMULASI untuk latihan, bukan jadwal nyata.
 * Untuk mengganti data: ganti isi teks di antara tanda backtick (`) dengan CSV Anda
 * (format kolom sama), atau salin isi file simulated-matrix.csv yang sudah diubah.
 * Salinan yang sama tersedia sebagai simulated-matrix.csv untuk dibuka di Excel.
 */
window.KI_MATRIKS = {
  label: 'Data simulasi',
  versi: 'simulasi-v1',
  info: 'Data simulasi untuk latihan, BUKAN jadwal nyata. Setiap angka adalah waktu dari pintu ke pintu antar-ibu kota dan sudah termasuk proses bandara, waktu transit, estimasi waktu tunggu jadwal yang berbeda per arah, akses ke bandara, serta istirahat dan penyeberangan feri untuk rute darat. Kota transit tidak dihitung sebagai kunjungan.',
  csv: `
asal,tujuan,menit,moda,keterangan
11,12,220,Udara,
11,13,435,Udara (transit Medan),
11,14,260,Udara,
11,15,450,Udara (transit Medan),
11,16,465,Udara (transit Medan),
11,17,430,Udara (transit Medan),
11,18,450,Udara (transit Medan),
11,19,490,Udara (transit Medan),
11,21,440,Udara (transit Medan),
11,31,365,Udara,
11,32,560,Udara (transit Jakarta),tiba via bandara terdekat
11,33,525,Udara (transit Medan),
11,34,550,Udara (transit Medan),tiba via YIA
11,35,365,Udara,
11,36,545,Udara (transit Medan),tiba via Bandara Soekarno-Hatta
11,51,385,Udara,
11,52,560,Udara (transit Medan),
11,53,615,Udara (transit Medan),
11,61,515,Udara (transit Medan),
11,62,495,Udara (transit Medan),
11,63,515,Udara (transit Medan),
11,64,595,Udara (transit Medan),
11,65,545,Udara (transit Medan),
11,71,615,Udara (transit Medan),
11,72,575,Udara (transit Medan),
11,73,465,Udara,
11,74,595,Udara (transit Medan),
11,75,590,Udara (transit Medan),
11,76,565,Udara (transit Medan),
11,81,635,Udara (transit Medan),
11,82,705,Udara (transit Medan),tiba via Ternate + speedboat
11,91,760,Udara (transit Medan),
11,92,730,Udara (transit Medan),
11,93,805,Udara (transit Medan),
11,94,725,Udara (transit Medan),
11,95,940,Udara (transit Medan & Jayapura),
11,96,705,Udara (transit Medan),
12,11,230,Udara,
12,13,195,Udara,
12,14,245,Udara,
12,15,275,Udara,
12,16,235,Udara,
12,17,230,Udara,
12,18,280,Udara,
12,19,290,Udara,
12,21,240,Udara,
12,31,330,Udara,
12,32,390,Udara,tiba via bandara terdekat
12,33,325,Udara,
12,34,400,Udara,tiba via YIA
12,35,340,Udara,
12,36,400,Udara,tiba via Bandara Soekarno-Hatta
12,51,380,Udara,
12,52,360,Udara,
12,53,480,Udara,
12,61,315,Udara,
12,62,330,Udara,
12,63,390,Udara,
12,64,375,Udara,
12,65,345,Udara,
12,71,410,Udara,
12,72,360,Udara,
12,73,365,Udara,
12,74,425,Udara,
12,75,415,Udara,
12,76,400,Udara,
12,81,460,Udara,
12,82,540,Udara,tiba via Ternate + speedboat
12,91,590,Udara,
12,92,540,Udara,
12,93,625,Udara,
12,94,570,Udara,
12,95,755,Udara (transit Jayapura),
12,96,460,Udara,
13,11,385,Udara (transit Medan),
13,12,235,Udara,
13,14,240,Udara,
13,15,240,Udara,
13,16,260,Udara,
13,17,240,Udara,
13,18,280,Udara,
13,19,215,Udara,
13,21,215,Udara,
13,31,230,Udara,
13,32,550,Udara (transit Jakarta),tiba via bandara terdekat
13,33,420,Udara (transit Jakarta),
13,34,535,Udara (transit Jakarta),tiba via YIA
13,35,345,Udara,
13,36,355,Udara,tiba via Bandara Soekarno-Hatta
13,51,345,Udara,
13,52,465,Udara (transit Surabaya),
13,53,580,Udara (transit Surabaya),
13,61,485,Udara (transit Jakarta),
13,62,465,Udara (transit Jakarta),
13,63,485,Udara (transit Jakarta),
13,64,560,Udara (transit Jakarta),
13,65,550,Udara (transit Jakarta),
13,71,580,Udara (transit Jakarta),
13,72,530,Udara (transit Jakarta),
13,73,380,Udara,
13,74,525,Udara (transit Makassar),
13,75,565,Udara (transit Jakarta),
13,76,555,Udara (transit Jakarta),
13,81,595,Udara (transit Makassar),
13,82,690,Udara (transit Makassar),tiba via Ternate + speedboat
13,91,710,Udara (transit Makassar),
13,92,670,Udara (transit Makassar),
13,93,680,Udara (transit Makassar),
13,94,645,Udara (transit Makassar),
13,95,890,Udara (transit Makassar & Jayapura),
13,96,630,Udara (transit Makassar),
14,11,260,Udara,
14,12,210,Udara,
14,13,195,Udara,
14,15,230,Udara,
14,16,255,Udara,
14,17,255,Udara,
14,18,280,Udara,
14,19,270,Udara,
14,21,200,Udara,
14,31,250,Udara,
14,32,500,Udara (transit Jakarta),tiba via bandara terdekat
14,33,435,Udara (transit Jakarta),
14,34,540,Udara (transit Jakarta),tiba via YIA
14,35,335,Udara,
14,36,495,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
14,51,335,Udara,
14,52,510,Udara (transit Surabaya),
14,53,600,Udara (transit Surabaya),
14,61,225,Udara,
14,62,470,Udara (transit Jakarta),
14,63,515,Udara (transit Jakarta),
14,64,550,Udara (transit Jakarta),
14,65,580,Udara (transit Jakarta),
14,71,595,Udara (transit Makassar),
14,72,545,Udara (transit Jakarta),
14,73,370,Udara,
14,74,555,Udara (transit Makassar),
14,75,550,Udara (transit Makassar),
14,76,550,Udara (transit Jakarta),
14,81,595,Udara (transit Makassar),
14,82,650,Udara (transit Makassar),tiba via Ternate + speedboat
14,91,740,Udara (transit Makassar),
14,92,675,Udara (transit Makassar),
14,93,730,Udara (transit Makassar),
14,94,645,Udara (transit Makassar),
14,95,860,Udara (transit Makassar & Jayapura),
14,96,620,Udara (transit Makassar),
15,11,460,Udara (transit Medan),
15,12,265,Udara,
15,13,200,Udara,
15,14,200,Udara,
15,16,230,Udara,
15,17,250,Udara,
15,18,215,Udara,
15,19,200,Udara,
15,21,205,Udara,
15,31,215,Udara,
15,32,365,Udara,tiba via bandara terdekat
15,33,405,Udara (transit Jakarta),
15,34,510,Udara (transit Jakarta),tiba via YIA
15,35,310,Udara,
15,36,325,Udara,tiba via Bandara Soekarno-Hatta
15,51,325,Udara,
15,52,440,Udara (transit Surabaya),
15,53,560,Udara (transit Surabaya),
15,61,255,Udara,
15,62,480,Udara (transit Jakarta),
15,63,460,Udara (transit Jakarta),
15,64,500,Udara (transit Jakarta),
15,65,520,Udara (transit Jakarta),
15,71,600,Udara (transit Makassar),
15,72,495,Udara (transit Jakarta),
15,73,325,Udara,
15,74,490,Udara (transit Makassar),
15,75,525,Udara (transit Makassar),
15,76,540,Udara (transit Jakarta),
15,81,605,Udara (transit Makassar),
15,82,660,Udara (transit Makassar),tiba via Ternate + speedboat
15,91,690,Udara (transit Makassar),
15,92,660,Udara (transit Makassar),
15,93,655,Udara (transit Makassar),
15,94,675,Udara (transit Makassar),
15,95,865,Udara (transit Makassar & Jayapura),
15,96,625,Udara (transit Makassar),
16,11,430,Udara (transit Medan),
16,12,250,Udara,
16,13,220,Udara,
16,14,210,Udara,
16,15,205,Udara,
16,17,245,Udara,
16,18,245,Udara,
16,19,225,Udara,
16,21,245,Udara,
16,31,195,Udara,
16,32,350,Udara,tiba via bandara terdekat
16,33,270,Udara,
16,34,310,Udara,tiba via YIA
16,35,285,Udara,
16,36,275,Udara,tiba via Bandara Soekarno-Hatta
16,51,270,Udara,
16,52,490,Udara (transit Surabaya),
16,53,495,Udara (transit Surabaya),
16,61,265,Udara,
16,62,480,Udara (transit Jakarta),
16,63,435,Udara (transit Jakarta),
16,64,465,Udara (transit Jakarta),
16,65,535,Udara (transit Jakarta),
16,71,535,Udara (transit Makassar),
16,72,525,Udara (transit Jakarta),
16,73,350,Udara,
16,74,485,Udara (transit Makassar),
16,75,520,Udara (transit Jakarta),
16,76,520,Udara (transit Jakarta),
16,81,590,Udara (transit Makassar),
16,82,645,Udara (transit Makassar),tiba via Ternate + speedboat
16,91,710,Udara (transit Makassar),
16,92,630,Udara (transit Makassar),
16,93,670,Udara (transit Makassar),
16,94,625,Udara (transit Makassar),
16,95,850,Udara (transit Makassar & Jayapura),
16,96,595,Udara (transit Makassar),
17,11,425,Udara (transit Medan),
17,12,230,Udara,
17,13,215,Udara,
17,14,215,Udara,
17,15,180,Udara,
17,16,195,Udara,
17,18,210,Udara,
17,19,235,Udara,
17,21,265,Udara,
17,31,200,Udara,
17,32,350,Udara,tiba via bandara terdekat
17,33,400,Udara (transit Jakarta),
17,34,500,Udara (transit Jakarta),tiba via YIA
17,35,310,Udara,
17,36,305,Udara,tiba via Bandara Soekarno-Hatta
17,51,295,Udara,
17,52,465,Udara (transit Surabaya),
17,53,540,Udara (transit Surabaya),
17,61,255,Udara,
17,62,430,Udara (transit Jakarta),
17,63,450,Udara (transit Jakarta),
17,64,520,Udara (transit Jakarta),
17,65,535,Udara (transit Jakarta),
17,71,575,Udara (transit Jakarta),
17,72,485,Udara (transit Jakarta),
17,73,355,Udara,
17,74,495,Udara (transit Makassar),
17,75,520,Udara (transit Jakarta),
17,76,510,Udara (transit Jakarta),
17,81,550,Udara (transit Makassar),
17,82,640,Udara (transit Jakarta),tiba via Ternate + speedboat
17,91,695,Udara (transit Makassar),
17,92,645,Udara (transit Makassar),
17,93,680,Udara (transit Makassar),
17,94,620,Udara (transit Makassar),
17,95,865,Udara (transit Makassar & Jayapura),
17,96,635,Udara (transit Makassar),
18,11,455,Udara (transit Medan),
18,12,320,Udara,
18,13,230,Udara,
18,14,245,Udara,
18,15,195,Udara,
18,16,175,Udara,
18,17,225,Udara,
18,19,235,Udara,
18,21,260,Udara,
18,31,215,Udara,
18,32,295,Udara,tiba via bandara terdekat
18,33,215,Udara,
18,34,270,Udara,tiba via YIA
18,35,230,Udara,
18,36,290,Darat + Feri,penyeberangan Bakauheni–Merak
18,51,280,Udara,
18,52,420,Udara (transit Jakarta),
18,53,530,Udara (transit Surabaya),
18,61,270,Udara,
18,62,460,Udara (transit Jakarta),
18,63,450,Udara (transit Jakarta),
18,64,490,Udara (transit Jakarta),
18,65,450,Udara (transit Jakarta),
18,71,535,Udara (transit Jakarta),
18,72,480,Udara (transit Jakarta),
18,73,315,Udara,
18,74,460,Udara (transit Makassar),
18,75,525,Udara (transit Jakarta),
18,76,475,Udara (transit Jakarta),
18,81,535,Udara (transit Makassar),
18,82,640,Udara (transit Jakarta),tiba via Ternate + speedboat
18,91,650,Udara (transit Makassar),
18,92,605,Udara (transit Makassar),
18,93,665,Udara (transit Surabaya),
18,94,585,Udara (transit Makassar),
18,95,810,Udara (transit Makassar & Jayapura),
18,96,615,Udara (transit Makassar),
19,11,495,Udara (transit Medan),
19,12,310,Udara,
19,13,250,Udara,
19,14,210,Udara,
19,15,180,Udara,
19,16,170,Udara,
19,17,260,Udara,
19,18,225,Udara,
19,21,185,Udara,
19,31,225,Udara,
19,32,315,Udara,tiba via bandara terdekat
19,33,225,Udara,
19,34,305,Udara,tiba via YIA
19,35,245,Udara,
19,36,290,Udara,tiba via Bandara Soekarno-Hatta
19,51,260,Udara,
19,52,425,Udara (transit Surabaya),
19,53,510,Udara (transit Surabaya),
19,61,250,Udara,
19,62,285,Udara,
19,63,450,Udara (transit Jakarta),
19,64,485,Udara (transit Jakarta),
19,65,490,Udara (transit Jakarta),
19,71,520,Udara (transit Makassar),
19,72,485,Udara (transit Surabaya),
19,73,275,Udara,
19,74,520,Udara (transit Makassar),
19,75,500,Udara (transit Makassar),
19,76,485,Udara (transit Surabaya),
19,81,515,Udara (transit Makassar),
19,82,660,Udara (transit Makassar),tiba via Ternate + speedboat
19,91,645,Udara (transit Makassar),
19,92,625,Udara (transit Makassar),
19,93,645,Udara (transit Makassar),
19,94,630,Udara (transit Makassar),
19,95,855,Udara (transit Makassar & Jayapura),
19,96,565,Udara (transit Makassar),
21,11,450,Udara (transit Medan),
21,12,235,Udara,
21,13,245,Udara,
21,14,245,Udara,
21,15,220,Udara,
21,16,230,Udara,
21,17,255,Udara,
21,18,255,Udara,
21,19,220,Udara,
21,31,255,Udara,
21,32,505,Udara (transit Jakarta),tiba via bandara terdekat
21,33,425,Udara (transit Jakarta),
21,34,530,Udara (transit Jakarta),tiba via YIA
21,35,335,Udara,
21,36,295,Udara,tiba via Bandara Soekarno-Hatta
21,51,325,Udara,
21,52,445,Udara (transit Surabaya),
21,53,510,Udara (transit Makassar),
21,61,210,Udara,
21,62,450,Udara (transit Jakarta),
21,63,525,Udara (transit Jakarta),
21,64,505,Udara (transit Jakarta),
21,65,565,Udara (transit Jakarta),
21,71,530,Udara (transit Makassar),
21,72,510,Udara (transit Makassar),
21,73,320,Udara,
21,74,545,Udara (transit Makassar),
21,75,575,Udara (transit Makassar),
21,76,500,Udara (transit Makassar),
21,81,560,Udara (transit Makassar),
21,82,625,Udara (transit Makassar),tiba via Ternate + speedboat
21,91,690,Udara (transit Makassar),
21,92,640,Udara (transit Makassar),
21,93,645,Udara (transit Makassar),
21,94,620,Udara (transit Makassar),
21,95,850,Udara (transit Makassar & Jayapura),
21,96,600,Udara (transit Makassar),
31,11,330,Udara,
31,12,305,Udara,
31,13,245,Udara,
31,14,235,Udara,
31,15,230,Udara,
31,16,240,Udara,
31,17,260,Udara,
31,18,180,Udara,
31,19,220,Udara,
31,21,220,Udara,
31,32,170,Darat,
31,33,230,Udara,
31,34,280,Udara,tiba via YIA
31,35,270,Udara,
31,36,105,Darat,
31,51,285,Udara,
31,52,285,Udara,
31,53,340,Udara,
31,61,270,Udara,
31,62,250,Udara,
31,63,280,Udara,
31,64,290,Udara,
31,65,320,Udara,
31,71,345,Udara,
31,72,350,Udara,
31,73,330,Udara,
31,74,300,Udara,
31,75,335,Udara,
31,76,290,Udara,
31,81,355,Udara,
31,82,465,Udara,tiba via Ternate + speedboat
31,91,470,Udara,
31,92,480,Udara,
31,93,485,Udara,
31,94,430,Udara,
31,95,710,Udara (transit Jayapura),
31,96,395,Udara,
32,11,555,Udara (transit Jakarta),berangkat via bandara terdekat
32,12,370,Udara,berangkat via bandara terdekat
32,13,540,Udara (transit Jakarta),berangkat via bandara terdekat
32,14,525,Udara (transit Jakarta),berangkat via bandara terdekat
32,15,350,Udara,berangkat via bandara terdekat
32,16,355,Udara,berangkat via bandara terdekat
32,17,310,Udara,berangkat via bandara terdekat
32,18,285,Udara,berangkat via bandara terdekat
32,19,335,Udara,berangkat via bandara terdekat
32,21,480,Udara (transit Jakarta),berangkat via bandara terdekat
32,31,170,Darat,
32,33,275,Udara,berangkat via bandara terdekat
32,34,380,Udara,berangkat via bandara terdekat; tiba via YIA
32,35,325,Udara,berangkat via bandara terdekat
32,36,280,Darat,
32,51,370,Udara,berangkat via bandara terdekat
32,52,490,Udara (transit Denpasar),berangkat via bandara terdekat
32,53,605,Udara (transit Denpasar),berangkat via bandara terdekat
32,61,315,Udara,berangkat via bandara terdekat
32,62,365,Udara,berangkat via bandara terdekat
32,63,360,Udara,berangkat via bandara terdekat
32,64,545,Udara (transit Jakarta),berangkat via bandara terdekat
32,65,545,Udara (transit Jakarta),berangkat via bandara terdekat
32,71,645,Udara (transit Surabaya),berangkat via bandara terdekat
32,72,540,Udara (transit Surabaya),berangkat via bandara terdekat
32,73,420,Udara,berangkat via bandara terdekat
32,74,585,Udara (transit Makassar),berangkat via bandara terdekat
32,75,575,Udara (transit Surabaya),berangkat via bandara terdekat
32,76,515,Udara (transit Surabaya),berangkat via bandara terdekat
32,81,630,Udara (transit Makassar),berangkat via bandara terdekat
32,82,730,Udara (transit Surabaya),berangkat via bandara terdekat; tiba via Ternate + speedboat
32,91,770,Udara (transit Makassar),berangkat via bandara terdekat
32,92,665,Udara (transit Makassar),berangkat via bandara terdekat
32,93,755,Udara (transit Surabaya),berangkat via bandara terdekat
32,94,720,Udara (transit Makassar),berangkat via bandara terdekat
32,95,930,Udara (transit Makassar & Jayapura),berangkat via bandara terdekat
32,96,625,Udara (transit Makassar),berangkat via bandara terdekat
33,11,550,Udara (transit Medan),
33,12,365,Udara,
33,13,425,Udara (transit Jakarta),
33,14,415,Udara (transit Jakarta),
33,15,435,Udara (transit Jakarta),
33,16,220,Udara,
33,17,450,Udara (transit Jakarta),
33,18,265,Udara,
33,19,235,Udara,
33,21,415,Udara (transit Jakarta),
33,31,245,Udara,
33,32,330,Udara,tiba via bandara terdekat
33,34,125,Darat,
33,35,200,Udara,
33,36,290,Udara,tiba via Bandara Soekarno-Hatta
33,51,260,Udara,
33,52,230,Udara,
33,53,455,Udara (transit Surabaya),
33,61,225,Udara,
33,62,225,Udara,
33,63,220,Udara,
33,64,435,Udara (transit Surabaya),
33,65,440,Udara (transit Surabaya),
33,71,505,Udara (transit Surabaya),
33,72,435,Udara (transit Surabaya),
33,73,255,Udara,
33,74,460,Udara (transit Makassar),
33,75,490,Udara (transit Surabaya),
33,76,425,Udara (transit Surabaya),
33,81,530,Udara (transit Makassar),
33,82,570,Udara (transit Surabaya),tiba via Ternate + speedboat
33,91,645,Udara (transit Makassar),
33,92,580,Udara (transit Makassar),
33,93,620,Udara (transit Surabaya),
33,94,560,Udara (transit Makassar),
33,95,825,Udara (transit Makassar & Jayapura),
33,96,565,Udara (transit Makassar),
34,11,585,Udara (transit Medan),berangkat via YIA
34,12,410,Udara,berangkat via YIA
34,13,535,Udara (transit Jakarta),berangkat via YIA
34,14,540,Udara (transit Jakarta),berangkat via YIA
34,15,480,Udara (transit Jakarta),berangkat via YIA
34,16,350,Udara,berangkat via YIA
34,17,450,Udara (transit Jakarta),berangkat via YIA
34,18,285,Udara,berangkat via YIA
34,19,345,Udara,berangkat via YIA
34,21,480,Udara (transit Jakarta),berangkat via YIA
34,31,295,Udara,berangkat via YIA
34,32,395,Udara,berangkat via YIA; tiba via bandara terdekat
34,33,125,Darat,
34,35,290,Udara,berangkat via YIA
34,36,330,Udara,berangkat via YIA; tiba via Bandara Soekarno-Hatta
34,51,270,Udara,berangkat via YIA
34,52,300,Udara,berangkat via YIA
34,53,525,Udara (transit Denpasar),berangkat via YIA
34,61,295,Udara,berangkat via YIA
34,62,290,Udara,berangkat via YIA
34,63,335,Udara,berangkat via YIA
34,64,520,Udara (transit Surabaya),berangkat via YIA
34,65,505,Udara (transit Surabaya),berangkat via YIA
34,71,575,Udara (transit Surabaya),berangkat via YIA
34,72,510,Udara (transit Surabaya),berangkat via YIA
34,73,340,Udara,berangkat via YIA
34,74,485,Udara (transit Makassar),berangkat via YIA
34,75,550,Udara (transit Surabaya),berangkat via YIA
34,76,455,Udara (transit Surabaya),berangkat via YIA
34,81,570,Udara (transit Surabaya),berangkat via YIA
34,82,670,Udara (transit Surabaya),berangkat via YIA; tiba via Ternate + speedboat
34,91,680,Udara (transit Surabaya),berangkat via YIA
34,92,590,Udara (transit Makassar),berangkat via YIA
34,93,705,Udara (transit Denpasar),berangkat via YIA
34,94,640,Udara (transit Surabaya),berangkat via YIA
34,95,865,Udara (transit Surabaya & Jayapura),berangkat via YIA
34,96,635,Udara (transit Makassar),berangkat via YIA
35,11,375,Udara,
35,12,355,Udara,
35,13,350,Udara,
35,14,285,Udara,
35,15,280,Udara,
35,16,260,Udara,
35,17,305,Udara,
35,18,230,Udara,
35,19,265,Udara,
35,21,280,Udara,
35,31,255,Udara,
35,32,290,Udara,tiba via bandara terdekat
35,33,240,Udara,
35,34,235,Udara,tiba via YIA
35,36,355,Udara,tiba via Bandara Soekarno-Hatta
35,51,210,Udara,
35,52,200,Udara,
35,53,290,Udara,
35,61,285,Udara,
35,62,230,Udara,
35,63,255,Udara,
35,64,320,Udara,
35,65,325,Udara,
35,71,345,Udara,
35,72,245,Udara,
35,73,220,Udara,
35,74,265,Udara,
35,75,320,Udara,
35,76,255,Udara,
35,81,315,Udara,
35,82,455,Udara,tiba via Ternate + speedboat
35,91,485,Udara,
35,92,385,Udara,
35,93,470,Udara,
35,94,425,Udara,
35,95,635,Udara (transit Jayapura),
35,96,390,Udara,
36,11,540,Udara (transit Medan),berangkat via Bandara Soekarno-Hatta
36,12,370,Udara,berangkat via Bandara Soekarno-Hatta
36,13,320,Udara,berangkat via Bandara Soekarno-Hatta
36,14,470,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,15,335,Udara,berangkat via Bandara Soekarno-Hatta
36,16,290,Udara,berangkat via Bandara Soekarno-Hatta
36,17,325,Udara,berangkat via Bandara Soekarno-Hatta
36,18,255,Darat + Feri,penyeberangan Bakauheni–Merak
36,19,330,Udara,berangkat via Bandara Soekarno-Hatta
36,21,335,Udara,berangkat via Bandara Soekarno-Hatta
36,31,100,Darat,
36,32,275,Darat,
36,33,275,Udara,berangkat via Bandara Soekarno-Hatta
36,34,375,Udara,berangkat via Bandara Soekarno-Hatta; tiba via YIA
36,35,300,Udara,berangkat via Bandara Soekarno-Hatta
36,51,345,Udara,berangkat via Bandara Soekarno-Hatta
36,52,505,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,53,560,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,61,320,Udara,berangkat via Bandara Soekarno-Hatta
36,62,465,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,63,525,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,64,550,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,65,535,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,71,595,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,72,535,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,73,420,Udara,berangkat via Bandara Soekarno-Hatta
36,74,585,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,75,555,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,76,545,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,81,610,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,82,725,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta; tiba via Ternate + speedboat
36,91,745,Udara (transit Makassar),berangkat via Bandara Soekarno-Hatta
36,92,660,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,93,730,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
36,94,675,Udara (transit Makassar),berangkat via Bandara Soekarno-Hatta
36,95,875,Udara (transit Makassar & Jayapura),berangkat via Bandara Soekarno-Hatta
36,96,675,Udara (transit Jakarta),berangkat via Bandara Soekarno-Hatta
51,11,420,Udara,
51,12,410,Udara,
51,13,375,Udara,
51,14,310,Udara,
51,15,330,Udara,
51,16,280,Udara,
51,17,285,Udara,
51,18,295,Udara,
51,19,275,Udara,
51,21,315,Udara,
51,31,255,Udara,
51,32,315,Udara,tiba via bandara terdekat
51,33,220,Udara,
51,34,270,Udara,tiba via YIA
51,35,235,Udara,
51,36,335,Udara,tiba via Bandara Soekarno-Hatta
51,52,225,Udara,
51,53,280,Udara,
51,61,255,Udara,
51,62,230,Udara,
51,63,225,Udara,
51,64,305,Udara,
51,65,280,Udara,
51,71,290,Udara,
51,72,260,Udara,
51,73,255,Udara,
51,74,245,Udara,
51,75,280,Udara,
51,76,225,Udara,
51,81,305,Udara,
51,82,440,Udara,tiba via Ternate + speedboat
51,91,395,Udara,
51,92,360,Udara,
51,93,410,Udara,
51,94,410,Udara,
51,95,570,Udara (transit Jayapura),
51,96,360,Udara,
52,11,535,Udara (transit Medan),
52,12,405,Udara,
52,13,505,Udara (transit Surabaya),
52,14,505,Udara (transit Surabaya),
52,15,480,Udara (transit Surabaya),
52,16,465,Udara (transit Surabaya),
52,17,440,Udara (transit Surabaya),
52,18,445,Udara (transit Jakarta),
52,19,480,Udara (transit Surabaya),
52,21,495,Udara (transit Surabaya),
52,31,260,Udara,
52,32,520,Udara (transit Denpasar),tiba via bandara terdekat
52,33,225,Udara,
52,34,275,Udara,tiba via YIA
52,35,245,Udara,
52,36,505,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
52,51,210,Udara,
52,53,280,Udara,
52,61,410,Udara (transit Denpasar),
52,62,215,Udara,
52,63,255,Udara,
52,64,455,Udara (transit Denpasar),
52,65,435,Udara (transit Denpasar),
52,71,490,Udara (transit Makassar),
52,72,400,Udara (transit Makassar),
52,73,265,Udara,
52,74,275,Udara,
52,75,410,Udara (transit Makassar),
52,76,215,Udara,
52,81,495,Udara (transit Makassar),
52,82,545,Udara (transit Makassar),tiba via Ternate + speedboat
52,91,555,Udara (transit Makassar),
52,92,505,Udara (transit Makassar),
52,93,570,Udara (transit Denpasar),
52,94,510,Udara (transit Makassar),
52,95,755,Udara (transit Makassar & Jayapura),
52,96,530,Udara (transit Makassar),
53,11,625,Udara (transit Medan),
53,12,465,Udara,
53,13,555,Udara (transit Surabaya),
53,14,535,Udara (transit Surabaya),
53,15,570,Udara (transit Surabaya),
53,16,495,Udara (transit Surabaya),
53,17,515,Udara (transit Surabaya),
53,18,475,Udara (transit Surabaya),
53,19,490,Udara (transit Surabaya),
53,21,550,Udara (transit Makassar),
53,31,330,Udara,
53,32,545,Udara (transit Denpasar),tiba via bandara terdekat
53,33,460,Udara (transit Surabaya),
53,34,505,Udara (transit Denpasar),tiba via YIA
53,35,320,Udara,
53,36,560,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
53,51,260,Udara,
53,52,260,Udara,
53,61,520,Udara (transit Makassar),
53,62,425,Udara (transit Makassar),
53,63,460,Udara (transit Makassar),
53,64,480,Udara (transit Makassar),
53,65,480,Udara (transit Makassar),
53,71,490,Udara (transit Makassar),
53,72,435,Udara (transit Makassar),
53,73,255,Udara,
53,74,215,Udara,
53,75,430,Udara (transit Makassar),
53,76,400,Udara (transit Makassar),
53,81,295,Udara,
53,82,545,Udara (transit Makassar),tiba via Ternate + speedboat
53,91,565,Udara (transit Makassar),
53,92,535,Udara (transit Makassar),
53,93,595,Udara (transit Makassar),
53,94,580,Udara (transit Makassar),
53,95,800,Udara (transit Makassar & Jayapura),
53,96,545,Udara (transit Makassar),
61,11,490,Udara (transit Medan),
61,12,255,Udara,
61,13,480,Udara (transit Jakarta),
61,14,270,Udara,
61,15,240,Udara,
61,16,255,Udara,
61,17,275,Udara,
61,18,280,Udara,
61,19,235,Udara,
61,21,225,Udara,
61,31,230,Udara,
61,32,310,Udara,tiba via bandara terdekat
61,33,235,Udara,
61,34,315,Udara,tiba via YIA
61,35,225,Udara,
61,36,300,Udara,tiba via Bandara Soekarno-Hatta
61,51,260,Udara,
61,52,450,Udara (transit Denpasar),
61,53,535,Udara (transit Makassar),
61,62,245,Udara,
61,63,240,Udara,
61,64,315,Udara,
61,65,520,Udara (transit Surabaya),
61,71,555,Udara (transit Makassar),
61,72,460,Udara (transit Makassar),
61,73,320,Udara,
61,74,440,Udara (transit Makassar),
61,75,480,Udara (transit Makassar),
61,76,475,Udara (transit Makassar),
61,81,500,Udara (transit Makassar),
61,82,645,Udara (transit Makassar),tiba via Ternate + speedboat
61,91,660,Udara (transit Makassar),
61,92,600,Udara (transit Makassar),
61,93,660,Udara (transit Makassar),
61,94,575,Udara (transit Makassar),
61,95,820,Udara (transit Makassar & Jayapura),
61,96,565,Udara (transit Makassar),
62,11,510,Udara (transit Medan),
62,12,305,Udara,
62,13,510,Udara (transit Jakarta),
62,14,475,Udara (transit Jakarta),
62,15,445,Udara (transit Jakarta),
62,16,480,Udara (transit Jakarta),
62,17,490,Udara (transit Jakarta),
62,18,425,Udara (transit Jakarta),
62,19,285,Udara,
62,21,470,Udara (transit Jakarta),
62,31,225,Udara,
62,32,350,Udara,tiba via bandara terdekat
62,33,255,Udara,
62,34,330,Udara,tiba via YIA
62,35,235,Udara,
62,36,475,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
62,51,240,Udara,
62,52,265,Udara,
62,53,480,Udara (transit Makassar),
62,61,210,Udara,
62,63,195,Udara,
62,64,270,Udara,
62,65,210,Udara,
62,71,480,Udara (transit Makassar),
62,72,210,Udara,
62,73,225,Udara,
62,74,410,Udara (transit Makassar),
62,75,455,Udara (transit Makassar),
62,76,250,Udara,
62,81,510,Udara (transit Makassar),
62,82,595,Udara (transit Makassar),tiba via Ternate + speedboat
62,91,630,Udara (transit Makassar),
62,92,505,Udara (transit Makassar),
62,93,625,Udara (transit Makassar),
62,94,535,Udara (transit Makassar),
62,95,765,Udara (transit Makassar & Jayapura),
62,96,525,Udara (transit Makassar),
63,11,540,Udara (transit Medan),
63,12,345,Udara,
63,13,490,Udara (transit Jakarta),
63,14,480,Udara (transit Jakarta),
63,15,475,Udara (transit Jakarta),
63,16,460,Udara (transit Jakarta),
63,17,490,Udara (transit Jakarta),
63,18,460,Udara (transit Jakarta),
63,19,490,Udara (transit Jakarta),
63,21,505,Udara (transit Jakarta),
63,31,265,Udara,
63,32,335,Udara,tiba via bandara terdekat
63,33,260,Udara,
63,34,345,Udara,tiba via YIA
63,35,205,Udara,
63,36,540,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
63,51,250,Udara,
63,52,225,Udara,
63,53,425,Udara (transit Makassar),
63,61,275,Udara,
63,62,205,Udara,
63,64,285,Udara,
63,65,295,Udara,
63,71,445,Udara (transit Makassar),
63,72,270,Udara,
63,73,215,Udara,
63,74,255,Udara,
63,75,490,Udara (transit Makassar),
63,76,210,Udara,
63,81,460,Udara (transit Makassar),
63,82,565,Udara (transit Makassar),tiba via Ternate + speedboat
63,91,570,Udara (transit Makassar),
63,92,555,Udara (transit Makassar),
63,93,580,Udara (transit Makassar),
63,94,540,Udara (transit Makassar),
63,95,750,Udara (transit Makassar & Jayapura),
63,96,485,Udara (transit Makassar),
64,11,535,Udara (transit Medan),
64,12,415,Udara,
64,13,515,Udara (transit Jakarta),
64,14,555,Udara (transit Jakarta),
64,15,520,Udara (transit Jakarta),
64,16,520,Udara (transit Jakarta),
64,17,530,Udara (transit Jakarta),
64,18,470,Udara (transit Jakarta),
64,19,520,Udara (transit Jakarta),
64,21,560,Udara (transit Jakarta),
64,31,305,Udara,
64,32,575,Udara (transit Jakarta),tiba via bandara terdekat
64,33,470,Udara (transit Surabaya),
64,34,525,Udara (transit Surabaya),tiba via YIA
64,35,260,Udara,
64,36,525,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
64,51,300,Udara,
64,52,455,Udara (transit Denpasar),
64,53,450,Udara (transit Makassar),
64,61,255,Udara,
64,62,235,Udara,
64,63,235,Udara,
64,65,205,Udara,
64,71,260,Udara,
64,72,220,Udara,
64,73,290,Udara,
64,74,250,Udara,
64,75,265,Udara,
64,76,225,Udara,
64,81,475,Udara (transit Makassar),
64,82,550,Udara (transit Makassar),tiba via Ternate + speedboat
64,91,605,Udara (transit Makassar),
64,92,575,Udara (transit Makassar),
64,93,570,Udara (transit Makassar),
64,94,530,Udara (transit Makassar),
64,95,790,Udara (transit Makassar & Jayapura),
64,96,535,Udara (transit Makassar),
65,11,555,Udara (transit Medan),
65,12,335,Udara,
65,13,525,Udara (transit Jakarta),
65,14,560,Udara (transit Jakarta),
65,15,525,Udara (transit Jakarta),
65,16,490,Udara (transit Jakarta),
65,17,545,Udara (transit Jakarta),
65,18,515,Udara (transit Jakarta),
65,19,510,Udara (transit Jakarta),
65,21,515,Udara (transit Jakarta),
65,31,335,Udara,
65,32,585,Udara (transit Jakarta),tiba via bandara terdekat
65,33,495,Udara (transit Surabaya),
65,34,505,Udara (transit Surabaya),tiba via YIA
65,35,300,Udara,
65,36,555,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
65,51,260,Udara,
65,52,460,Udara (transit Denpasar),
65,53,510,Udara (transit Makassar),
65,61,480,Udara (transit Surabaya),
65,62,245,Udara,
65,63,275,Udara,
65,64,270,Udara,
65,71,245,Udara,
65,72,195,Udara,
65,73,260,Udara,
65,74,445,Udara (transit Makassar),
65,75,245,Udara,
65,76,235,Udara,
65,81,525,Udara (transit Makassar),
65,82,565,Udara (transit Makassar),tiba via Ternate + speedboat
65,91,640,Udara (transit Makassar),
65,92,535,Udara (transit Makassar),
65,93,635,Udara (transit Makassar),
65,94,585,Udara (transit Makassar),
65,95,750,Udara (transit Makassar & Jayapura),
65,96,545,Udara (transit Makassar),
71,11,585,Udara (transit Medan),
71,12,455,Udara,
71,13,615,Udara (transit Jakarta),
71,14,585,Udara (transit Makassar),
71,15,545,Udara (transit Makassar),
71,16,590,Udara (transit Makassar),
71,17,575,Udara (transit Jakarta),
71,18,550,Udara (transit Jakarta),
71,19,530,Udara (transit Makassar),
71,21,555,Udara (transit Makassar),
71,31,330,Udara,
71,32,580,Udara (transit Surabaya),tiba via bandara terdekat
71,33,475,Udara (transit Surabaya),
71,34,570,Udara (transit Surabaya),tiba via YIA
71,35,340,Udara,
71,36,620,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
71,51,350,Udara,
71,52,445,Udara (transit Makassar),
71,53,505,Udara (transit Makassar),
71,61,545,Udara (transit Makassar),
71,62,460,Udara (transit Makassar),
71,63,480,Udara (transit Makassar),
71,64,280,Udara,
71,65,255,Udara,
71,72,230,Udara,
71,73,285,Udara,
71,74,270,Udara,
71,75,210,Udara,
71,76,260,Udara,
71,81,265,Udara,
71,82,280,Udara,tiba via Ternate + speedboat
71,91,615,Udara (transit Makassar),
71,92,570,Udara (transit Makassar),
71,93,590,Udara (transit Makassar),
71,94,585,Udara (transit Makassar),
71,95,795,Udara (transit Makassar & Jayapura),
71,96,270,Udara,
72,11,540,Udara (transit Medan),
72,12,375,Udara,
72,13,535,Udara (transit Jakarta),
72,14,535,Udara (transit Jakarta),
72,15,495,Udara (transit Jakarta),
72,16,500,Udara (transit Jakarta),
72,17,495,Udara (transit Jakarta),
72,18,515,Udara (transit Jakarta),
72,19,535,Udara (transit Surabaya),
72,21,540,Udara (transit Makassar),
72,31,350,Udara,
72,32,535,Udara (transit Surabaya),tiba via bandara terdekat
72,33,430,Udara (transit Surabaya),
72,34,475,Udara (transit Surabaya),tiba via YIA
72,35,300,Udara,
72,36,540,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
72,51,245,Udara,
72,52,455,Udara (transit Makassar),
72,53,400,Udara (transit Makassar),
72,61,495,Udara (transit Makassar),
72,62,250,Udara,
72,63,270,Udara,
72,64,225,Udara,
72,65,220,Udara,
72,71,250,Udara,
72,73,265,Udara,
72,74,205,Udara,
72,75,215,Udara,
72,76,230,Udara,
72,81,460,Udara (transit Makassar),
72,82,340,Udara,tiba via Ternate + speedboat
72,91,550,Udara (transit Makassar),
72,92,510,Udara (transit Makassar),
72,93,585,Udara (transit Makassar),
72,94,550,Udara (transit Makassar),
72,95,740,Udara (transit Makassar & Jayapura),
72,96,525,Udara (transit Makassar),
73,11,400,Udara,
73,12,375,Udara,
73,13,335,Udara,
73,14,340,Udara,
73,15,300,Udara,
73,16,315,Udara,
73,17,335,Udara,
73,18,295,Udara,
73,19,290,Udara,
73,21,355,Udara,
73,31,325,Udara,
73,32,425,Udara,tiba via bandara terdekat
73,33,260,Udara,
73,34,340,Udara,tiba via YIA
73,35,280,Udara,
73,36,385,Udara,tiba via Bandara Soekarno-Hatta
73,51,220,Udara,
73,52,235,Udara,
73,53,250,Udara,
73,61,255,Udara,
73,62,260,Udara,
73,63,240,Udara,
73,64,235,Udara,
73,65,235,Udara,
73,71,275,Udara,
73,72,220,Udara,
73,74,240,Udara,
73,75,240,Udara,
73,76,220,Udara,
73,81,260,Udara,
73,82,395,Udara,tiba via Ternate + speedboat
73,91,375,Udara,
73,92,290,Udara,
73,93,380,Udara,
73,94,315,Udara,
73,95,535,Udara (transit Jayapura),
73,96,275,Udara,
74,11,590,Udara (transit Medan),
74,12,390,Udara,
74,13,545,Udara (transit Makassar),
74,14,565,Udara (transit Makassar),
74,15,545,Udara (transit Makassar),
74,16,530,Udara (transit Makassar),
74,17,515,Udara (transit Makassar),
74,18,500,Udara (transit Makassar),
74,19,525,Udara (transit Makassar),
74,21,505,Udara (transit Makassar),
74,31,370,Udara,
74,32,580,Udara (transit Makassar),tiba via bandara terdekat
74,33,420,Udara (transit Makassar),
74,34,525,Udara (transit Makassar),tiba via YIA
74,35,305,Udara,
74,36,580,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
74,51,280,Udara,
74,52,245,Udara,
74,53,235,Udara,
74,61,495,Udara (transit Makassar),
74,62,410,Udara (transit Makassar),
74,63,265,Udara,
74,64,275,Udara,
74,65,430,Udara (transit Makassar),
74,71,215,Udara,
74,72,240,Udara,
74,73,250,Udara,
74,75,235,Udara,
74,76,210,Udara,
74,81,265,Udara,
74,82,335,Udara,tiba via Ternate + speedboat
74,91,595,Udara (transit Makassar),
74,92,530,Udara (transit Makassar),
74,93,555,Udara (transit Makassar),
74,94,500,Udara (transit Makassar),
74,95,745,Udara (transit Makassar & Jayapura),
74,96,510,Udara (transit Makassar),
75,11,610,Udara (transit Medan),
75,12,425,Udara,
75,13,585,Udara (transit Jakarta),
75,14,580,Udara (transit Makassar),
75,15,570,Udara (transit Makassar),
75,16,505,Udara (transit Jakarta),
75,17,520,Udara (transit Jakarta),
75,18,485,Udara (transit Jakarta),
75,19,555,Udara (transit Makassar),
75,21,545,Udara (transit Makassar),
75,31,365,Udara,
75,32,580,Udara (transit Surabaya),tiba via bandara terdekat
75,33,445,Udara (transit Surabaya),
75,34,510,Udara (transit Surabaya),tiba via YIA
75,35,305,Udara,
75,36,610,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
75,51,300,Udara,
75,52,435,Udara (transit Makassar),
75,53,455,Udara (transit Makassar),
75,61,520,Udara (transit Makassar),
75,62,455,Udara (transit Makassar),
75,63,460,Udara (transit Makassar),
75,64,270,Udara,
75,65,225,Udara,
75,71,215,Udara,
75,72,205,Udara,
75,73,245,Udara,
75,74,195,Udara,
75,76,225,Udara,
75,81,245,Udara,
75,82,315,Udara,tiba via Ternate + speedboat
75,91,635,Udara (transit Makassar),
75,92,560,Udara (transit Makassar),
75,93,590,Udara (transit Makassar),
75,94,575,Udara (transit Makassar),
75,95,795,Udara (transit Makassar & Jayapura),
75,96,545,Udara (transit Makassar),
76,11,585,Udara (transit Medan),
76,12,390,Udara,
76,13,520,Udara (transit Jakarta),
76,14,495,Udara (transit Jakarta),
76,15,515,Udara (transit Jakarta),
76,16,470,Udara (transit Jakarta),
76,17,500,Udara (transit Jakarta),
76,18,475,Udara (transit Jakarta),
76,19,520,Udara (transit Surabaya),
76,21,475,Udara (transit Makassar),
76,31,320,Udara,
76,32,550,Udara (transit Surabaya),tiba via bandara terdekat
76,33,405,Udara (transit Surabaya),
76,34,475,Udara (transit Surabaya),tiba via YIA
76,35,280,Udara,
76,36,545,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
76,51,265,Udara,
76,52,215,Udara,
76,53,395,Udara (transit Makassar),
76,61,500,Udara (transit Makassar),
76,62,240,Udara,
76,63,220,Udara,
76,64,230,Udara,
76,65,225,Udara,
76,71,220,Udara,
76,72,205,Udara,
76,73,225,Udara,
76,74,255,Udara,
76,75,220,Udara,
76,81,415,Udara (transit Makassar),
76,82,535,Udara (transit Makassar),tiba via Ternate + speedboat
76,91,585,Udara (transit Makassar),
76,92,510,Udara (transit Makassar),
76,93,550,Udara (transit Makassar),
76,94,525,Udara (transit Makassar),
76,95,760,Udara (transit Makassar & Jayapura),
76,96,470,Udara (transit Makassar),
81,11,675,Udara (transit Medan),
81,12,505,Udara,
81,13,575,Udara (transit Makassar),
81,14,625,Udara (transit Makassar),
81,15,585,Udara (transit Makassar),
81,16,535,Udara (transit Makassar),
81,17,550,Udara (transit Makassar),
81,18,560,Udara (transit Makassar),
81,19,520,Udara (transit Makassar),
81,21,550,Udara (transit Makassar),
81,31,415,Udara,
81,32,595,Udara (transit Makassar),tiba via bandara terdekat
81,33,480,Udara (transit Makassar),
81,34,545,Udara (transit Surabaya),tiba via YIA
81,35,300,Udara,
81,36,605,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
81,51,315,Udara,
81,52,485,Udara (transit Makassar),
81,53,285,Udara,
81,61,500,Udara (transit Makassar),
81,62,480,Udara (transit Makassar),
81,63,440,Udara (transit Makassar),
81,64,515,Udara (transit Makassar),
81,65,500,Udara (transit Makassar),
81,71,205,Udara,
81,72,480,Udara (transit Makassar),
81,73,300,Udara,
81,74,230,Udara,
81,75,280,Udara,
81,76,430,Udara (transit Makassar),
81,82,345,Udara,tiba via Ternate + speedboat
81,91,640,Udara (transit Makassar),
81,92,235,Udara,
81,93,645,Udara (transit Makassar),
81,94,285,Udara,
81,95,805,Udara (transit Makassar & Jayapura),
81,96,205,Udara,
82,11,740,Udara (transit Medan),berangkat via Ternate + speedboat
82,12,510,Udara,berangkat via Ternate + speedboat
82,13,675,Udara (transit Makassar),berangkat via Ternate + speedboat
82,14,715,Udara (transit Makassar),berangkat via Ternate + speedboat
82,15,690,Udara (transit Makassar),berangkat via Ternate + speedboat
82,16,625,Udara (transit Makassar),berangkat via Ternate + speedboat
82,17,645,Udara (transit Jakarta),berangkat via Ternate + speedboat
82,18,660,Udara (transit Jakarta),berangkat via Ternate + speedboat
82,19,635,Udara (transit Makassar),berangkat via Ternate + speedboat
82,21,695,Udara (transit Makassar),berangkat via Ternate + speedboat
82,31,475,Udara,berangkat via Ternate + speedboat
82,32,690,Udara (transit Surabaya),berangkat via Ternate + speedboat; tiba via bandara terdekat
82,33,575,Udara (transit Surabaya),berangkat via Ternate + speedboat
82,34,665,Udara (transit Surabaya),berangkat via Ternate + speedboat; tiba via YIA
82,35,440,Udara,berangkat via Ternate + speedboat
82,36,695,Udara (transit Jakarta),berangkat via Ternate + speedboat; tiba via Bandara Soekarno-Hatta
82,51,410,Udara,berangkat via Ternate + speedboat
82,52,530,Udara (transit Makassar),berangkat via Ternate + speedboat
82,53,600,Udara (transit Makassar),berangkat via Ternate + speedboat
82,61,640,Udara (transit Makassar),berangkat via Ternate + speedboat
82,62,585,Udara (transit Makassar),berangkat via Ternate + speedboat
82,63,530,Udara (transit Makassar),berangkat via Ternate + speedboat
82,64,555,Udara (transit Makassar),berangkat via Ternate + speedboat
82,65,555,Udara (transit Makassar),berangkat via Ternate + speedboat
82,71,290,Udara,berangkat via Ternate + speedboat
82,72,340,Udara,berangkat via Ternate + speedboat
82,73,355,Udara,berangkat via Ternate + speedboat
82,74,330,Udara,berangkat via Ternate + speedboat
82,75,320,Udara,berangkat via Ternate + speedboat
82,76,565,Udara (transit Makassar),berangkat via Ternate + speedboat
82,81,320,Udara,berangkat via Ternate + speedboat
82,91,680,Udara (transit Makassar),berangkat via Ternate + speedboat
82,92,350,Udara,berangkat via Ternate + speedboat
82,93,675,Udara (transit Makassar),berangkat via Ternate + speedboat
82,94,630,Udara (transit Makassar),berangkat via Ternate + speedboat
82,95,915,Udara (transit Makassar & Jayapura),berangkat via Ternate + speedboat
82,96,340,Udara,berangkat via Ternate + speedboat
91,11,750,Udara (transit Medan),
91,12,570,Udara,
91,13,745,Udara (transit Makassar),
91,14,720,Udara (transit Makassar),
91,15,680,Udara (transit Makassar),
91,16,645,Udara (transit Makassar),
91,17,695,Udara (transit Makassar),
91,18,675,Udara (transit Makassar),
91,19,655,Udara (transit Makassar),
91,21,670,Udara (transit Makassar),
91,31,510,Udara,
91,32,735,Udara (transit Makassar),tiba via bandara terdekat
91,33,635,Udara (transit Makassar),
91,34,670,Udara (transit Surabaya),tiba via YIA
91,35,415,Udara,
91,36,740,Udara (transit Makassar),tiba via Bandara Soekarno-Hatta
91,51,415,Udara,
91,52,570,Udara (transit Makassar),
91,53,585,Udara (transit Makassar),
91,61,650,Udara (transit Makassar),
91,62,615,Udara (transit Makassar),
91,63,625,Udara (transit Makassar),
91,64,640,Udara (transit Makassar),
91,65,615,Udara (transit Makassar),
91,71,605,Udara (transit Makassar),
91,72,575,Udara (transit Makassar),
91,73,420,Udara,
91,74,595,Udara (transit Makassar),
91,75,580,Udara (transit Makassar),
91,76,555,Udara (transit Makassar),
91,81,595,Udara (transit Makassar),
91,82,680,Udara (transit Makassar),tiba via Ternate + speedboat
91,92,240,Udara,
91,93,270,Udara,
91,94,225,Udara,
91,95,190,Udara,
91,96,650,Udara (transit Makassar),
92,11,720,Udara (transit Medan),
92,12,555,Udara,
92,13,690,Udara (transit Makassar),
92,14,625,Udara (transit Makassar),
92,15,665,Udara (transit Makassar),
92,16,630,Udara (transit Makassar),
92,17,610,Udara (transit Makassar),
92,18,600,Udara (transit Makassar),
92,19,595,Udara (transit Makassar),
92,21,650,Udara (transit Makassar),
92,31,480,Udara,
92,32,670,Udara (transit Makassar),tiba via bandara terdekat
92,33,580,Udara (transit Makassar),
92,34,650,Udara (transit Makassar),tiba via YIA
92,35,400,Udara,
92,36,680,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
92,51,360,Udara,
92,52,490,Udara (transit Makassar),
92,53,505,Udara (transit Makassar),
92,61,575,Udara (transit Makassar),
92,62,515,Udara (transit Makassar),
92,63,520,Udara (transit Makassar),
92,64,570,Udara (transit Makassar),
92,65,580,Udara (transit Makassar),
92,71,550,Udara (transit Makassar),
92,72,540,Udara (transit Makassar),
92,73,315,Udara,
92,74,500,Udara (transit Makassar),
92,75,525,Udara (transit Makassar),
92,76,505,Udara (transit Makassar),
92,81,270,Udara,
92,82,305,Udara,tiba via Ternate + speedboat
92,91,260,Udara,
92,93,665,Udara (transit Makassar),
92,94,210,Udara,
92,95,435,Udara (transit Jayapura),
92,96,215,Udara,
93,11,805,Udara (transit Medan),
93,12,600,Udara,
93,13,720,Udara (transit Makassar),
93,14,735,Udara (transit Makassar),
93,15,720,Udara (transit Makassar),
93,16,690,Udara (transit Makassar),
93,17,690,Udara (transit Makassar),
93,18,640,Udara (transit Surabaya),
93,19,685,Udara (transit Makassar),
93,21,680,Udara (transit Makassar),
93,31,470,Udara,
93,32,760,Udara (transit Surabaya),tiba via bandara terdekat
93,33,630,Udara (transit Surabaya),
93,34,675,Udara (transit Denpasar),tiba via YIA
93,35,415,Udara,
93,36,735,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
93,51,410,Udara,
93,52,550,Udara (transit Denpasar),
93,53,580,Udara (transit Makassar),
93,61,640,Udara (transit Makassar),
93,62,620,Udara (transit Makassar),
93,63,560,Udara (transit Makassar),
93,64,605,Udara (transit Makassar),
93,65,615,Udara (transit Makassar),
93,71,590,Udara (transit Makassar),
93,72,555,Udara (transit Makassar),
93,73,380,Udara,
93,74,550,Udara (transit Makassar),
93,75,630,Udara (transit Makassar),
93,76,550,Udara (transit Makassar),
93,81,600,Udara (transit Makassar),
93,82,670,Udara (transit Makassar),tiba via Ternate + speedboat
93,91,225,Udara,
93,92,695,Udara (transit Makassar),
93,94,255,Udara,
93,95,435,Udara (transit Jayapura),
93,96,655,Udara (transit Makassar),
94,11,720,Udara (transit Medan),
94,12,510,Udara,
94,13,670,Udara (transit Makassar),
94,14,670,Udara (transit Makassar),
94,15,660,Udara (transit Makassar),
94,16,605,Udara (transit Makassar),
94,17,655,Udara (transit Makassar),
94,18,655,Udara (transit Makassar),
94,19,580,Udara (transit Makassar),
94,21,615,Udara (transit Makassar),
94,31,480,Udara,
94,32,675,Udara (transit Makassar),tiba via bandara terdekat
94,33,605,Udara (transit Makassar),
94,34,605,Udara (transit Surabaya),tiba via YIA
94,35,410,Udara,
94,36,710,Udara (transit Makassar),tiba via Bandara Soekarno-Hatta
94,51,360,Udara,
94,52,535,Udara (transit Makassar),
94,53,560,Udara (transit Makassar),
94,61,585,Udara (transit Makassar),
94,62,515,Udara (transit Makassar),
94,63,560,Udara (transit Makassar),
94,64,540,Udara (transit Makassar),
94,65,550,Udara (transit Makassar),
94,71,565,Udara (transit Makassar),
94,72,550,Udara (transit Makassar),
94,73,355,Udara,
94,74,485,Udara (transit Makassar),
94,75,535,Udara (transit Makassar),
94,76,505,Udara (transit Makassar),
94,81,260,Udara,
94,82,645,Udara (transit Makassar),tiba via Ternate + speedboat
94,91,215,Udara,
94,92,230,Udara,
94,93,265,Udara,
94,95,445,Udara (transit Jayapura),
94,96,210,Udara,
95,11,915,Udara (transit Jayapura & Medan),
95,12,780,Udara (transit Jayapura),
95,13,915,Udara (transit Jayapura & Makassar),
95,14,870,Udara (transit Jayapura & Makassar),
95,15,830,Udara (transit Jayapura & Makassar),
95,16,880,Udara (transit Jayapura & Makassar),
95,17,885,Udara (transit Jayapura & Makassar),
95,18,870,Udara (transit Jayapura & Makassar),
95,19,850,Udara (transit Jayapura & Makassar),
95,21,895,Udara (transit Jayapura & Makassar),
95,31,710,Udara (transit Jayapura),
95,32,875,Udara (transit Jayapura & Makassar),tiba via bandara terdekat
95,33,765,Udara (transit Jayapura & Makassar),
95,34,815,Udara (transit Jayapura & Surabaya),tiba via YIA
95,35,630,Udara (transit Jayapura),
95,36,935,Udara (transit Jayapura & Makassar),tiba via Bandara Soekarno-Hatta
95,51,625,Udara (transit Jayapura),
95,52,750,Udara (transit Jayapura & Makassar),
95,53,765,Udara (transit Jayapura & Makassar),
95,61,835,Udara (transit Jayapura & Makassar),
95,62,785,Udara (transit Jayapura & Makassar),
95,63,785,Udara (transit Jayapura & Makassar),
95,64,760,Udara (transit Jayapura & Makassar),
95,65,795,Udara (transit Jayapura & Makassar),
95,71,755,Udara (transit Jayapura & Makassar),
95,72,725,Udara (transit Jayapura & Makassar),
95,73,590,Udara (transit Jayapura),
95,74,765,Udara (transit Jayapura & Makassar),
95,75,765,Udara (transit Jayapura & Makassar),
95,76,760,Udara (transit Jayapura & Makassar),
95,81,780,Udara (transit Jayapura & Makassar),
95,82,900,Udara (transit Jayapura & Makassar),tiba via Ternate + speedboat
95,91,220,Udara,
95,92,450,Udara (transit Jayapura),
95,93,385,Udara (transit Jayapura),
95,94,390,Udara (transit Jayapura),
95,96,820,Udara (transit Jayapura & Makassar),
96,11,645,Udara (transit Medan),
96,12,500,Udara,
96,13,670,Udara (transit Makassar),
96,14,610,Udara (transit Makassar),
96,15,615,Udara (transit Makassar),
96,16,575,Udara (transit Makassar),
96,17,640,Udara (transit Makassar),
96,18,595,Udara (transit Makassar),
96,19,575,Udara (transit Makassar),
96,21,580,Udara (transit Makassar),
96,31,435,Udara,
96,32,690,Udara (transit Makassar),tiba via bandara terdekat
96,33,520,Udara (transit Makassar),
96,34,595,Udara (transit Makassar),tiba via YIA
96,35,400,Udara,
96,36,675,Udara (transit Jakarta),tiba via Bandara Soekarno-Hatta
96,51,350,Udara,
96,52,500,Udara (transit Makassar),
96,53,515,Udara (transit Makassar),
96,61,565,Udara (transit Makassar),
96,62,535,Udara (transit Makassar),
96,63,520,Udara (transit Makassar),
96,64,520,Udara (transit Makassar),
96,65,525,Udara (transit Makassar),
96,71,280,Udara,
96,72,465,Udara (transit Makassar),
96,73,275,Udara,
96,74,495,Udara (transit Makassar),
96,75,485,Udara (transit Makassar),
96,76,470,Udara (transit Makassar),
96,81,245,Udara,
96,82,295,Udara,tiba via Ternate + speedboat
96,91,620,Udara (transit Makassar),
96,92,190,Udara,
96,93,685,Udara (transit Makassar),
96,94,270,Udara,
96,95,790,Udara (transit Makassar & Jayapura),
`
};
