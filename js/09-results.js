/*
 * 09 · LAYAR HASIL & KARTU BERBAGI
 * --------------------------------
 * Menampilkan hasil terbaik pemain:
 *   - kartu gambar 1080×1350 (digambar di <canvas>) + tombol Bagikan / Unduh / Salin
 *   - ringkasan total, predikat bintang, selisih dari rute optimal
 *   - peta (bisa zoom) dengan pilihan menampilkan rute optimal
 *   - tabel leg demi leg: tab "Rute Anda" dan "Rute optimal"; leg yang sama ditandai ✓
 *
 * Pemakaian:  KIHasil.tampilkan({ onPerbaiki(), onMainLagi() })
 */
(function () {
  'use strict';
  const G = window.KIGame, C = window.KICities, MAP = window.KIMap, A = window.KIAlat, P = window.KIPermainan;
  const { $, $$, esc, fmt, namaKota, toast } = A;
  const CITIES = C.CITIES, BY_ID = C.BY_ID;
  const $app = document.getElementById('app');

  /* ================= KARTU BERBAGI (canvas) ================= */
  /* Ubah string SVG peta menjadi gambar agar bisa digambar di canvas. */
  function svgKeGambar(svg, w, h) {
    return new Promise((ok, gagal) => {
      const img = new Image();
      img.onload = () => ok(img); img.onerror = gagal;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="' + w + '" height="' + h + '" '));
    });
  }
  /* Persegi panjang bersudut bulat. */
  function kotakBulat(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  async function gambarKartu(game, hasil, opt) {
    const W = 1080, H = 1350, F = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    const kanvas = document.createElement('canvas'); kanvas.width = W; kanvas.height = H;
    const x = kanvas.getContext('2d');
    // latar
    const bg = x.createLinearGradient(0, 0, W * 0.4, H); bg.addColorStop(0, '#0b3a47'); bg.addColorStop(0.6, '#0f4c5c'); bg.addColorStop(1, '#16697a');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    MAP.REGIONS.forEach((r, i) => { x.fillStyle = r.color; x.fillRect(i * W / MAP.REGIONS.length, 0, W / MAP.REGIONS.length + 1, 14); }); // pita warna wilayah
    // judul
    x.fillStyle = '#fff'; x.font = '800 68px ' + F; x.fillText('Keliling Indonesia', 64, 124);
    x.fillStyle = '#cfe6ea'; x.font = '500 32px ' + F; x.fillText('38 ibu kota provinsi · mulai & kembali ke ' + namaKota(game.start), 64, 174);
    if (game.name) { x.fillStyle = '#f2c14e'; x.font = '700 32px ' + F; x.fillText('Rute oleh ' + game.name, 64, 222); }
    // peta
    const petaY = 256, petaH = Math.round(952 * 260 / 640);
    x.save(); kotakBulat(x, 64, petaY, 952, petaH, 28); x.clip();
    const ev = G.evaluateRoute(P.matriks, game.start, hasil.route);
    const svg = MAP.render({ cities: CITIES, byId: BY_ID, startId: game.start, visited: new Set(hasil.route), routes: [{ seq: [game.start, ...hasil.route, game.start], heat: true, legMinutes: ev.legs.map((L) => L.minutes), closed: true, width: 2.6 }] });
    try { x.drawImage(await svgKeGambar(svg, 952, petaH), 64, petaY, 952, petaH); } catch (e) { x.fillStyle = '#d7eef3'; x.fillRect(64, petaY, 952, petaH); }
    x.restore();
    // legenda warna leg
    let lx = 64; const ly = petaY + petaH + 44; x.font = '600 24px ' + F;
    MAP.HEAT.forEach((h) => { x.fillStyle = h.color; kotakBulat(x, lx, ly - 14, 34, 12, 6); x.fill(); x.fillStyle = '#cfe6ea'; x.fillText(h.label, lx + 44, ly); lx += 44 + x.measureText(h.label).width + 34; });
    // total
    const ty = ly + 160;
    x.fillStyle = '#cfe6ea'; x.font = '600 30px ' + F; x.fillText('Total waktu perjalanan', 64, ty - 74);
    x.fillStyle = '#fff'; x.font = '800 116px ' + F; x.fillText(fmt(hasil.total), 60, ty + 30);
    x.fillStyle = '#cfe6ea'; x.font = '500 30px ' + F; x.fillText(fmt(hasil.travel) + ' tempuh + ' + fmt(hasil.stay) + ' menginap', 64, ty + 84);
    // predikat
    const pr = P.predikat(hasil.total, opt), by = ty + 130;
    if (pr) {
      const teks = '★'.repeat(pr.stars) + '☆'.repeat(5 - pr.stars) + '  ' + pr.label;
      x.font = '800 38px ' + F; const lebar = x.measureText(teks).width + 56;
      x.fillStyle = pr.gap === 0 ? '#f2c14e' : '#ffffff'; kotakBulat(x, 64, by, lebar, 70, 35); x.fill();
      x.fillStyle = '#3d2a00'; x.fillText(teks, 92, by + 49);
      x.fillStyle = '#e6f1f3'; x.font = '500 30px ' + F;
      x.fillText(pr.gap === 0 ? 'Sama dengan optimum yang dibuktikan solver eksak' : '+' + fmt(pr.gap) + ' (' + A.persen(pr.pct) + ') dari rute optimal', 64, by + 122);
    }
    x.fillStyle = '#9cc9d2'; x.font = '500 28px ' + F;
    x.fillText(hasil.versions + ' versi rute · ' + A.durasi(hasil.elapsed), 64, by + (pr ? 170 : 50));
    // kaki
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, H - 120, W, 120);
    x.fillStyle = '#fff'; x.font = '800 34px ' + F; x.fillText('Bisakah kamu lebih cepat?', 64, H - 66);
    x.fillStyle = '#cfe6ea'; x.font = '500 26px ' + F;
    const alamat = P.ALAMAT_DASAR ? P.ALAMAT_DASAR.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'Permainan TSP · Riset Operasi';
    x.fillText(alamat + '  ·  #KelilingIndonesia', 64, H - 28);
    const blob = await new Promise((r) => kanvas.toBlob(r, 'image/png'));
    return { blob, url: URL.createObjectURL(blob) };
  }

  /* ================= LAYAR HASIL ================= */
  let blobKartu = null;
  function tampilkan(aksi) {
    const game = P.ambilGame(), hasil = game.best, terakhir = game.last;
    const opt = P.optimalUntuk(game.start);
    const pr = P.predikat(hasil.total, opt);
    const tautan = P.tautanTantangan(game.start, hasil.route, game.name);
    const teksBagikan = 'Saya menyelesaikan rute keliling 38 ibu kota provinsi Indonesia dalam ' + fmt(hasil.total) + (pr ? ' (' + pr.label + ')' : '') + '. Bisakah kamu lebih cepat? #KelilingIndonesia #RisetOperasi';

    $app.innerHTML = `
      <section class="hero" style="padding-bottom:4px"><span class="tag">Hasil · mulai dari ${esc(namaKota(game.start))}</span><h1>${pr ? esc(pr.label) : 'Rute selesai'}</h1>
        ${terakhir && !game.improved ? `<p class="warn" style="margin:0">Percobaan terakhir ${fmt(terakhir.total)} belum lebih cepat; yang ditampilkan adalah hasil terbaik Anda.</p>` : ''}</section>

      <section class="card sharecard">
        <div class="cardwrap"><img id="cardImg" alt="Kartu hasil rute untuk dibagikan" hidden><div id="cardWait" class="muted">Menyiapkan kartu…</div></div>
        <div class="stack" style="margin-top:12px">
          <button class="btn primary block" id="shareBtn" type="button" hidden>Bagikan ke media sosial</button>
          <button class="btn sun block" id="dlBtn" type="button">Unduh gambar (PNG)</button>
          ${tautan ? '<button class="btn block" id="copyBtn" type="button">Salin tautan tantangan</button>' : '<p class="muted" style="font-size:.82rem;margin:0">Tautan tantangan aktif setelah aplikasi di-hosting (mis. GitHub Pages).</p>'}
          <button class="btn block" id="copyText" type="button">Salin teks untuk caption</button>
        </div>
      </section>

      ${htmlTantangan(game, hasil)}

      <section class="card">
        <h2>Ringkasan</h2>
        <div class="kpis kp3">
          <div class="kpi"><small>Total</small><b>${fmt(hasil.total)}</b></div>
          <div class="kpi"><small>Tempuh</small><b>${fmt(hasil.travel)}</b></div>
          <div class="kpi"><small>Menginap</small><b>${fmt(hasil.stay)}</b></div>
        </div>
        <div id="optBox">${htmlOptimum(opt, pr)}</div>
        <p class="muted" style="font-size:.85rem;margin-bottom:0">${hasil.versions} versi rute lengkap · waktu bermain ${A.durasi(hasil.elapsed)}. Waktu menginap sama untuk semua rute valid, jadi skor ditentukan sepenuhnya oleh urutan kunjungan.</p>
      </section>

      <section class="card">
        <h2>Rute Anda di peta</h2>
        <div class="mapsvg" id="resMap"></div>
        <div class="legend"><span><i style="background:#16697a"></i>rute Anda</span><span id="lgOpt" hidden><i style="background:#f28c28"></i>rute optimal</span></div>
        ${opt ? '<button class="btn block" id="revealOpt" type="button" style="margin-top:10px">Tampilkan rute optimal</button>' : ''}
        <details class="card flat legdet" style="margin:12px 0 0"><summary>Leg demi leg</summary>
          <div class="tabs2" role="tablist" aria-label="Pilih rute">
            <button type="button" role="tab" data-lt="me" aria-selected="true">Rute Anda<br><small>${fmt(hasil.total)}</small></button>
            <button type="button" role="tab" data-lt="opt" aria-selected="false" ${opt ? '' : 'disabled'}>Rute optimal<br><small>${opt ? fmt(opt.total) : 'menghitung…'}</small></button>
          </div>
          <div id="legBox"></div>
        </details>
      </section>

      <div class="row" style="margin:14px 0">
        <button class="btn primary grow" id="improve" type="button">Perbaiki rute</button>
        <button class="btn grow" id="again" type="button">Main lagi</button>
      </div>

      <section class="card tsp"><h2>Apa hubungannya dengan TSP?</h2>
        <p>Anda baru saja menyelesaikan <b>Traveling Salesman Problem</b>: memilih urutan kunjungan, mengunjungi setiap kota tepat sekali, kembali ke kota asal, dan meminimalkan total durasi. Karena waktu A→B bisa berbeda dari B→A, ini adalah TSP asimetris. Dengan ${P.matriks.ids.length - 1}! ≈ 1,4 × 10<sup>43</sup> urutan, rute optimal dicari dengan metode branch-and-bound, bukan dicoba satu per satu.</p></section>`;

    // peta hasil (bisa zoom)
    let tampilOpt = false, zoom = null, opsiPeta = null;
    const gambarPeta = () => {
      const rute = [{ seq: [game.start, ...hasil.route, game.start], color: '#16697a', closed: true, width: 2.4 }];
      if (tampilOpt && opt) rute.push({ seq: [game.start, ...opt.route, game.start], color: '#f28c28', closed: true, width: 1.6 });
      opsiPeta = { cities: CITIES, byId: BY_ID, startId: game.start, visited: new Set(hasil.route), routes: rute };
      if (!zoom) zoom = MAP.createZoom($('#resMap'), { render: (k) => MAP.render(Object.assign({}, opsiPeta, { scale: k })), regions: true, cities: CITIES });
      else zoom.draw();
      $('#lgOpt').hidden = !tampilOpt;
    };
    gambarPeta();
    const rv = $('#revealOpt');
    if (rv) rv.addEventListener('click', () => { tampilOpt = !tampilOpt; rv.textContent = tampilOpt ? 'Sembunyikan rute optimal' : 'Tampilkan rute optimal'; gambarPeta(); });

    // tabel leg: Rute Anda ↔ Rute optimal
    const tampilkanLeg = (pilihan) => {
      $$('.legdet [data-lt]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.lt === pilihan)));
      const milikSaya = pilihan === 'me';
      const rute = milikSaya ? hasil.route : opt.route;
      const ev = G.evaluateRoute(P.matriks, game.start, rute);
      const pembanding = opt ? A.himpunanLeg(game.start, milikSaya ? opt.route : hasil.route) : null;
      const namaLain = milikSaya ? 'rute optimal' : 'rute Anda';
      let ringkas = '';
      if (pembanding) {
        const sama = ev.legs.filter((L) => pembanding.has(L.from + '>' + L.to)).length;
        ringkas = `<p class="legsum"><b>${sama} dari ${ev.legs.length}</b> leg juga dipakai ${namaLain}.` +
          (milikSaya ? '' : (hasil.total === ev.totalMinutes ? ' Rute optimal sama cepat dengan rute Anda.' : ' Rute optimal <b class="diff">' + fmt(hasil.total - ev.totalMinutes) + '</b> lebih cepat dari rute Anda.')) + '</p>';
      }
      $('#legBox').innerHTML = ringkas + A.tabelLeg(ev, pembanding, namaLain);
    };
    tampilkanLeg('me');
    $$('.legdet [data-lt]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) tampilkanLeg(b.dataset.lt); }));

    // tombol navigasi & salin
    $('#improve').addEventListener('click', aksi.onPerbaiki);
    $('#again').addEventListener('click', aksi.onMainLagi);
    $('#copyText').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(teksBagikan + (tautan ? ' ' + tautan : '')); toast('Teks disalin'); } catch (e) { toast('Tidak bisa menyalin otomatis di sini'); }
    });
    const cb = $('#copyBtn');
    if (cb) cb.addEventListener('click', async () => { try { await navigator.clipboard.writeText(tautan); toast('Tautan tantangan disalin'); } catch (e) { toast(tautan); } });

    // kartu gambar → tombol Bagikan (bila HP mendukung) & Unduh
    gambarKartu(game, hasil, opt).then((k) => {
      blobKartu = k.blob;
      const img = $('#cardImg'); if (!img) return;
      img.src = k.url; img.hidden = false; $('#cardWait').hidden = true;
      const file = new File([k.blob], 'keliling-indonesia.png', { type: 'image/png' });
      const sb = $('#shareBtn');
      // Web Share API: membuka lembar bagikan HP (WhatsApp, Instagram, …). Tidak tersedia di dalam iframe/pratinjau.
      if (window.self === window.top && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        sb.hidden = false;
        sb.onclick = async () => {
          try { await navigator.share({ files: [file], title: 'Keliling Indonesia', text: teksBagikan + (tautan ? ' ' + tautan : '') }); }
          catch (e) { if (e && e.name !== 'AbortError') toast('Gagal membagikan; coba Unduh gambar'); }
        };
      }
    });
    $('#dlBtn').addEventListener('click', async () => {
      if (!blobKartu) { toast('Kartu masih disiapkan…'); return; }
      const nama = 'keliling-indonesia-' + fmt(hasil.total).replace(/\s+/g, '') + '.png';
      try { // di pratinjau Claude, unduhan harus lewat izin "downloads"
        const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
        if (dl) { await dl.save({ filename: nama, data: blobKartu }); toast('Gambar disimpan'); return; }
      } catch (e) { if (e && e.code === 'declined') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blobKartu); a.download = nama;
      document.body.appendChild(a); a.click(); a.remove();
    });

    // bila rute optimal belum siap, tunggu solver lalu gambar ulang layar ini
    if (!opt) P.pastikanOptimum().then(() => { if ($('#optBox') && P.ambilGame().best === hasil) tampilkan(aksi); });
  }

  function htmlOptimum(opt, pr) {
    if (!opt) return '<p class="muted">Solver eksak sedang menghitung rute optimal di HP Anda…</p>';
    return `<div class="optrow ${pr.gap === 0 ? 'opt' : ''}"><div class="stars" aria-label="${pr.stars} dari 5 bintang">${'★'.repeat(pr.stars)}<span>${'★'.repeat(5 - pr.stars)}</span></div>
      <p style="margin:6px 0 0">${pr.gap === 0 ? 'Total Anda <b>sama dengan rute optimal</b> yang dibuktikan solver eksak.' : 'Rute optimal: <b>' + fmt(opt.total) + '</b>. Anda <b class="diff">+' + fmt(pr.gap) + '</b> (' + A.persen(pr.pct) + ' dari waktu tempuh optimal).'}</p></div>`;
  }
  function htmlTantangan(game, hasil) {
    const t = game.challenge; if (!t) return '';
    const d = hasil.total - t.total;
    return `<section class="card ${d < 0 ? 'win' : 'accent'}"><h3 style="margin-top:0">${d < 0 ? 'Anda mengalahkan ' + esc(t.name) + '!' : d === 0 ? 'Seri dengan ' + esc(t.name) : 'Belum mengalahkan ' + esc(t.name)}</h3>
      <p style="margin:0">Target ${fmt(t.total)} · rute Anda ${fmt(hasil.total)} · selisih <b class="diff">${d === 0 ? '0' : (d < 0 ? '−' : '+') + fmt(Math.abs(d))}</b></p></section>`;
  }

  window.KIHasil = { tampilkan };
})();
