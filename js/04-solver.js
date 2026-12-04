/*
 * 04 · SOLVER EKSAK TSP ASIMETRIS (branch-and-bound)
 * --------------------------------------------------
 * Tujuan: menemukan urutan kunjungan dengan total waktu tempuh terkecil DAN membuktikannya.
 *
 * Gagasan utama
 *   1. Batas bawah (lower bound) dari Assignment Problem (AP):
 *      pilih tepat satu "leg keluar" dan satu "leg masuk" untuk setiap kota dengan biaya minimum
 *      (diselesaikan dengan metode Hungaria, fungsi assignment()). Hasilnya bisa berupa beberapa
 *      siklus kecil (subtur), sehingga nilainya ≤ tur terbaik → batas bawah yang sah.
 *   2. Jika solusi AP sudah satu tur utuh → tur itu layak dan optimal untuk cabang tersebut.
 *   3. Jika ada subtur → bercabang (gaya Carpaneto–Toth): pilih subtur terkecil, lalu buat cabang
 *      yang masing-masing MELARANG satu leg subtur itu (dan mewajibkan leg-leg sebelumnya).
 *   4. Cabang dipangkas bila batas bawahnya ≥ tur terbaik yang sudah ditemukan (incumbent).
 *   5. Pencarian selesai ketika tidak ada cabang tersisa → incumbent terbukti optimal
 *      (batas bawah global = nilai tur terbaik).
 *
 *   Incumbent awal dibuat dengan "patching" Karp (menggabungkan subtur AP) + perbaikan lokal or-opt.
 *
 * Masukan  solveATSP(ids, minutes, opts)
 *   ids      : daftar id kota, mis. ['11','12',…]
 *   minutes  : objek { "A>B": menit } ; pasangan yang tidak ada = tidak terhubung
 *   opts     : { startId, timeLimitMs }
 * Keluaran { status: 'optimal' | 'limit' | 'infeasible', travelMinutes, route, lowerBound, nodes, ms }
 *   route    : urutan kota TANPA kota awal (kota awal di depan & kembali ke sana tersirat)
 *
 * File ini dipakai dua cara: dimuat biasa (window.KISolver) atau sebagai Web Worker
 * (new Worker('js/04-solver.js')) agar perhitungan tidak membekukan layar.
 * Hasilnya diverifikasi independen dengan MILP: lihat tools/verify_optimal.py.
 */
'use strict';

const INF = 1e9;

/* Hungarian O(n^3) dengan potensial (e-maxx). C: Float64Array n*n. Mengembalikan {cost, p}
 * dengan p[i] = kolom yang ditugaskan ke baris i. */
function assignment(C, n) {
  const u = new Float64Array(n + 1), v = new Float64Array(n + 1);
  const p = new Int32Array(n + 1), way = new Int32Array(n + 1);
  const minv = new Float64Array(n + 1);
  const used = new Uint8Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    minv.fill(Infinity); used.fill(0);
    do {
      used[j0] = 1;
      const i0 = p[j0];
      let delta = Infinity, j1 = 0;
      const row = (i0 - 1) * n;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = C[row + j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const ans = new Int32Array(n);
  let cost = 0;
  for (let j = 1; j <= n; j++) { ans[p[j] - 1] = j - 1; }
  for (let i = 0; i < n; i++) cost += C[i * n + ans[i]];
  return { cost, succ: ans };
}

function cyclesOf(succ, n) {
  const seen = new Uint8Array(n), cycles = [];
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    const cyc = [];
    let x = s;
    while (!seen[x]) { seen[x] = 1; cyc.push(x); x = succ[x]; }
    cycles.push(cyc);
  }
  return cycles;
}

/* Perbaikan lokal untuk tur berarah (or-opt tanpa pembalikan) agar incumbent awal kuat. */
function localSearch(D, n, tour) {
  const cost = (t) => { let s = 0; for (let i = 0; i < n; i++) s += D[t[i] * n + t[(i + 1) % n]]; return s; };
  let best = tour.slice(), bc = cost(best), improved = true;
  while (improved) {
    improved = false;
    for (let len = 1; len <= 3 && !improved; len++) {
      for (let i = 0; i < n && !improved; i++) {
        const seg = [];
        for (let k = 0; k < len; k++) seg.push(best[(i + k) % n]);
        const rest = [];
        for (let k = len; k < n; k++) rest.push(best[(i + k) % n]);
        for (let j = 1; j < rest.length; j++) {
          const cand = rest.slice(0, j).concat(seg, rest.slice(j));
          const cc = cost(cand);
          if (cc < bc) { best = cand; bc = cc; improved = true; break; }
        }
      }
    }
  }
  return { tour: best, cost: bc };
}

/* Patching Karp: gabungkan subtur hasil AP menjadi satu tur (heuristik incumbent). */
function patch(D, n, succ) {
  const s = Int32Array.from(succ);
  let cycles = cyclesOf(s, n);
  while (cycles.length > 1) {
    cycles.sort((a, b) => b.length - a.length);
    const A = cycles[0], B = cycles[1];
    let best = Infinity, bi = -1, bj = -1;
    for (const i of A) for (const j of B) {
      const delta = D[i * n + s[j]] + D[j * n + s[i]] - D[i * n + s[i]] - D[j * n + s[j]];
      if (delta < best) { best = delta; bi = i; bj = j; }
    }
    const si = s[bi]; s[bi] = s[bj]; s[bj] = si;
    cycles = cyclesOf(s, n);
  }
  const tour = [0];
  for (let x = s[0]; x !== 0; x = s[x]) tour.push(x);
  return tour;
}

/*
 * ids: daftar id kota, minutes: { "A>B": menit } (pasangan yang tidak ada = tidak terhubung).
 * opts: { startId, timeLimitMs, initialRoute (tanpa kota awal), initialTravel }
 */
function solveATSP(ids, minutes, opts) {
  opts = opts || {};
  const t0 = Date.now();
  const n = ids.length;
  const limit = opts.timeLimitMs || 30000;
  const D = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = i === j ? null : minutes[ids[i] + '>' + ids[j]];
    D[i * n + j] = v == null ? INF : v;
  }

  // Incumbent awal
  let bestCost = Infinity, bestTour = null;
  const consider = (tour) => {
    let c = 0;
    for (let i = 0; i < n; i++) c += D[tour[i] * n + tour[(i + 1) % n]];
    if (c < INF && c < bestCost) { bestCost = c; bestTour = tour.slice(); }
  };
  if (opts.initialRoute && opts.startId) {
    const idx = Object.fromEntries(ids.map((id, i) => [id, i]));
    const t = [idx[opts.startId], ...opts.initialRoute.map((id) => idx[id])];
    if (t.length === n && t.every((x) => x != null)) consider(localSearch(D, n, t).tour);
  }

  const root = assignment(D, n);
  if (root.cost >= INF) return { status: 'infeasible', ms: Date.now() - t0 };
  consider(localSearch(D, n, patch(D, n, root.succ)).tour);
  const rootBound = root.cost;

  // Simpul: { excl: [[i,j]...], incl: [[i,j]...], bound, succ }
  let nodes = 0, timedOut = false;
  // Pencarian best-first sederhana (heap biner berdasarkan bound) agar batas bawah global terukur.
  const heap = [];
  const push = (x) => { heap.push(x); let k = heap.length - 1; while (k > 0) { const pk = (k - 1) >> 1; if (heap[pk].bound <= heap[k].bound) break; [heap[pk], heap[k]] = [heap[k], heap[pk]]; k = pk; } };
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l].bound < heap[m].bound) m = l; if (r < heap.length && heap[r].bound < heap[m].bound) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };

  const C = new Float64Array(n * n);
  const evalNode = (excl, incl) => {
    C.set(D);
    for (const [i, j] of excl) C[i * n + j] = INF;
    // arc wajib: kosongkan baris i dan kolom j selain (i,j)
    const nextOf = new Int32Array(n).fill(-1), prevOf = new Int32Array(n).fill(-1);
    for (const [i, j] of incl) {
      for (let k = 0; k < n; k++) { if (k !== j) C[i * n + k] = INF; if (k !== i) C[k * n + j] = INF; }
      nextOf[i] = j; prevOf[j] = i;
    }
    // cegah rantai wajib menutup diri menjadi subtur
    for (const [i] of incl) {
      if (prevOf[i] !== -1) continue; // bukan awal rantai
      let end = i, len = 1;
      while (nextOf[end] !== -1) { end = nextOf[end]; len++; }
      if (len < n) C[end * n + i] = INF;
    }
    const a = assignment(C, n);
    return { bound: a.cost, succ: a.succ };
  };

  push({ excl: [], incl: [], bound: rootBound, succ: root.succ });
  let globalLB = rootBound;
  while (heap.length) {
    if (Date.now() - t0 > limit) { timedOut = true; break; }
    const node = pop();
    globalLB = Math.max(globalLB, node.bound);
    if (node.bound >= bestCost - 1e-9) { heap.length = 0; globalLB = bestCost; break; }
    nodes++;
    const cycles = cyclesOf(node.succ, n);
    if (cycles.length === 1) { // solusi AP sudah berupa tur → layak & optimal untuk simpul ini
      consider(cycles[0]);
      continue;
    }
    // incumbent dari patching sesekali
    if (nodes % 25 === 0) consider(localSearch(D, n, patch(D, n, node.succ)).tour);
    // pilih subtur dengan jumlah arc bebas paling sedikit
    const inclSet = new Set(node.incl.map(([i, j]) => i * n + j));
    let bestCyc = null, bestFree = Infinity;
    for (const cyc of cycles) {
      const free = cyc.filter((x) => !inclSet.has(x * n + node.succ[x])).length;
      if (free < bestFree) { bestFree = free; bestCyc = cyc; }
    }
    const arcs = bestCyc.map((x) => [x, node.succ[x]]).filter(([i, j]) => !inclSet.has(i * n + j));
    const inclAcc = node.incl.slice();
    for (const arc of arcs) {
      const excl = node.excl.concat([arc]);
      const r = evalNode(excl, inclAcc);
      if (r.bound < bestCost - 1e-9 && r.bound < INF) push({ excl, incl: inclAcc.slice(), bound: r.bound, succ: r.succ });
      inclAcc.push(arc);
    }
  }
  if (!heap.length && !timedOut) globalLB = bestCost;

  if (!bestTour) return { status: timedOut ? 'limit' : 'infeasible', lowerBound: globalLB, nodes, ms: Date.now() - t0 };
  // putar agar diawali kota awal
  let tour = bestTour;
  if (opts.startId) {
    const s = ids.indexOf(opts.startId);
    const k = tour.indexOf(s);
    tour = tour.slice(k).concat(tour.slice(0, k));
  }
  const routeIds = tour.map((i) => ids[i]);
  return {
    status: timedOut ? 'limit' : 'optimal',
    travelMinutes: Math.round(bestCost),
    route: opts.startId ? routeIds.slice(1) : routeIds,
    lowerBound: Math.round(globalLB),
    rootBound: Math.round(rootBound),
    nodes,
    ms: Date.now() - t0
  };
}


/* ---------- ekspor ---------- */
self.KISolver = { solveATSP, assignment };

/* Saat dijalankan sebagai Web Worker: terima {ids, minutes, opts}, kirim balik hasilnya. */
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = (e) => {
    const d = e.data;
    try { self.postMessage(solveATSP(d.ids, d.minutes, d.opts)); }
    catch (err) { self.postMessage({ status: 'error', error: String(err && err.message || err) }); }
  };
}
