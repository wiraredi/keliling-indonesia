/*
 * 08 · LAYAR PENYUSUN RUTE
 * ------------------------
 * Layar utama permainan. Susunannya dari atas ke bawah:
 *   bilah atas  : jam bermain, jumlah kota, total waktu + chip selisih (▼ lebih cepat / ▲ lebih lambat)
 *   peta        : rute berwarna menurut lamanya leg; kota bisa diketuk; bisa di-zoom
 *   tab         : Rute (daftar urutan) · Belum dikunjungi (cari & tambah kota) · Leg (tabel)
 *   bilah bawah : alasan tombol aktif/tidak + tombol "Selesai"
 *
 * Cara kerja singkat:
 *   - Rute disimpan sebagai array id kota TANPA kota awal, mis. ['36','18',…].
 *   - Setiap perubahan lewat ubah() → simpan riwayat urungkan → hitung ulang (KIGame.evaluateRoute)
 *     → buat umpan balik (selisih total) → simpan draf di HP → gambar ulang.
 *
 * Pemakaian:  new KIPenyusunRute({ matriks, game, onSelesai(rute, ev, jumlahVersi), onBeranda() })
 */
(function () {
  'use strict';
  const G = window.KIGame, C = window.KICities, MAP = window.KIMap, A = window.KIAlat;
  const { $, $$, esc, fmt, namaKota, namaProvinsi, toast, simpan } = A;
  const CITIES = C.CITIES, BY_ID = C.BY_ID;
  const $app = document.getElementById('app');

  class PenyusunRute {
    constructor(opsi) {
      this.m = opsi.matriks;
      this.game = opsi.game;
      this.onSelesai = opsi.onSelesai;
      this.onBeranda = opsi.onBeranda;
      this.awal = this.game.start;
      this.wajib = this.m.ids.filter((id) => id !== this.awal);   // 37 kota yang harus dikunjungi
      this.terbaik = this.game.best;                               // hasil terbaik sebelumnya (atau null)

      // keadaan layar
      this.tab = 'route'; this.cari = ''; this.urut = 'az'; this.wilayah = 'all';
      this.petaTerbuka = simpan.ambil('ki:mapOpen', true);
      this.tumpukanUrungkan = [];
      this.umpanBalik = null;   // { kind, d, text, changed, at }
      this.kotaTerakhir = null; // kota yang terakhir diubah (berdenyut di peta)

      // pulihkan draf & riwayat versi dari HP
      this.kunciDraf = 'ki:draft:solo:' + this.game.id;
      this.kunciRiwayat = 'ki:hist:solo:' + this.game.id;
      const draf = simpan.ambil(this.kunciDraf, null);
      this.rute = this.bersihkan(draf ? draf.route : []);
      this.riwayat = simpan.ambil(this.kunciRiwayat, []);
      this.catatRiwayat(this.hitung());

      this.gambarKerangka();
      this.jam = setInterval(() => this.perbaruiJam(), 500);
      if (this.rute.length) toast('Draf rute dipulihkan (' + this.rute.length + ' kota)');
    }
    berhenti() { clearInterval(this.jam); }

    /* Buang id yang tidak dikenal/duplikat (mis. dari draf lama). */
    bersihkan(r) {
      const sudah = new Set(), hasil = [];
      for (const id of r || []) if (this.wajib.includes(id) && !sudah.has(id)) { sudah.add(id); hasil.push(id); }
      return hasil;
    }
    hitung() { return G.evaluateRoute(this.m, this.awal, this.rute); }

    /* ================= PERUBAHAN RUTE ================= */
    /* Satu-satunya pintu untuk mengubah rute. */
    ubah(ruteBaru, pesan, opsi) {
      const sebelum = this.ev || this.hitung(), ruteLama = this.rute;
      this.tumpukanUrungkan.push(ruteLama.slice());
      if (this.tumpukanUrungkan.length > 200) this.tumpukanUrungkan.shift();
      this.terapkan(ruteBaru, sebelum, ruteLama, pesan, opsi);
    }
    urungkan() {
      if (!this.tumpukanUrungkan.length) return;
      this.terapkan(this.tumpukanUrungkan.pop(), this.ev || this.hitung(), this.rute, 'Perubahan dibatalkan');
    }
    terapkan(ruteBaru, sebelum, ruteLama, pesan, opsi) {
      this.rute = ruteBaru;
      const sesudah = this.hitung();
      this.umpanBalik = this.buatUmpanBalik(sebelum, sesudah, ruteLama, ruteBaru);
      this.kotaTerakhir = (opsi && opsi.kota) || ruteBaru.find((x) => !ruteLama.includes(x)) || this.kotaTerakhir;
      this.catatRiwayat(sesudah);
      simpan.taruh(this.kunciDraf, { route: this.rute, updatedAt: Date.now() });
      this.segarkan();
      const ub = this.umpanBalik;
      if (pesan) toast(pesan + (ub && (ub.kind === 'good' || ub.kind === 'bad') ? ' · ' + ub.text : ''));
    }

    /* Bandingkan sebelum vs sesudah → teks chip selisih + leg yang baru terbentuk. */
    buatUmpanBalik(sebelum, sesudah, ruteLama, ruteBaru) {
      const kumpulanLeg = (ev) => new Set(ev.legs.filter((L) => !L.missing).map((L) => L.from + '>' + L.to));
      const legLama = kumpulanLeg(sebelum);
      const berubah = new Set([...kumpulanLeg(sesudah)].filter((k) => !legLama.has(k)));
      const kotaSama = ruteLama.length === ruteBaru.length && ruteLama.every((x) => ruteBaru.includes(x));
      let kind, d = null, text;
      if (sesudah.complete && sebelum.complete && sesudah.valid && sebelum.valid) {        // urutan rute lengkap diubah
        d = sesudah.totalMinutes - sebelum.totalMinutes;
        kind = d < 0 ? 'good' : d > 0 ? 'bad' : 'same';
        text = d < 0 ? '▼ ' + fmt(-d) + ' lebih cepat' : d > 0 ? '▲ ' + fmt(d) + ' lebih lambat' : 'Total tidak berubah';
      } else if (sesudah.complete && !sebelum.complete) {                                   // kota ke-37 masuk
        kind = 'done'; text = sesudah.valid ? '✓ Rute lengkap · ' + fmt(sesudah.totalMinutes) : 'Lengkap, tapi ada koneksi yang tidak tersedia';
      } else if (kotaSama) {                                                                // urutan rute parsial diubah
        d = sesudah.travelMinutes - sebelum.travelMinutes;
        kind = d < 0 ? 'good' : d > 0 ? 'bad' : 'same';
        text = d < 0 ? '▼ ' + fmt(-d) + ' lebih cepat (parsial)' : d > 0 ? '▲ ' + fmt(d) + ' lebih lambat (parsial)' : 'Waktu tempuh tidak berubah';
      } else if (ruteBaru.length > ruteLama.length) {                                       // kota ditambah
        d = sesudah.travelMinutes - sebelum.travelMinutes; kind = 'add';
        text = '+' + fmt(d) + ' tempuh untuk ' + namaKota(ruteBaru.find((x) => !ruteLama.includes(x)));
      } else {                                                                              // kota dihapus
        d = sesudah.travelMinutes - sebelum.travelMinutes; kind = 'rem';
        text = (d <= 0 ? '−' + fmt(-d) : '+' + fmt(d)) + ' tempuh (kota dihapus)';
      }
      return { kind, d, text, changed: berubah, at: Date.now() };
    }

    /* Catat total setiap versi rute LENGKAP untuk grafik "Perjalanan perbaikan". */
    catatRiwayat(ev) {
      if (!ev.valid) return;
      const h = this.riwayat, akhir = h[h.length - 1];
      if (akhir && akhir.t === ev.totalMinutes) return;
      h.push({ t: ev.totalMinutes, at: Date.now() });
      if (h.length > 80) h.shift();
      simpan.taruh(this.kunciRiwayat, h);
    }

    /* ================= TAMPILAN ================= */
    gambarKerangka() {
      $app.innerHTML = `
        <div class="topbar dark">
          <div class="line1">
            <div class="timer" id="bt" aria-label="Waktu bermain">00:00</div>
            <div class="row" style="gap:6px;justify-content:flex-end">
              <button type="button" class="pill homebtn" id="keBeranda">Beranda</button>
              <span class="pill" id="bv">0/${this.wajib.length} kota</span>
              <span class="pill sun">${esc(this.m.label)}</span>
            </div>
          </div>
          <div class="prog" aria-hidden="true"><i id="bprog"></i></div>
          <div class="totrow"><div class="totals" id="btot"></div><div class="delta" id="bdelta" role="status" aria-live="polite"></div></div>
        </div>

        <section class="mapcard ${this.petaTerbuka ? '' : 'closed'}" id="mapCard">
          <div class="maphead"><b>Peta rute</b><span class="hint">Ketuk kota kosong untuk menambahkan · cubit/＋ untuk zoom</span>
            <button type="button" class="linkbtn" id="mapTog" aria-expanded="${this.petaTerbuka}">${this.petaTerbuka ? 'Sembunyikan' : 'Tampilkan peta'}</button></div>
          <div id="mapSvg" class="mapsvg"></div>
          <div class="legend heat">${MAP.HEAT.map((h) => `<span><i style="background:${h.color}"></i>${h.label}</span>`).join('')}<span><i class="dash"></i>leg kembali</span></div>
        </section>

        ${this.game.challenge ? `<div class="chbar">Target dari ${esc(this.game.challenge.name)}: <b class="mono">${fmt(this.game.challenge.total)}</b></div>` : ''}

        <div class="seg" role="tablist">
          <button role="tab" data-tab="route">Rute</button>
          <button role="tab" data-tab="add" id="tabAdd">Belum dikunjungi</button>
          <button role="tab" data-tab="legs">Leg</button>
        </div>
        <div id="bbody"></div>

        <div class="bottombar"><div class="inner">
          <div class="why" id="bwhy"></div>
          <button id="bsub" class="btn primary block" type="button">Selesai &amp; lihat hasil</button>
        </div></div>`;

      $$('.seg button').forEach((b) => b.addEventListener('click', () => {
        this.tab = b.dataset.tab; this.segarkan(true);
        const sg = $('.seg'); if (sg && sg.getBoundingClientRect().top < 0) sg.scrollIntoView({ block: 'start' });
      }));
      $('#bsub').addEventListener('click', () => this.selesai());
      $('#keBeranda').addEventListener('click', () => this.onBeranda());
      $('#mapTog').addEventListener('click', () => {
        this.petaTerbuka = !this.petaTerbuka; simpan.taruh('ki:mapOpen', this.petaTerbuka);
        $('#mapCard').classList.toggle('closed', !this.petaTerbuka);
        $('#mapTog').textContent = this.petaTerbuka ? 'Sembunyikan' : 'Tampilkan peta';
        $('#mapTog').setAttribute('aria-expanded', String(this.petaTerbuka));
        if (this.petaTerbuka) this.gambarPeta();
      });
      // ketuk kota di peta
      $('#mapSvg').addEventListener('click', (e) => {
        const c = e.target.closest('[data-city]'); if (!c) return;
        const id = c.dataset.city;
        if (id === this.awal) { toast(namaKota(id) + ' adalah kota awal'); return; }
        const i = this.rute.indexOf(id);
        if (i >= 0) { toast(namaKota(id) + ' sudah di urutan ' + (i + 1)); this.sorotKota(id); return; }
        this.ubah(this.rute.concat([id]), namaKota(id) + ' ditambahkan (urutan ' + (this.rute.length + 1) + ')');
      });
      this.perbaruiJam();
      this.segarkan(true);
    }

    perbaruiJam() { const el = $('#bt'); if (el) el.textContent = A.mmss(Date.now() - this.game.startedAt); }

    /* Gambar ulang semua bagian yang bergantung pada rute. */
    segarkan(penuh) {
      const ev = this.hitung();
      this.ev = ev;
      $$('.seg button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === this.tab)));
      $('#tabAdd').innerHTML = 'Belum dikunjungi <span class="cnt">' + ev.missingCities.length + '</span>';
      $('#bv').textContent = ev.visitedCount + '/' + ev.requiredCount + ' kota';
      $('#bprog').style.width = (100 * ev.visitedCount / ev.requiredCount) + '%';
      $('#btot').innerHTML = `<span class="big">${ev.complete ? '' : '<span class="pill sun">Parsial</span> '}${fmt(ev.totalMinutes)}</span><small>${fmt(ev.travelMinutes)} tempuh + ${fmt(ev.stayMinutes)} menginap</small>`;
      // chip selisih (dianimasikan sekali per perubahan)
      const chip = $('#bdelta'), ub = this.umpanBalik;
      if (ub && ub.at !== this.ubDitampilkan) {
        this.ubDitampilkan = ub.at;
        chip.className = 'delta ' + ub.kind; chip.textContent = ub.text;
        void chip.offsetWidth; chip.classList.add('pop');
      }
      this.perbaruiTombol();
      this.gambarPeta();
      const isi = $('#bbody');
      if (this.tab === 'route') this.gambarTabRute(isi);
      else if (this.tab === 'add') { if (penuh || !$('#q')) this.gambarTabTambah(isi); else this.gambarDaftarTambah(); }
      else this.gambarTabLeg(isi);
    }

    /* Tombol "Selesai" hanya aktif bila rute lengkap & semua leg tersedia. */
    perbaruiTombol() {
      const ev = this.ev, alasan = $('#bwhy'), tombol = $('#bsub');
      alasan.className = 'why';
      let boleh = false, label = this.terbaik ? 'Selesai lagi' : 'Selesai & lihat hasil';
      if (ev.missingCities.length) {
        const contoh = ev.missingCities.slice(0, 4).map(namaKota).join(', ');
        alasan.innerHTML = `Belum lengkap: ${ev.missingCities.length} kota lagi (${esc(contoh)}${ev.missingCities.length > 4 ? ', …' : ''}). <a href="#" id="seeMissing">Lihat daftar</a>`;
        $('#seeMissing').addEventListener('click', (e) => { e.preventDefault(); this.tab = 'add'; this.segarkan(true); });
      } else if (ev.missingLegs.length) {
        alasan.textContent = 'Koneksi tidak tersedia: ' + ev.missingLegs.map((l) => namaKota(l.from) + ' → ' + namaKota(l.to)).join(', ') + '. Ubah urutan.';
        alasan.classList.add('bad');
      } else if (ev.valid) {
        boleh = true;
        if (this.terbaik) {
          const d = ev.totalMinutes - this.terbaik.total;
          if (d < 0) { alasan.innerHTML = `<b>${fmt(-d)} lebih cepat</b> dari hasil terbaik Anda (${fmt(this.terbaik.total)}).`; alasan.classList.add('ok'); label = 'Selesai (−' + fmt(-d) + ')'; }
          else if (d === 0) { alasan.textContent = 'Sama dengan hasil terbaik Anda (' + fmt(this.terbaik.total) + '). Ubah urutan untuk mencoba lebih cepat.'; label = 'Selesai (sama dengan terbaik)'; }
          else { alasan.innerHTML = `${fmt(d)} lebih lambat dari hasil terbaik Anda (${fmt(this.terbaik.total)}).`; alasan.classList.add('bad'); label = 'Selesai (+' + fmt(d) + ' dari terbaik)'; }
        } else { alasan.textContent = 'Rute lengkap dan valid · ' + fmt(ev.totalMinutes) + '. Tekan Selesai untuk melihat hasil dan kartu berbagi.'; alasan.classList.add('ok'); }
      }
      tombol.disabled = !boleh;
      tombol.textContent = label;
    }

    selesai() {
      const ev = this.hitung();
      if (!ev.valid) { this.perbaruiTombol(); return; }
      this.berhenti();
      this.onSelesai(this.rute.slice(), ev, this.riwayat.length);
    }

    /* ----- peta ----- */
    gambarPeta() {
      if (!this.petaTerbuka) return;
      const ev = this.ev;
      const urutan = [this.awal, ...this.rute].concat(ev.complete ? [this.awal] : []);
      this.opsiPeta = {
        cities: CITIES, byId: BY_ID, startId: this.awal, visited: new Set(this.rute), interactive: true,
        lastId: this.kotaTerakhir && this.rute.includes(this.kotaTerakhir) ? this.kotaTerakhir : null,
        changed: this.umpanBalik && Date.now() - this.umpanBalik.at < 8000 ? this.umpanBalik.changed : null,
        routes: [{ seq: urutan, heat: true, legMinutes: ev.legs.map((L) => L.minutes), closed: ev.complete, width: 2.4 }]
      };
      // Zoom dibuat sekali; setelah itu cukup digambar ulang (tingkat zoom tetap).
      if (!this.zoom || !document.body.contains(this.zoom.svgBox)) {
        this.zoom = MAP.createZoom($('#mapSvg'), { render: (k) => MAP.render(Object.assign({}, this.opsiPeta, { scale: k })), regions: true, cities: CITIES });
      } else this.zoom.draw();
    }
    sorotKota(id) {
      if (this.tab !== 'route') { this.tab = 'route'; this.segarkan(true); }
      const li = $('#routeList li[data-id="' + id + '"]'); if (!li) return;
      li.scrollIntoView({ block: 'center', behavior: 'smooth' });
      li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
    }

    /* ----- tab Rute ----- */
    gambarTabRute(isi) {
      const ev = this.ev, n = this.rute.length, legs = ev.legs;
      let h = `${this.htmlKemajuan()}
        ${this.terbaik ? `<div class="okmsg">Hasil terbaik Anda: <b>${fmt(this.terbaik.total)}</b> (tempuh ${fmt(this.terbaik.travel)} + menginap ${fmt(this.terbaik.stay)}). Ubah urutan untuk mencoba lebih cepat.</div>` : ''}
        <div class="row" style="margin-top:10px">
          <button class="btn small" id="undo" type="button" ${this.tumpukanUrungkan.length ? '' : 'disabled'}>↶ Urungkan</button>
          <button class="btn small" id="clear" type="button" ${n ? '' : 'disabled'}>Kosongkan</button>
          <button class="btn small primary grow" id="goAdd" type="button">+ Tambah</button>
        </div>
        <ol class="route" id="routeList">
          <li class="stop pinned"><span class="num">★</span><div class="info"><div class="name">${esc(namaKota(this.awal))} <small>(awal)</small></div><div class="sub">${esc(namaProvinsi(this.awal))} · menginap 1 jam sebelum berangkat</div></div></li>`;
      if (!n) h += '<li class="empty">Belum ada kota. Ketuk kota di peta, <b>+ Tambah</b>, atau buka tab <b>Belum dikunjungi</b>.</li>';
      this.rute.forEach((id, i) => {
        const w = MAP.regionOf(id);
        h += `<li class="stop${id === this.kotaTerakhir ? ' last' : ''}" data-id="${id}">
          ${this.labelLeg(legs[i])}
          <span class="num" style="background:${w.color}">${i + 1}</span>
          <div class="info"><div class="name">${esc(namaKota(id))}</div><div class="sub">${esc(namaProvinsi(id))} · ${esc(w.name)}</div></div>
          <button class="icon-btn" data-act="up" data-i="${i}" type="button" aria-label="Naikkan ${esc(namaKota(id))}" ${i === 0 ? 'disabled' : ''}>▲</button>
          <button class="icon-btn" data-act="down" data-i="${i}" type="button" aria-label="Turunkan ${esc(namaKota(id))}" ${i === n - 1 ? 'disabled' : ''}>▼</button>
          <button class="icon-btn" data-act="del" data-i="${i}" type="button" aria-label="Hapus ${esc(namaKota(id))}">✕</button>
          <span class="icon-btn handle" aria-hidden="true" title="Seret untuk memindahkan">⠿</span>
        </li>`;
      });
      const kembali = ev.complete ? legs[legs.length - 1] : null;
      h += `<li class="stop pinned">${kembali ? this.labelLeg(kembali) : ''}<span class="num">⟲</span><div class="info"><div class="name">Kembali ke ${esc(namaKota(this.awal))}</div><div class="sub">${ev.complete ? 'tanpa menginap tambahan' : 'leg kembali dihitung setelah semua kota masuk'}</div></div></li>
        </ol>
        <p class="muted" style="font-size:.8rem">Peta bersifat skematis; waktu tempuh tidak sama dengan jarak di peta. Warna leg menunjukkan lamanya perjalanan.</p>
        ${A.kotakData(this.m)}`;
      isi.innerHTML = h;
      this.gambarGrafik();
      $('#undo').addEventListener('click', () => this.urungkan());
      $('#clear').addEventListener('click', () => this.ubah([], 'Rute dikosongkan — ketuk Urungkan untuk memulihkan'));
      $('#goAdd').addEventListener('click', () => { this.tab = 'add'; this.segarkan(true); });
      $('#routeList').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-act]'); if (!b) return;
        const i = +b.dataset.i, r = this.rute.slice();
        if (b.dataset.act === 'up' && i > 0) { [r[i - 1], r[i]] = [r[i], r[i - 1]]; this.ubah(r, null, { kota: r[i - 1] }); }
        if (b.dataset.act === 'down' && i < r.length - 1) { [r[i + 1], r[i]] = [r[i], r[i + 1]]; this.ubah(r, null, { kota: r[i + 1] }); }
        if (b.dataset.act === 'del') { const [x] = r.splice(i, 1); this.ubah(r, namaKota(x) + ' dihapus'); }
      });
      this.pasangSeret($('#routeList'));
    }

    /* Label di atas tiap kota: lama leg menuju kota itu (warna = lamanya). */
    labelLeg(L) {
      if (!L) return '';
      if (L.missing) return '<div class="legt miss">↓ Tidak ada koneksi dari ' + esc(namaKota(L.from)) + '</div>';
      const ub = this.umpanBalik;
      const baru = ub && Date.now() - ub.at < 8000 && ub.changed.has(L.from + '>' + L.to);
      const kelas = baru ? ' chg ' + ({ good: 'good', bad: 'bad' }[ub.kind] || 'neu') : '';
      return `<div class="legt${kelas}" style="--hc:${MAP.heatColor(L.minutes)}"><span class="bar"></span>↓ <b>${fmt(L.minutes)}</b>${L.mode ? ' · ' + esc(L.mode) : ''}${baru ? ' <em>baru</em>' : ''}</div>`;
    }

    /* Kartu "Perjalanan perbaikan": angka ringkas + grafik total tiap versi. */
    htmlKemajuan() {
      const h = this.riwayat;
      if (!h.length) return `<section class="card prog-card"><div class="pc-head"><b>Perjalanan perbaikan</b></div><p class="muted" style="margin:4px 0 0;font-size:.88rem">Setelah rute pertama Anda lengkap, setiap versi tercatat di sini. Ubah urutan dan lihat apakah totalnya turun.</p></section>`;
      const kini = this.ev.valid ? this.ev.totalMinutes : null;
      const terbaikV = Math.min(...h.map((x) => x.t)), hemat = h[0].t - terbaikV;
      return `<section class="card prog-card">
        <div class="pc-head"><b>Perjalanan perbaikan</b><span class="muted">${h.length} versi lengkap</span></div>
        <div class="pc-kpis">
          <div><small>Sekarang</small><b>${kini != null ? fmt(kini) : '–'}</b></div>
          <div><small>Terbaik di HP ini</small><b>${fmt(terbaikV)}</b></div>
          <div><small>Hemat sejak versi 1</small><b class="${hemat > 0 ? 'gd' : ''}">${hemat > 0 ? '−' + fmt(hemat) : '–'}</b></div>
        </div>
        <div class="spark" id="spark" aria-label="Grafik total waktu tiap versi rute; naik berarti lebih cepat"></div>
        <div class="legend"><span><i style="background:#16697a"></i>total tiap versi (naik = lebih cepat)</span>${this.terbaik ? '<span><i class="dash sun"></i>hasil terbaik</span>' : ''}</div>
      </section>`;
    }
    /* Grafik garis SVG; total kecil digambar di atas (naik = lebih cepat). */
    gambarGrafik() {
      const el = $('#spark'); if (!el) return;
      const h = this.riwayat, L = el.clientWidth || 320, T = 86, pad = 10;
      const nilai = h.map((x) => x.t).concat(this.terbaik ? [this.terbaik.total] : []);
      let lo = Math.min(...nilai), hi = Math.max(...nilai);
      if (hi - lo < 30) { lo -= 15; hi += 15; }
      const n = Math.max(h.length - 1, 1);
      const X = (i) => pad + (h.length === 1 ? (L - 2 * pad) / 2 : (i / n) * (L - 2 * pad));
      const Y = (t) => pad + ((t - lo) / (hi - lo)) * (T - 2 * pad);
      const terbaikV = Math.min(...h.map((x) => x.t));
      let svg = `<svg width="${L}" height="${T}" viewBox="0 0 ${L} ${T}">`;
      if (h.length > 1) svg += `<path d="M${X(0)},${T - pad}${h.map((x, i) => 'L' + X(i).toFixed(1) + ',' + Y(x.t).toFixed(1)).join('')}L${X(h.length - 1)},${T - pad}Z" fill="#16697a" opacity=".1"/>`;
      if (this.terbaik) svg += `<line x1="${pad}" x2="${L - pad}" y1="${Y(this.terbaik.total).toFixed(1)}" y2="${Y(this.terbaik.total).toFixed(1)}" stroke="#f28c28" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      svg += `<polyline fill="none" stroke="#16697a" stroke-width="2.2" stroke-linejoin="round" points="${h.map((x, i) => X(i).toFixed(1) + ',' + Y(x.t).toFixed(1)).join(' ')}"/>`;
      h.forEach((x, i) => {
        const prev = i ? h[i - 1].t : x.t;
        const warna = x.t < prev ? '#1f7a4d' : x.t > prev ? '#b3261e' : '#16697a';
        const palingBaik = x.t === terbaikV;
        svg += `<circle cx="${X(i).toFixed(1)}" cy="${Y(x.t).toFixed(1)}" r="${palingBaik ? 5.5 : i === h.length - 1 ? 4.5 : 3}" fill="${palingBaik ? '#f28c28' : warna}" stroke="#fff" stroke-width="1.5"><title>Versi ${i + 1}: ${fmt(x.t)}</title></circle>`;
      });
      el.innerHTML = svg + '</svg>';
    }

    /* Seret-lepas lewat pegangan ⠿ (pointer events: jari & mouse). */
    pasangSeret(daftar) {
      daftar.addEventListener('pointerdown', (e) => {
        const pegangan = e.target.closest('.handle'); if (!pegangan) return;
        const li = pegangan.closest('li.stop[data-id]'); if (!li) return;
        e.preventDefault();
        const sebelum = this.rute.slice();
        let yAwal = e.clientY + window.scrollY, yKini = e.clientY, raf = null;
        li.classList.add('dragging');
        try { pegangan.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
        const tinggi = (el) => el.getBoundingClientRect().height + 6;
        const geser = () => {
          let dy = yKini + window.scrollY - yAwal;
          let next = li.nextElementSibling;
          while (next && next.matches('li.stop[data-id]') && dy > tinggi(next) / 2) { const s = tinggi(next); daftar.insertBefore(next, li); yAwal += s; dy -= s; next = li.nextElementSibling; }
          let prev = li.previousElementSibling;
          while (prev && prev.matches('li.stop[data-id]') && -dy > tinggi(prev) / 2) { const s = tinggi(prev); daftar.insertBefore(prev, li.nextSibling); yAwal -= s; dy += s; prev = li.previousElementSibling; }
          li.style.transform = 'translateY(' + dy + 'px)';
        };
        const gulirOtomatis = () => {   // gulir halaman bila jari mendekati tepi layar
          if (yKini < 210) window.scrollBy(0, -10);
          else if (yKini > window.innerHeight - 200) window.scrollBy(0, 10);
          geser(); raf = requestAnimationFrame(gulirOtomatis);
        };
        raf = requestAnimationFrame(gulirOtomatis);
        const gerak = (ev) => { if (ev.pointerId !== e.pointerId) return; ev.preventDefault(); yKini = ev.clientY; geser(); };
        const lepas = (ev) => {
          if (ev && ev.pointerId !== e.pointerId) return;
          cancelAnimationFrame(raf);
          window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas);
          li.style.transform = ''; li.classList.remove('dragging');
          const urutan = $$('li.stop[data-id]', daftar).map((x) => x.dataset.id);
          if (urutan.join() !== sebelum.join()) this.ubah(urutan, namaKota(li.dataset.id) + ' dipindah ke urutan ' + (urutan.indexOf(li.dataset.id) + 1), { kota: li.dataset.id });
          else this.segarkan();
        };
        window.addEventListener('pointermove', gerak, { passive: false });
        window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', lepas);
      });
    }

    /* ----- tab Belum dikunjungi ----- */
    gambarTabTambah(isi) {
      const akhir = this.rute.length ? this.rute[this.rute.length - 1] : this.awal;
      isi.innerHTML = `
        <div class="card flat" style="margin-top:10px">
          <h3>Belum dikunjungi (${this.ev.missingCities.length})</h3>
          <label class="field">Cari ibu kota atau provinsi
            <input id="q" type="search" placeholder="mis. Medan atau Sumatera Utara" value="${esc(this.cari)}" autocomplete="off"></label>
          <div class="chips" role="group" aria-label="Urutkan">
            <button type="button" class="chip" data-s="az" aria-pressed="${this.urut === 'az'}">A–Z</button>
            <button type="button" class="chip" data-s="near" aria-pressed="${this.urut === 'near'}">Tercepat dari ${esc(namaKota(akhir))}</button>
          </div>
          <div class="chips regs" role="group" aria-label="Wilayah">
            <button type="button" class="chip" data-r="all" aria-pressed="${this.wilayah === 'all'}">Semua</button>
            ${MAP.REGIONS.map((r) => `<button type="button" class="chip" data-r="${r.key}" aria-pressed="${this.wilayah === r.key}"><i style="background:${r.color}"></i>${esc(r.name)}</button>`).join('')}
          </div>
          <p class="muted" style="font-size:.85rem;margin-bottom:0">Ketuk kota untuk menambahkannya ke akhir rute. Angka di kanan = waktu tempuh dari kota terakhir, berwarna sesuai lamanya.</p>
        </div>
        <ul class="addlist" id="addList"></ul>`;
      $('#q').addEventListener('input', (e) => { this.cari = e.target.value; this.gambarDaftarTambah(); });
      $$('.chip[data-s]').forEach((c) => c.addEventListener('click', () => { this.urut = c.dataset.s; $$('.chip[data-s]').forEach((x) => x.setAttribute('aria-pressed', String(x === c))); this.gambarDaftarTambah(); }));
      $$('.chip[data-r]').forEach((c) => c.addEventListener('click', () => { this.wilayah = c.dataset.r; $$('.chip[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(x === c))); this.gambarDaftarTambah(); }));
      $('#addList').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-add]'); if (!b) return;
        const id = b.dataset.add;
        if (this.rute.includes(id)) { toast(namaKota(id) + ' sudah ada di rute'); return; } // cegah duplikat
        this.ubah(this.rute.concat([id]), namaKota(id) + ' ditambahkan (urutan ' + (this.rute.length + 1) + ')');
      });
      this.gambarDaftarTambah();
    }
    gambarDaftarTambah() {
      const ul = $('#addList'); if (!ul) return;
      const q = G.norm(this.cari);
      const akhir = this.rute.length ? this.rute[this.rute.length - 1] : this.awal;
      const chipDekat = $('.chip[data-s="near"]'); if (chipDekat) chipDekat.textContent = 'Tercepat dari ' + namaKota(akhir);
      let ids = this.ev.missingCities.filter((id) =>
        (!q || G.norm(BY_ID[id].city).includes(q) || G.norm(BY_ID[id].province).includes(q)) &&
        (this.wilayah === 'all' || MAP.regionOf(id).key === this.wilayah));
      const menit = (id) => { const L = G.leg(this.m, akhir, id); return L ? L.minutes : Infinity; };
      if (this.urut === 'near') ids.sort((a, b) => menit(a) - menit(b));
      else ids.sort((a, b) => namaKota(a).localeCompare(namaKota(b), 'id'));
      if (!this.ev.missingCities.length) { ul.innerHTML = '<li class="okmsg">Semua ibu kota sudah ada di rute. Periksa urutan lalu tekan Selesai.</li>'; return; }
      if (!ids.length) { ul.innerHTML = '<li class="empty">Tidak ada kota yang cocok dengan pencarian/wilayah ini.</li>'; return; }
      ul.innerHTML = ids.map((id) => {
        const L = G.leg(this.m, akhir, id), w = MAP.regionOf(id);
        return `<li><button type="button" data-add="${id}"><span class="rdot" style="background:${w.color}"></span><span class="nm"><b>${esc(namaKota(id))}</b><br><small>${esc(namaProvinsi(id))}</small></span><span class="row" style="gap:8px;flex-wrap:nowrap"><small class="mono tchip" style="--hc:${MAP.heatColor(L ? L.minutes : null)}">${L ? fmt(L.minutes) : 'tanpa koneksi'}</small><span class="plus" aria-hidden="true">+</span></span></button></li>`;
      }).join('');
    }

    /* ----- tab Leg ----- */
    gambarTabLeg(isi) {
      const ev = this.ev;
      isi.innerHTML = `<div class="card flat" style="margin-top:10px">
        <h3>Pratinjau leg demi leg</h3>
        <p class="muted" style="font-size:.85rem">Waktu tempuh dan waktu menginap wajib ditampilkan terpisah.</p>
        ${ev.complete ? '' : '<p class="warn">Rute belum lengkap; leg kembali ke kota awal muncul setelah semua kota masuk. Total di bawah adalah total sementara (parsial).</p>'}
        ${A.tabelLeg(ev)}
      </div>`;
    }
  }

  window.KIPenyusunRute = PenyusunRute;
})();
