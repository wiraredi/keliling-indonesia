/*
 * 10 · UTAMA: beranda & perpindahan layar
 * ---------------------------------------
 * Aplikasi hanya punya tiga layar:
 *   'beranda' → isi nama, pilih kota awal, mulai / lanjutkan / terima tantangan
 *   'main'    → layar penyusun rute (08-route-builder.js)
 *   'hasil'   → layar hasil & kartu berbagi (09-results.js)
 * Fungsi pindah(layar) menghentikan layar lama lalu menggambar layar baru.
 */
(function () {
  'use strict';
  const C = window.KICities, A = window.KIAlat, P = window.KIPermainan;
  const { $, esc, fmt, namaKota, simpan } = A;
  const $app = document.getElementById('app');

  let layarAktif = null;                         // objek layar yang perlu dihentikan (jam, dsb.)
  let tantangan = P.tantanganDariAlamat();        // terisi bila halaman dibuka dari tautan tantangan

  function pindah(layar) {
    if (layarAktif && layarAktif.berhenti) layarAktif.berhenti();
    layarAktif = null;
    A.tutupToast();
    window.scrollTo(0, 0);
    const game = P.ambilGame();
    if (layar === 'main' && game) {
      layarAktif = new window.KIPenyusunRute({
        matriks: P.matriks,
        game,
        onSelesai: (rute, ev, versi) => { P.catatSelesai(rute, ev, versi); pindah('hasil'); },
        onBeranda: () => pindah('beranda')
      });
    } else if (layar === 'hasil' && game && game.best) {
      window.KIHasil.tampilkan({
        onPerbaiki: () => pindah('main'),
        onMainLagi: () => { game.challenge = null; P.simpanGame(); pindah('beranda'); }
      });
    } else {
      tampilkanBeranda();
    }
  }

  function tampilkanBeranda() {
    const game = P.ambilGame(), t = tantangan;
    const kotaTerpilih = t ? t.start : (game ? game.start : C.DEFAULT_START);
    $app.innerHTML = `
      <section class="hero home">
        <div class="heromap">${A.petaBeranda()}</div>
        <span class="tag">Latihan mandiri · Traveling Salesman Problem</span>
        <h1>Keliling Indonesia</h1>
        <p>Susun perjalanan pulang-pergi tercepat melalui ibu kota ke-38 provinsi, bandingkan dengan rute optimal, lalu bagikan hasilnya.</p>
      </section>

      ${t ? `<section class="card challenge">
        <div class="pill sun">Tantangan</div>
        <h2 style="margin:8px 0 4px">${esc(t.name)} menantang Anda</h2>
        <p style="margin:0">Total <b class="mono">${fmt(t.total)}</b> mulai dan kembali ke <b>${esc(namaKota(t.start))}</b>. Bisakah Anda lebih cepat?</p>
      </section>` : ''}

      ${game && !t ? `<section class="card accent">
        <h3 style="margin-top:0">Lanjutkan permainan</h3>
        <p class="muted" style="margin:0 0 10px">Mulai dari ${esc(namaKota(game.start))}${game.best ? ' · hasil terbaik ' + fmt(game.best.total) : ''}.</p>
        <div class="row"><button class="btn primary grow" id="cont" type="button">Lanjutkan rute</button>${game.best ? '<button class="btn grow" id="seeRes" type="button">Lihat hasil</button>' : ''}</div>
      </section>` : ''}

      <section class="card">
        <h2>${t ? 'Terima tantangan' : game ? 'Atau mulai rute baru' : 'Mulai bermain'}</h2>
        <form id="startForm" class="stack" autocomplete="off">
          <label class="field">Nama (tampil di kartu hasil, boleh dikosongkan)
            <input id="pname" type="text" maxlength="24" placeholder="mis. Rani" value="${esc(simpan.ambil('ki:solo:name', ''))}"></label>
          <label class="field">Kota awal${t ? ' (ditetapkan oleh tantangan)' : ''}
            <select id="pstart" ${t ? 'disabled' : ''}>${A.opsiKota(kotaTerpilih)}</select></label>
          ${game ? '<p class="muted" style="margin:0;font-size:.85rem">Rute baru akan menggantikan permainan yang sedang berjalan di HP ini.</p>' : ''}
          <button class="btn sun block" type="submit">${t ? 'Mulai tantangan' : 'Mulai bermain'}</button>
        </form>
      </section>

      <section class="card flat"><h3>Aturan</h3>${A.ATURAN}</section>
      <p class="muted" style="font-size:.82rem;text-align:center">Mode mandiri berjalan sepenuhnya di HP Anda, tanpa server dan tanpa akun.</p>
      ${A.kotakData(P.matriks)}`;

    $('#startForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = $('#pname').value.trim().slice(0, 24);
      simpan.taruh('ki:solo:name', nama);
      P.mulaiGame(t ? t.start : $('#pstart').value, nama, t);
      tantangan = null;
      if (location.hash.startsWith('#t=')) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* abaikan */ } }
      pindah('main');
    });
    const c = $('#cont'); if (c) c.addEventListener('click', () => pindah('main'));
    const r = $('#seeRes'); if (r) r.addEventListener('click', () => pindah('hasil'));
    P.pastikanOptimum(); // mulai menghitung rute optimal di latar belakang
  }

  pindah('beranda');
})();
