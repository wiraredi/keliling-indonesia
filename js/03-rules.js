/*
 * Logika permainan bersama (dipakai server untuk skor resmi, dan browser untuk pratinjau).
 * Rute disimpan sebagai daftar id kota TANPA kota awal; kota awal tetap di depan,
 * dan kembali ke kota awal ditambahkan otomatis di akhir.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KIGame = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const STAY_MIN = 60;
  const MAX_LEG_MIN = 10080; // 7 hari

  function formatHM(min) {
    if (min == null || !isFinite(min)) return '–';
    const m = Math.round(min);
    const h = Math.floor(m / 60), r = m % 60;
    if (h === 0) return r + ' mnt';
    return h + ' j ' + String(r).padStart(2, '0') + ' m';
  }
  function formatHMLong(min) {
    if (min == null || !isFinite(min)) return '–';
    const m = Math.round(min);
    const h = Math.floor(m / 60), r = m % 60;
    return (h ? h + ' jam ' : '') + r + ' menit';
  }

  /* matrix: { ids:[...], minutes:{ "A>B": n }, modes:{ "A>B": "Udara" }, notes:{...}, label, info } */
  function leg(matrix, a, b) {
    const k = a + '>' + b;
    const minutes = matrix.minutes[k];
    if (minutes == null) return null;
    return { from: a, to: b, minutes, mode: (matrix.modes && matrix.modes[k]) || '', note: (matrix.notes && matrix.notes[k]) || '' };
  }

  /* Ringkasan rute (lengkap atau parsial). Dipakai untuk pratinjau dan skor resmi. */
  function evaluateRoute(matrix, startId, route) {
    const required = matrix.ids.filter((id) => id !== startId);
    const reqSet = new Set(required);
    const seen = new Set();
    const duplicates = [], unknown = [];
    const startInRoute = route.includes(startId);
    for (const id of route) {
      if (id === startId) continue;
      if (!reqSet.has(id)) { unknown.push(id); continue; }
      if (seen.has(id)) duplicates.push(id);
      seen.add(id);
    }
    const missingCities = required.filter((id) => !seen.has(id));
    const complete = missingCities.length === 0 && duplicates.length === 0 && unknown.length === 0 && !startInRoute && route.length === required.length;
    const seq = [startId, ...route];
    if (complete) seq.push(startId);
    const legs = [], missingLegs = [];
    let travel = 0;
    for (let i = 0; i < seq.length - 1; i++) {
      const L = leg(matrix, seq[i], seq[i + 1]);
      if (!L) { missingLegs.push({ from: seq[i], to: seq[i + 1] }); legs.push({ from: seq[i], to: seq[i + 1], minutes: null, mode: '', missing: true }); continue; }
      legs.push(L);
      travel += L.minutes;
    }
    // Menginap 1 jam di setiap kota yang dikunjungi, termasuk kota awal (sekali saja).
    const citiesStayed = 1 + seen.size;
    const stay = STAY_MIN * citiesStayed;
    const valid = complete && missingLegs.length === 0;
    return {
      valid, complete, legs, missingLegs, missingCities, duplicates, unknown, startInRoute,
      travelMinutes: travel, stayMinutes: stay, totalMinutes: travel + stay,
      visitedCount: seen.size, requiredCount: required.length
    };
  }

  /* Skor resmi: hanya untuk rute valid. */
  function scoreRoute(matrix, startId, route) {
    const ev = evaluateRoute(matrix, startId, route);
    if (!ev.valid) return { valid: false, evaluation: ev };
    return {
      valid: true,
      travelMinutes: ev.travelMinutes,
      stayMinutes: STAY_MIN * matrix.ids.length,
      totalMinutes: ev.travelMinutes + STAY_MIN * matrix.ids.length,
      evaluation: ev
    };
  }

  /* Peringkat: total terendah menang; total sama berbagi peringkat (1,1,3). */
  function rankEntries(entries) {
    const sorted = entries.slice().sort((a, b) => a.totalMinutes - b.totalMinutes || a.submittedAt - b.submittedAt);
    let lastTotal = null, lastRank = 0;
    sorted.forEach((e, i) => {
      if (e.totalMinutes !== lastTotal) { lastRank = i + 1; lastTotal = e.totalMinutes; }
      e.rank = lastRank;
    });
    const best = sorted.length ? sorted[0].totalMinutes : null;
    sorted.forEach((e) => { e.behindMinutes = e.totalMinutes - best; });
    return sorted;
  }

  /* ---------- CSV ---------- */
  function parseCsv(text) {
    text = String(text || '').replace(/^﻿/, '');
    const firstLine = text.split(/\r?\n/)[0] || '';
    const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
    const rows = [];
    let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cur); cur = '';
        if (row.some((v) => v.trim() !== '')) rows.push(row);
        row = [];
      } else cur += c;
    }
    row.push(cur);
    if (row.some((v) => v.trim() !== '')) rows.push(row);
    return rows.map((r) => r.map((v) => v.trim()));
  }

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); }

  function cityResolver(cities) {
    const map = {};
    for (const c of cities) {
      map[norm(c.id)] = c.id;
      map[norm(c.city)] = c.id;
      map[norm(c.province)] = c.id;
    }
    return (v) => map[norm(v)] || null;
  }

  /*
   * Membaca CSV matriks. Dua format diterima:
   *  1) Panjang: kolom asal,tujuan,menit[,moda][,keterangan]  (asal/tujuan = kode provinsi, nama kota, atau nama provinsi)
   *  2) Persegi: baris pertama = header kota tujuan, kolom pertama = kota asal; sel kosong / "-" = tidak ada koneksi
   * Pasangan yang tidak dicantumkan dianggap TIDAK ADA KONEKSI.
   */
  function matrixFromCsv(text, cities, meta) {
    const errors = [], warnings = [];
    const rows = parseCsv(text);
    const resolve = cityResolver(cities);
    const ids = cities.map((c) => c.id);
    const minutes = {}, modes = {}, notes = {};
    if (rows.length < 2) return { ok: false, errors: ['File CSV kosong atau hanya berisi header.'], warnings };
    const header = rows[0].map(norm);
    const longFormat = header.includes('asal') && header.includes('tujuan') && (header.includes('menit') || header.includes('durasi'));
    const put = (a, b, rawMin, mode, note, where) => {
      if (rawMin === '' || rawMin === '-' || rawMin == null) return;
      const ra = resolve(a), rb = resolve(b);
      if (!ra) { errors.push(where + ': kota asal tidak dikenal "' + a + '"'); return; }
      if (!rb) { errors.push(where + ': kota tujuan tidak dikenal "' + b + '"'); return; }
      if (ra === rb) return; // diagonal diabaikan
      const n = Number(String(rawMin).replace(',', '.'));
      if (!Number.isFinite(n) || !Number.isInteger(n)) { errors.push(where + ': durasi harus bilangan bulat menit, bukan "' + rawMin + '"'); return; }
      if (n < 1 || n > MAX_LEG_MIN) { errors.push(where + ': durasi ' + n + ' di luar rentang 1–' + MAX_LEG_MIN + ' menit'); return; }
      const k = ra + '>' + rb;
      if (minutes[k] != null) { errors.push(where + ': pasangan ' + ra + '→' + rb + ' tercantum lebih dari sekali'); return; }
      minutes[k] = n;
      if (mode) modes[k] = mode.slice(0, 60);
      if (note) notes[k] = note.slice(0, 120);
    };
    if (longFormat) {
      const ia = header.indexOf('asal'), ib = header.indexOf('tujuan');
      const im = header.includes('menit') ? header.indexOf('menit') : header.indexOf('durasi');
      const imo = header.indexOf('moda'), ik = header.indexOf('keterangan');
      rows.slice(1).forEach((r, i) => put(r[ia], r[ib], r[im], imo >= 0 ? r[imo] : '', ik >= 0 ? r[ik] : '', 'Baris ' + (i + 2)));
    } else {
      const dest = rows[0].slice(1);
      rows.slice(1).forEach((r, i) => dest.forEach((d, j) => put(r[0], d, r[j + 1], '', '', 'Baris ' + (i + 2) + ' kolom ' + (j + 2))));
    }
    if (errors.length > 30) { const n = errors.length; errors.length = 30; errors.push('…dan ' + (n - 30) + ' galat lainnya.'); }
    const check = validateMatrix({ ids, minutes });
    errors.push(...check.errors);
    warnings.push(...check.warnings);
    const matrix = { ids, minutes, modes, notes, label: (meta && meta.label) || 'Data impor', info: (meta && meta.info) || '' };
    return { ok: errors.length === 0, errors, warnings, matrix, stats: check.stats };
  }

  function matrixStats(matrix) {
    const n = matrix.ids.length;
    let present = 0;
    for (const a of matrix.ids) for (const b of matrix.ids) if (a !== b && matrix.minutes[a + '>' + b] != null) present++;
    return { present, missing: n * (n - 1) - present, total: n * (n - 1) };
  }

  function validateMatrix(matrix) {
    const errors = [], warnings = [];
    const { ids, minutes } = matrix;
    let present = 0, missing = 0;
    const outDeg = {}, inDeg = {};
    ids.forEach((id) => { outDeg[id] = 0; inDeg[id] = 0; });
    for (const a of ids) for (const b of ids) {
      if (a === b) continue;
      const v = minutes[a + '>' + b];
      if (v == null) { missing++; continue; }
      if (!Number.isInteger(v) || v < 1 || v > MAX_LEG_MIN) errors.push('Durasi tidak valid untuk ' + a + '→' + b + ': ' + v);
      present++; outDeg[a]++; inDeg[b]++;
    }
    for (const id of ids) {
      if (!outDeg[id]) errors.push('Kota ' + id + ' tidak punya koneksi keluar.');
      if (!inDeg[id]) errors.push('Kota ' + id + ' tidak punya koneksi masuk.');
    }
    if (missing) warnings.push(missing + ' pasangan kota tidak punya koneksi (dianggap tidak bisa ditempuh langsung).');
    if (!errors.length && missing) {
      const t = heuristicTour({ ids, minutes }, ids[0], 1500);
      if (!t) errors.push('Tidak ditemukan satu pun rute lengkap yang mungkin dengan koneksi yang tersedia. Tambahkan koneksi.');
    }
    return { errors, warnings, stats: { present, missing, total: ids.length * (ids.length - 1) } };
  }

  /* ---------- Heuristik pembanding (BUKAN pembuktian optimal) ---------- */
  function heuristicTour(matrix, startId, budgetMs) {
    const ids = matrix.ids.filter((id) => id !== startId);
    const INF = 1e12;
    const d = (a, b) => { const v = matrix.minutes[a + '>' + b]; return v == null ? INF : v; };
    const cost = (r) => { let s = d(startId, r[0]); for (let i = 0; i < r.length - 1; i++) s += d(r[i], r[i + 1]); return s + d(r[r.length - 1], startId); };
    let seed = 12345;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const improve = (r) => {
      let c = cost(r), improved = true;
      while (improved) {
        improved = false;
        // Or-opt: pindahkan segmen 1–3 kota ke posisi lain
        for (let len = 1; len <= 3 && !improved; len++) {
          for (let i = 0; i + len <= r.length && !improved; i++) {
            const seg = r.slice(i, i + len);
            const rest = r.slice(0, i).concat(r.slice(i + len));
            for (let j = 0; j <= rest.length; j++) {
              if (j === i) continue;
              const cand = rest.slice(0, j).concat(seg, rest.slice(j));
              const cc = cost(cand);
              if (cc < c) { r = cand; c = cc; improved = true; break; }
            }
          }
        }
        // 2-opt (pembalikan segmen; dihitung ulang penuh karena matriks berarah)
        for (let i = 0; i < r.length - 1 && !improved; i++) {
          for (let j = i + 1; j < r.length; j++) {
            const cand = r.slice(0, i).concat(r.slice(i, j + 1).reverse(), r.slice(j + 1));
            const cc = cost(cand);
            if (cc < c) { r = cand; c = cc; improved = true; break; }
          }
        }
      }
      return { route: r, cost: c };
    };
    // Tetangga terdekat sebagai awal
    const nn = [];
    const left = new Set(ids);
    let cur = startId;
    while (left.size) {
      let best = null, bv = INF + 1;
      for (const id of left) { const v = d(cur, id); if (v < bv) { bv = v; best = id; } }
      nn.push(best); left.delete(best); cur = best;
    }
    let best = improve(nn);
    const t0 = Date.now();
    while (Date.now() - t0 < (budgetMs || 300)) {
      // perturbasi double-bridge lalu perbaiki
      const r = best.route.slice();
      const n = r.length;
      const p = [1 + Math.floor(rnd() * (n / 4)), 0, 0].map((x) => x);
      p[1] = p[0] + 1 + Math.floor(rnd() * (n / 4));
      p[2] = p[1] + 1 + Math.floor(rnd() * (n / 4));
      const cand = r.slice(0, p[0]).concat(r.slice(p[2]), r.slice(p[1], p[2]), r.slice(p[0], p[1]));
      const res = improve(cand);
      if (res.cost < best.cost) best = res;
    }
    if (best.cost >= INF) return null;
    return { route: best.route, travelMinutes: best.cost, totalMinutes: best.cost + STAY_MIN * matrix.ids.length };
  }

  return { STAY_MIN, MAX_LEG_MIN, formatHM, formatHMLong, leg, evaluateRoute, scoreRoute, rankEntries, parseCsv, matrixFromCsv, validateMatrix, matrixStats, heuristicTour, norm };
});
