/*
 * 07 · PERMAINAN: data, simpanan, rute optimal, predikat, tautan tantangan
 * -------------------------------------------------------------------------
 * Tidak menggambar apa pun di layar. File ini menyiapkan "otak" permainan
 * yang dipakai layar beranda, penyusun rute, dan hasil.
 *
 * Diekspor lewat window.KIPermainan.
 */
(function () {
  'use strict';
  const G = window.KIGame, C = window.KICities, A = window.KIAlat;

  /* ---------- 1. Matriks waktu tempuh ----------
   * Teks CSV dari 02-matrix-data.js diubah menjadi objek matriks:
   *   matriks.ids     → daftar id kota
   *   matriks.minutes → { "31>32": 170, ... } (menit per leg berarah)
   *   matriks.modes   → { "31>32": "Darat", ... } */
  const D = window.KI_MATRIKS;
  const hasilBaca = G.matrixFromCsv(D.csv.trim() + '\n', C.CITIES, { label: D.label, info: D.info });
  if (!hasilBaca.ok) console.error('Matriks tidak valid:', hasilBaca.errors);
  const matriks = hasilBaca.matrix;
  matriks.version = D.versi;

  /* ---------- 2. Simpanan permainan di HP ----------
   * Satu objek "game" disimpan di localStorage:
   *   { id, start, name, startedAt, best, last, finishes, improved, challenge }
   *   best/last = { route, total, travel, stay, versions, elapsed, at } */
  const KUNCI = 'ki:solo:game';
  let game = A.simpan.ambil(KUNCI, null);
  const ambilGame = () => game;
  function simpanGame() { A.simpan.taruh(KUNCI, game); }
  function mulaiGame(kotaAwal, nama, tantangan) {
    game = { id: Math.random().toString(36).slice(2, 10), start: kotaAwal, name: nama, startedAt: Date.now(), best: null, last: null, finishes: 0, challenge: tantangan || null };
    simpanGame();
    return game;
  }
  /* Dipanggil saat pemain menekan "Selesai". Menyimpan hasil terbaik. */
  function catatSelesai(rute, ev, jumlahVersi) {
    const hasil = { route: rute, total: ev.totalMinutes, travel: ev.travelMinutes, stay: ev.stayMinutes, versions: jumlahVersi, elapsed: Date.now() - game.startedAt, at: Date.now() };
    game.finishes = (game.finishes || 0) + 1;
    game.last = hasil;
    game.improved = !game.best || hasil.total < game.best.total;
    if (game.improved) game.best = hasil;
    simpanGame();
  }

  /* ---------- 3. Rute optimal (solver eksak) ----------
   * Dihitung sekali di latar belakang (Web Worker) lalu disimpan di HP.
   * Total tur tidak bergantung kota awal (tur = siklus), jadi satu hasil berlaku untuk semua
   * kota awal; rutenya cukup "diputar" agar diawali kota awal pemain. */
  const KUNCI_OPT = 'ki:solo:opt:' + matriks.version;
  let optimum = A.simpan.ambil(KUNCI_OPT, null);   // { cycle, travel, nodes, ms }
  let tugasOptimum = null;

  function pastikanOptimum() {
    if (optimum) return Promise.resolve(optimum);
    if (tugasOptimum) return tugasOptimum;
    const awal = matriks.ids[0];
    const opsi = { startId: awal, timeLimitMs: 60000 };
    tugasOptimum = new Promise((selesai) => {
      const terima = (r) => {
        if (r && r.status === 'optimal' && r.route) {
          optimum = { cycle: [awal, ...r.route], travel: r.travelMinutes, nodes: r.nodes, ms: r.ms };
          A.simpan.taruh(KUNCI_OPT, optimum);
        }
        selesai(optimum);
      };
      // Cadangan: hitung di thread utama (layar bisa tertahan ±3 detik sekali saja).
      const diThreadUtama = () => setTimeout(() => { try { terima(window.KISolver.solveATSP(matriks.ids, matriks.minutes, opsi)); } catch (e) { terima(null); } }, 30);
      try {
        const w = new Worker('js/04-solver.js'); // gagal bila halaman dibuka langsung dari file:// di Chrome
        w.onmessage = (e) => { terima(e.data); w.terminate(); };
        w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); w.terminate(); diThreadUtama(); };
        w.postMessage({ ids: matriks.ids, minutes: matriks.minutes, opts: opsi });
      } catch (e) { diThreadUtama(); }
    });
    return tugasOptimum;
  }

  /* Rute optimal untuk kota awal tertentu: { route, travel, total } atau null bila belum siap. */
  function optimalUntuk(kotaAwal) {
    if (!optimum) return null;
    const c = optimum.cycle, k = c.indexOf(kotaAwal);
    const rute = c.slice(k + 1).concat(c.slice(0, k));
    const sc = G.scoreRoute(matriks, kotaAwal, rute); // dinilai ulang dengan aturan resmi
    return sc.valid ? { route: rute, travel: sc.travelMinutes, total: sc.totalMinutes, nodes: optimum.nodes, ms: optimum.ms } : null;
  }

  /* ---------- 4. Predikat bintang ----------
   * persen = (total pemain − total optimal) ÷ waktu tempuh optimal × 100
   * Penyebutnya waktu tempuh (bukan total) karena 38 jam menginap sama untuk semua rute.
   * Ubah ambang di tabel AMBANG untuk membuat penilaian lebih longgar/ketat. */
  const AMBANG = [
    { maks: 1, bintang: 5, label: 'Nyaris sempurna' },
    { maks: 3, bintang: 4, label: 'Luar biasa' },
    { maks: 7, bintang: 3, label: 'Hebat' },
    { maks: 15, bintang: 2, label: 'Bagus' },
    { maks: Infinity, bintang: 1, label: 'Awal yang baik' }
  ];
  function predikat(total, opt) {
    if (!opt) return null;
    const selisih = total - opt.total;
    const pct = 100 * selisih / opt.travel;
    const a = selisih === 0 ? { bintang: 5, label: 'Rute optimal!' } : AMBANG.find((x) => pct <= x.maks);
    return { stars: a.bintang, label: a.label, gap: selisih, pct };
  }

  /* ---------- 5. Tautan tantangan ----------
   * Rute dikemas ke dalam alamat: https://…/#t=<kode>
   * <kode> = base64 dari {v, s: kota awal, n: nama, r: rute (1 huruf per kota)}.
   * Saat dibuka, totalnya DIHITUNG ULANG dari rute → angka tidak bisa dipalsukan. */
  const HURUF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const ALAMAT_DASAR = /^https?:$/.test(location.protocol) ? location.href.split('#')[0] : ''; // kosong saat dibuka dari file

  function kodeTantangan(kotaAwal, rute, nama) {
    const r = rute.map((id) => HURUF[matriks.ids.indexOf(id)]).join('');
    const json = JSON.stringify({ v: 1, s: kotaAwal, n: (nama || '').slice(0, 24), r });
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function bacaTantangan(kode) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(kode.replace(/-/g, '+').replace(/_/g, '/')))));
      if (!C.BY_ID[o.s] || typeof o.r !== 'string') return null;
      const rute = o.r.split('').map((ch) => matriks.ids[HURUF.indexOf(ch)]);
      const sc = G.scoreRoute(matriks, o.s, rute);
      if (!sc.valid) return null;
      return { start: o.s, name: String(o.n || '').slice(0, 24) || 'Teman', route: rute, total: sc.totalMinutes };
    } catch (e) { return null; }
  }
  function tautanTantangan(kotaAwal, rute, nama) { return ALAMAT_DASAR ? ALAMAT_DASAR + '#t=' + kodeTantangan(kotaAwal, rute, nama) : ''; }
  /* Tantangan yang ikut terbuka bersama halaman (jika alamat berisi #t=…) */
  function tantanganDariAlamat() { const m = location.hash.match(/^#t=([A-Za-z0-9_-]+)/); return m ? bacaTantangan(m[1]) : null; }

  window.KIPermainan = { matriks, ambilGame, simpanGame, mulaiGame, catatSelesai, pastikanOptimum, optimalUntuk, predikat, tautanTantangan, tantanganDariAlamat, ALAMAT_DASAR };
})();
