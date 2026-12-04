/*
 * 06 · ALAT BANTU BERSAMA
 * -----------------------
 * Fungsi kecil yang dipakai di semua layar: memilih elemen, menulis teks dengan aman,
 * format jam-menit, penyimpanan di HP (localStorage), notifikasi singkat (toast),
 * serta beberapa potongan tampilan yang dipakai lebih dari satu layar.
 *
 * Semua diekspor lewat window.KIAlat.
 */
(function () {
  'use strict';
  const C = window.KICities, G = window.KIGame, MAP = window.KIMap;
  const CITIES = C.CITIES, BY_ID = C.BY_ID;

  /* ---------- DOM ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);           // satu elemen
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel)); // banyak elemen

  /* Teks dari luar (nama pemain, dll.) tidak boleh dianggap HTML → di-escape dulu. */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* ---------- nama & format ---------- */
  const namaKota = (id) => (BY_ID[id] ? BY_ID[id].city : id);
  const namaProvinsi = (id) => (BY_ID[id] ? BY_ID[id].province : '');
  const fmt = G.formatHM;                       // 125 → "2 j 05 m"
  /* Lama bermain, mis. "3 mnt 20 dtk" */
  const durasi = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); const m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + ' j ' + (m % 60) + ' mnt' : m + ' mnt ' + (s % 60) + ' dtk'; };
  /* Jam berjalan di bilah atas, mis. "04:37" */
  const mmss = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const persen = (p) => p.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';

  /* ---------- penyimpanan di HP ----------
   * localStorage bisa penuh atau diblokir (mode privat), jadi semua dibungkus try/catch. */
  const simpan = {
    ambil(k, bawaan) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : bawaan; } catch (e) { return bawaan; } },
    taruh(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } },
    hapus(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };

  /* ---------- notifikasi singkat ---------- */
  let toastTimer = null;
  function toast(pesan) {
    const t = $('#toast'); t.textContent = pesan; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function tutupToast() { const t = $('#toast'); if (t) t.hidden = true; }

  /* ---------- potongan tampilan bersama ---------- */
  const ATURAN = `
    <ul>
      <li>Mulai dari <b>kota awal</b> pilihan Anda.</li>
      <li>Kunjungi setiap ibu kota provinsi lainnya <b>tepat satu kali</b>, lalu <b>kembali</b> ke kota awal.</li>
      <li>Menginap wajib <b>1 jam</b> di setiap kota, termasuk kota awal sebelum berangkat. Kembali ke kota awal tidak menambah menginap.</li>
      <li><b>Total waktu perjalanan</b> = jumlah waktu tempuh semua leg (termasuk leg kembali) + 60 menit × 38 ibu kota.</li>
      <li>Ubah urutan sebanyak yang Anda mau; setiap perubahan langsung menunjukkan apakah total waktu membaik.</li>
    </ul>`;

  /* Pilihan kota untuk <select>, urut abjad. */
  function opsiKota(terpilih) {
    return CITIES.slice().sort((a, b) => a.city.localeCompare(b.city, 'id'))
      .map((c) => `<option value="${c.id}" ${c.id === terpilih ? 'selected' : ''}>${esc(c.city)} — ${esc(c.province)}</option>`).join('');
  }

  /* Peta dekoratif di beranda: rute tetangga terdekat secara geografis (bukan jawaban permainan). */
  function petaBeranda() {
    const jarak = (a, b) => Math.hypot(a.lon - b.lon, a.lat - b.lat);
    const sisa = CITIES.filter((c) => c.id !== C.DEFAULT_START);
    const urutan = [C.DEFAULT_START];
    let kini = BY_ID[C.DEFAULT_START];
    while (sisa.length) {
      let k = 0;
      sisa.forEach((c, i) => { if (jarak(kini, c) < jarak(kini, sisa[k])) k = i; });
      kini = sisa.splice(k, 1)[0]; urutan.push(kini.id);
    }
    urutan.push(C.DEFAULT_START);
    const menitPalsu = urutan.slice(0, -1).map((id, i) => jarak(BY_ID[id], BY_ID[urutan[i + 1]]) * 70); // hanya untuk warna
    return MAP.render({ cities: CITIES, byId: BY_ID, startId: C.DEFAULT_START, visited: new Set(CITIES.map((c) => c.id)), routes: [{ seq: urutan, heat: true, legMinutes: menitPalsu, closed: true, width: 2 }] });
  }

  /* Kotak "Tentang data": label matriks + daftar sumber resmi ibu kota. */
  function kotakData(matriks) {
    const st = G.matrixStats(matriks), cd = C.DATASET;
    return `
      <details class="card flat" id="dsBlock">
        <summary>Tentang data: ${esc(matriks.label)}</summary>
        <p><span class="pill sun">${esc(matriks.label)}</span> <small class="mono">${esc(matriks.version || '')}</small></p>
        <p>${esc(matriks.info || '')}</p>
        <p class="muted">${st.present} dari ${st.total} pasangan kota memiliki waktu tempuh.</p>
        <h3>Daftar ibu kota provinsi</h3>
        <p class="muted">${esc(cd.label)} — diverifikasi ${esc(cd.verifiedOn)} terhadap sumber resmi berikut:</p>
        <ul class="src">${cd.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul>
      </details>`;
  }

  /* Tabel leg demi leg.
   * ev          : hasil KIGame.evaluateRoute(...)
   * pembanding  : (opsional) Set "A>B" leg rute lain → leg yang sama diberi tanda ✓
   * namaLain    : teks untuk tanda ✓, mis. "rute optimal" */
  function tabelLeg(ev, pembanding, namaLain) {
    if (!ev.legs.length) return '<p class="muted">Belum ada leg. Tambahkan kota pertama.</p>';
    const baris = ev.legs.map((L, i) => {
      const sama = pembanding && pembanding.has(L.from + '>' + L.to);
      const ket = L.missing ? 'Tidak ada koneksi dalam data' : esc(L.mode || '') + (L.note ? ' · ' + esc(L.note) : '') + (sama ? ' · <span class="ok">✓ juga di ' + esc(namaLain) + '</span>' : '');
      return `<tr class="${L.missing ? 'miss' : ''}${sama ? ' same' : ''}"><td>${i + 1}</td><td><b>${esc(namaKota(L.from))}</b> → <b>${esc(namaKota(L.to))}</b><br><small>${ket}</small></td><td class="t">${L.missing ? '–' : fmt(L.minutes)}</td></tr>`;
    }).join('');
    return `<table class="legs"><thead><tr><th>#</th><th>Berangkat → Tiba · moda</th><th style="text-align:right">Tempuh</th></tr></thead><tbody>${baris}</tbody>
      <tfoot>
        <tr><td></td><td>Total waktu tempuh${ev.complete ? '' : ' (parsial)'}</td><td class="t">${fmt(ev.travelMinutes)}</td></tr>
        <tr><td></td><td>Menginap wajib (${ev.stayMinutes / 60} kota × 1 jam)</td><td class="t">${fmt(ev.stayMinutes)}</td></tr>
        <tr><td></td><td>${ev.complete ? 'Total waktu perjalanan' : 'Total sementara'}</td><td class="t">${fmt(ev.totalMinutes)}</td></tr>
      </tfoot></table>`;
  }
  /* Kumpulan leg sebuah rute sebagai Set "A>B" (untuk membandingkan dua rute). */
  function himpunanLeg(kotaAwal, rute) {
    const s = [kotaAwal, ...rute, kotaAwal];
    return new Set(s.slice(0, -1).map((a, i) => a + '>' + s[i + 1]));
  }

  window.KIAlat = { $, $$, esc, namaKota, namaProvinsi, fmt, durasi, mmss, persen, simpan, toast, tutupToast, ATURAN, opsiKota, petaBeranda, kotakData, tabelLeg, himpunanLeg };
})();
