/* Peta skematis Indonesia (garis pantai sangat disederhanakan; hanya untuk orientasi). */
(function (root) {
  const W = 640, H = 260, LON0 = 94.5, LON1 = 141.5, LAT0 = 7.2, LAT1 = -11.4;
  const px = (lon) => ((lon - LON0) / (LON1 - LON0)) * W;
  const py = (lat) => ((LAT0 - lat) / (LAT0 - LAT1)) * H;
  const ISLANDS = [
    [[95.2,5.6],[97.5,5.2],[98.7,4.0],[100.4,2.3],[101.4,1.7],[103.0,0.5],[103.8,-1.0],[104.6,-1.9],[106.0,-3.2],[105.8,-5.8],[104.6,-5.9],[102.3,-4.0],[100.9,-2.2],[100.3,-1.0],[99.0,0.3],[98.3,1.8],[97.0,3.0],[95.3,4.8]],
    [[105.2,-6.8],[106.0,-5.9],[106.8,-6.0],[108.3,-6.3],[110.4,-6.9],[111.5,-6.6],[112.6,-6.9],[114.4,-7.8],[114.4,-8.6],[112.5,-8.4],[110.5,-8.1],[108.5,-7.8],[106.5,-7.4],[105.4,-7.0]],
    [[114.5,-8.1],[115.2,-8.1],[115.7,-8.4],[115.2,-8.8],[114.6,-8.4]],
    [[116.0,-8.3],[116.7,-8.3],[117.5,-8.4],[119.0,-8.3],[119.0,-8.8],[117.0,-9.0],[116.0,-8.9]],
    [[119.8,-8.4],[121.5,-8.6],[123.0,-8.3],[122.8,-8.7],[120.5,-8.9],[119.8,-8.8]],
    [[119.0,-9.4],[120.8,-9.6],[120.4,-10.2],[119.2,-9.8]],
    [[123.5,-10.3],[124.5,-9.6],[125.8,-8.6],[127.2,-8.4],[126.0,-9.2],[124.3,-10.2],[123.7,-10.4]],
    [[109.0,1.5],[109.6,2.0],[111.0,1.7],[113.0,3.2],[115.0,5.0],[116.5,6.8],[117.7,6.0],[119.0,5.0],[118.0,4.3],[117.6,3.0],[118.0,1.0],[117.5,0.0],[117.0,-1.0],[116.5,-2.5],[116.0,-3.6],[114.6,-4.1],[113.0,-3.1],[111.0,-3.0],[110.2,-2.8],[110.0,-1.5],[109.0,-0.5],[109.0,0.5]],
    [[119.4,-5.6],[120.4,-5.6],[120.4,-3.0],[121.0,-2.6],[121.4,-4.6],[122.8,-5.4],[122.5,-4.0],[123.2,-3.8],[122.0,-3.0],[121.3,-1.8],[123.3,-1.0],[121.6,-0.9],[121.2,-0.3],[122.5,0.4],[124.0,0.4],[125.2,1.5],[124.8,1.7],[123.2,0.9],[120.6,1.0],[120.1,0.5],[119.8,-0.6],[119.2,-1.8],[118.8,-2.8],[119.2,-3.5],[119.5,-4.4]],
    [[127.6,2.2],[128.2,1.6],[127.9,0.8],[128.7,1.1],[128.2,0.4],[128.9,0.1],[127.9,-0.6],[127.4,0.4],[127.5,1.3]],
    [[128.0,-2.9],[129.5,-2.8],[130.9,-3.4],[130.0,-3.5],[128.4,-3.5]],
    [[126.0,-3.1],[127.2,-3.2],[126.8,-3.8],[126.1,-3.6]],
    [[130.9,-0.9],[132.0,-0.4],[134.1,-0.8],[135.0,-3.3],[136.0,-2.3],[137.8,-1.5],[140.7,-2.4],[141.5,-2.7],[141.5,-9.1],[141.0,-9.1],[139.0,-8.1],[138.0,-7.5],[138.4,-6.6],[137.5,-5.0],[135.0,-4.4],[133.6,-3.8],[132.8,-4.1],[132.1,-2.9],[133.2,-2.4],[131.9,-1.6],[131.0,-1.4]],
    [[105.2,-1.6],[106.0,-1.6],[106.8,-2.9],[106.0,-3.0],[105.6,-2.2]]
  ];
  const PENINSULA = [[100.3,7.2],[101.0,7.2],[102.3,6.1],[103.4,4.5],[103.4,2.6],[104.3,1.4],[103.5,1.3],[101.3,2.8],[100.4,4.5]];
  const poly = (pts, dx, dy) => 'M' + pts.map(([lo, la]) => (px(lo) + (dx || 0)).toFixed(1) + ',' + (py(la) + (dy || 0)).toFixed(1)).join('L') + 'Z';

  /* Wilayah (dari digit pertama kode provinsi) — warna dipakai di peta dan daftar. */
  const REGIONS = [
    { key: 'sum', name: 'Sumatra', color: '#2a9d8f', test: (id) => id[0] === '1' || id[0] === '2' },
    { key: 'jaw', name: 'Jawa', color: '#e76f51', test: (id) => id[0] === '3' },
    { key: 'nus', name: 'Bali & Nusa Tenggara', color: '#c9a227', test: (id) => id[0] === '5' },
    { key: 'kal', name: 'Kalimantan', color: '#3d8b37', test: (id) => id[0] === '6' },
    { key: 'sul', name: 'Sulawesi', color: '#7b5ea7', test: (id) => id[0] === '7' },
    { key: 'mal', name: 'Maluku', color: '#d1495b', test: (id) => id[0] === '8' },
    { key: 'pap', name: 'Papua', color: '#1d70a2', test: (id) => id[0] === '9' }
  ];
  const regionOf = (id) => REGIONS.find((r) => r.test(String(id))) || REGIONS[0];

  /* Warna leg menurut durasi (menit). */
  const HEAT = [
    { max: 240, color: '#1b9aaa', label: '≤ 4 j' },
    { max: 420, color: '#e0b100', label: '4–7 j' },
    { max: 600, color: '#f28c28', label: '7–10 j' },
    { max: Infinity, color: '#d64933', label: '> 10 j' }
  ];
  const heatColor = (m) => (m == null ? '#9aa9ad' : HEAT.find((h) => m <= h.max).color);

  let uid = 0;
  const f1 = (v) => (+v).toFixed(1), f2 = (v) => (+v).toFixed(2);
  /* opts: { cities, byId, startId, visited:Set, routes:[{seq, color, dash, width, closed, legMinutes, heat}],
   *         changed:Set("A>B"), lastId, interactive, labels, scale }
   * scale = tingkat zoom; ukuran titik, garis, dan huruf dibagi scale agar tetap sama besar di layar. */
  function render(opts) {
    const { cities, byId, startId } = opts;
    const S = Math.max(1, opts.scale || 1);
    const visited = opts.visited || new Set();
    const changed = opts.changed || new Set();
    const showAll = opts.labels || S >= 1.8;
    const D = Math.pow(S, 0.45) / S; // titik kota sedikit membesar saat zoom agar mudah diketuk
    const id = 'm' + (++uid);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peta skematis rute" class="kimap">';
    s += '<defs><linearGradient id="' + id + 'sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7eef3"/><stop offset="1" stop-color="#b8dde6"/></linearGradient>';
    s += '<linearGradient id="' + id + 'land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1e4"/><stop offset="1" stop-color="#e3dcc4"/></linearGradient>';
    const cols = new Set(HEAT.map((h) => h.color).concat(['#9aa9ad'], (opts.routes || []).map((r) => r.color)));
    const mk = {};
    Array.from(cols).forEach((c, i) => { mk[c] = id + 'a' + i; s += '<marker id="' + mk[c] + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0L10,5L0,10z" fill="' + c + '"/></marker>'; });
    s += '</defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'sea)"/>';
    for (let la = 5; la >= -10; la -= 5) s += '<line x1="0" x2="' + W + '" y1="' + f1(py(la)) + '" y2="' + f1(py(la)) + '" stroke="#ffffff" stroke-opacity=".35" stroke-width="' + f2(0.6 / S) + '"/>';
    const sx = 1.5 / S, sy = 2.1 / S;
    s += '<path d="' + poly(PENINSULA, sx, sy) + '" fill="#8fb9c4" opacity=".45"/><path d="' + poly(PENINSULA) + '" fill="#ebe7d8" stroke="#cfc6a8" stroke-width="' + f2(0.6 / S) + '"/>';
    ISLANDS.forEach((p) => { s += '<path d="' + poly(p, sx, sy) + '" fill="#7fb0bd" opacity=".5"/>'; });
    ISLANDS.forEach((p) => { s += '<path d="' + poly(p) + '" fill="url(#' + id + 'land)" stroke="#c9bd94" stroke-width="' + f2(0.7 / S) + '" stroke-linejoin="round"/>'; });
    (opts.routes || []).forEach((r) => {
      const w = (r.width || 2.2) / S;
      for (let k = 0; k < r.seq.length - 1; k++) {
        const a = byId[r.seq[k]], b = byId[r.seq[k + 1]];
        if (!a || !b) continue;
        const isReturn = r.closed && k === r.seq.length - 2;
        const col = r.heat ? heatColor(r.legMinutes ? r.legMinutes[k] : null) : r.color;
        const x1 = px(a.lon), y1 = py(a.lat), x2 = px(b.lon), y2 = py(b.lat);
        // sedikit melengkung agar leg bolak-balik tidak bertumpuk
        const mx = (x1 + x2) / 2 - (y2 - y1) * 0.08, my = (y1 + y2) / 2 + (x2 - x1) * 0.08;
        const d = 'M' + f1(x1) + ',' + f1(y1) + 'Q' + f1(mx) + ',' + f1(my) + ' ' + f1(x2) + ',' + f1(y2);
        const key = r.seq[k] + '>' + r.seq[k + 1];
        if (changed.has(key)) s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + f2(w + 5 / S) + '" stroke-opacity=".9" stroke-linecap="round" class="glow"/>';
        s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f2(w) + '" stroke-linecap="round" stroke-opacity=".92"' + (isReturn || r.dash ? ' stroke-dasharray="' + f2(5 / S) + ' ' + f2(4 / S) + '"' : '') + ' marker-end="url(#' + mk[col] + ')"/>';
      }
    });
    const labels = [];
    cities.forEach((c) => {
      const x = px(c.lon), y = py(c.lat);
      const reg = regionOf(c.id).color;
      if (c.id === startId) {
        const h = 7 * D;
        s += '<rect x="' + f2(x - h) + '" y="' + f2(y - h) + '" width="' + f2(2 * h) + '" height="' + f2(2 * h) + '" rx="' + f2(2 / S) + '" transform="rotate(45 ' + f1(x) + ' ' + f1(y) + ')" fill="#f28c28" stroke="#fff" stroke-width="' + f2(2 / S) + '"><title>' + c.city + ' (awal)</title></rect>';
      } else {
        const on = visited.has(c.id);
        if (c.id === opts.lastId) s += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f2(9 * D) + '" fill="none" stroke="' + reg + '" stroke-width="' + f2(2 / S) + '" class="pulse"/>';
        s += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f2((on ? 4.8 : 4.2) * D) + '" fill="' + (on ? reg : '#fff') + '" stroke="' + (on ? '#fff' : reg) + '" stroke-width="' + f2((on ? 1.4 : 1.8) / S) + '"><title>' + c.city + '</title></circle>';
      }
      if (showAll && c.id !== startId && c.id !== opts.lastId) labels.push('<text x="' + f2(x + 6 * D + 3 / S) + '" y="' + f2(y + 6 / S) + '" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="' + f2(18 / S) + '" font-weight="600" fill="#22383d" stroke="#fff" stroke-width="' + f2(3.6 / S) + '" stroke-opacity=".85" paint-order="stroke" pointer-events="none">' + c.city + '</text>');
    });
    s += labels.join('');
    if (opts.interactive) cities.forEach((c) => {
      s += '<circle cx="' + f1(px(c.lon)) + '" cy="' + f1(py(c.lat)) + '" r="' + f2(13 * D) + '" fill="transparent" data-city="' + c.id + '" style="cursor:pointer"><title>' + c.city + ' — ' + c.province + '</title></circle>';
    });
    const lab = (cid, color) => {
      const c = byId[cid]; if (!c) return;
      const x = px(c.lon), y = py(c.lat) + (S > 1.01 ? 26 : 17) / S;
      s += '<text x="' + f2(x) + '" y="' + f2(y) + '" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="' + f2((S > 1.01 ? 19 : 11) / S) + '" font-weight="800" fill="' + color + '" stroke="#fff" stroke-width="' + f2(3 / S) + '" paint-order="stroke" pointer-events="none">' + c.city + '</text>';
    };
    if (startId) lab(startId, '#8a4a0b');
    if (opts.lastId && opts.lastId !== startId) lab(opts.lastId, '#17252a');
    s += '</svg>';
    return s;
  }

  /* ---------- Zoom & geser ----------
   * createZoom(el, { render: (scale) => svgString, regions: true })
   * Tombol + / − / ⟲, cubit dua jari, geser satu jari saat diperbesar, Ctrl/pinch-trackpad + roda,
   * dan chip wilayah. Ketukan biasa (mis. pada kota) tetap diteruskan sebagai klik.
   */
  const MAXK = 8;
  const ZREGIONS = [
    { key: 'all', name: 'Seluruh' },
    { key: 'sum', name: 'Sumatra', ids: (id) => id[0] === '1' || id[0] === '2' },
    { key: 'jaw', name: 'Jawa–Nusa Tenggara', ids: (id) => id[0] === '3' || id[0] === '5' },
    { key: 'kal', name: 'Kalimantan', ids: (id) => id[0] === '6' },
    { key: 'sul', name: 'Sulawesi', ids: (id) => id[0] === '7' },
    { key: 'tim', name: 'Maluku–Papua', ids: (id) => id[0] === '8' || id[0] === '9' }
  ];
  function createZoom(host, cfg) {
    const st = { k: 1, cx: W / 2, cy: H / 2 };
    host.classList.add('zoomable');
    host.innerHTML = '<div class="zsvg"></div><div class="zctl" role="group" aria-label="Zoom peta">' +
      '<button type="button" data-z="in" aria-label="Perbesar peta">+</button>' +
      '<button type="button" data-z="out" aria-label="Perkecil peta">−</button>' +
      '<button type="button" data-z="reset" aria-label="Tampilkan seluruh peta">⟲</button></div>' +
      '<div class="zlevel" aria-hidden="true"></div>' +
      (cfg.regions ? '<div class="zregs" role="group" aria-label="Perbesar ke wilayah">' + ZREGIONS.map((r) => '<button type="button" data-zr="' + r.key + '" aria-pressed="' + (r.key === 'all') + '">' + r.name + '</button>').join('') + '</div>' : '');
    const box = host.querySelector('.zsvg');
    const lvl = host.querySelector('.zlevel');
    let renderedK = 0, crispT = null, activeReg = 'all';
    const vb = () => {
      const w = W / st.k, h = H / st.k;
      st.cx = Math.min(Math.max(st.cx, w / 2), W - w / 2);
      st.cy = Math.min(Math.max(st.cy, h / 2), H - h / 2);
      return [st.cx - w / 2, st.cy - h / 2, w, h];
    };
    const applyVB = () => {
      const svg = box.querySelector('svg'); if (!svg) return;
      svg.setAttribute('viewBox', vb().map((v) => v.toFixed(2)).join(' '));
      box.style.touchAction = st.k > 1.01 ? 'none' : 'pan-y';
      lvl.textContent = st.k > 1.01 ? (Math.round(st.k * 10) / 10).toLocaleString('id-ID') + '×' : '';
      host.querySelector('[data-z="out"]').disabled = st.k <= 1.01;
      host.querySelector('[data-z="reset"]').disabled = st.k <= 1.01;
      host.querySelector('[data-z="in"]').disabled = st.k >= MAXK - 0.01;
    };
    const draw = () => { renderedK = st.k; box.innerHTML = cfg.render(st.k); applyVB(); };
    const crisp = () => { clearTimeout(crispT); crispT = setTimeout(() => { if (Math.abs(renderedK - st.k) > 0.01) draw(); }, 140); };
    const setRegBtn = (key) => { activeReg = key; host.querySelectorAll('[data-zr]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zr === key))); };
    const zoomAt = (k2, mx, my) => { // jaga titik peta (mx,my) tetap di posisi layarnya
      k2 = Math.min(MAXK, Math.max(1, k2));
      const [x0, y0, w0, h0] = vb();
      const fx = (mx - x0) / w0, fy = (my - y0) / h0;
      st.k = k2;
      const w = W / k2, h = H / k2;
      st.cx = mx - fx * w + w / 2; st.cy = my - fy * h + h / 2;
      applyVB(); crisp();
    };
    const toMap = (clientX, clientY) => {
      const r = box.getBoundingClientRect(), [x0, y0, w0, h0] = vb();
      return [x0 + (clientX - r.left) / r.width * w0, y0 + (clientY - r.top) / r.height * h0];
    };
    const smooth = (k2, cx2, cy2) => { // animasi singkat
      const k1 = st.k, x1 = st.cx, y1 = st.cy, t0 = performance.now();
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = (t) => {
        const u = reduce ? 1 : Math.min(1, (t - t0) / 260), e = 1 - Math.pow(1 - u, 3);
        st.k = k1 + (k2 - k1) * e; st.cx = x1 + (cx2 - x1) * e; st.cy = y1 + (cy2 - y1) * e;
        applyVB();
        if (u < 1) requestAnimationFrame(step); else draw();
      };
      requestAnimationFrame(step);
    };
    host.querySelector('.zctl').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-z]'); if (!b) return;
      if (b.dataset.z === 'reset') { setRegBtn('all'); smooth(1, W / 2, H / 2); return; }
      setRegBtn('');
      smooth(Math.min(MAXK, Math.max(1, b.dataset.z === 'in' ? st.k * 1.8 : st.k / 1.8)), st.cx, st.cy);
    });
    const regs = host.querySelector('.zregs');
    if (regs) regs.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-zr]'); if (!b) return;
      const r = ZREGIONS.find((x) => x.key === b.dataset.zr);
      setRegBtn(r.key);
      if (!r.ids) { smooth(1, W / 2, H / 2); return; }
      const pts = (cfg.cities || []).filter((c) => r.ids(String(c.id))).map((c) => [px(c.lon), py(c.lat)]);
      if (!pts.length) return;
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const bw = Math.max(...xs) - Math.min(...xs) + 70, bh = Math.max(...ys) - Math.min(...ys) + 50;
      const k2 = Math.min(MAXK, Math.max(1, Math.min(W / bw, H / bh)));
      smooth(k2, (Math.max(...xs) + Math.min(...xs)) / 2 + 12, (Math.max(...ys) + Math.min(...ys)) / 2);
    });
    // gestur sentuh / mouse
    const ptrs = new Map();
    let g = null, suppressClick = false;
    const onMove = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!g) return;
      const P = Array.from(ptrs.values());
      if (g.type === 'pinch' && P.length >= 2) {
        const d = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y);
        const mxc = (P[0].x + P[1].x) / 2, myc = (P[0].y + P[1].y) / 2;
        // jangkar: titik peta di tengah awal cubitan mengikuti tengah jari
        st.k = Math.min(MAXK, Math.max(1, g.k0 * d / g.d0));
        const r = box.getBoundingClientRect(), w = W / st.k, h = H / st.k;
        st.cx = g.mx - ((mxc - r.left) / r.width) * w + w / 2;
        st.cy = g.my - ((myc - r.top) / r.height) * h + h / 2;
        g.moved = true; applyVB(); setRegBtn('');
        e.preventDefault();
      } else if (g.type === 'pan') {
        const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
        if (!g.moved && Math.hypot(dx, dy) < 6) return;
        if (st.k <= 1.01) return; // pada 1× biarkan halaman bergulir
        g.moved = true;
        const r = box.getBoundingClientRect();
        st.cx = g.cx0 - dx / r.width * (W / st.k);
        st.cy = g.cy0 - dy / r.height * (H / st.k);
        applyVB(); e.preventDefault();
      }
    };
    const onUp = (e) => {
      ptrs.delete(e.pointerId);
      if (g && g.moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 60); }
      if (ptrs.size === 0) { if (g && g.moved) crisp(); g = null; window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); }
      else if (ptrs.size === 1 && g && g.type === 'pinch') { const p = Array.from(ptrs.values())[0]; g = { type: 'pan', x0: p.x, y0: p.y, cx0: st.cx, cy0: st.cy, moved: true }; }
    };
    box.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
        g = { type: 'pan', x0: e.clientX, y0: e.clientY, cx0: st.cx, cy0: st.cy, moved: false };
      } else if (ptrs.size === 2) {
        const P = Array.from(ptrs.values());
        const [mx, my] = toMap((P[0].x + P[1].x) / 2, (P[0].y + P[1].y) / 2);
        g = { type: 'pinch', d0: Math.max(10, Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y)), k0: st.k, mx, my, moved: false };
      }
    });
    box.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);
    box.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey && st.k <= 1.01) return; // gulir halaman biasa
      e.preventDefault();
      const [mx, my] = toMap(e.clientX, e.clientY);
      setRegBtn('');
      zoomAt(st.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), mx, my);
    }, { passive: false });
    box.addEventListener('dblclick', (e) => { if (e.target.closest('[data-city]')) return; const [mx, my] = toMap(e.clientX, e.clientY); setRegBtn(''); zoomAt(st.k * 2, mx, my); });
    draw();
    return { draw, get scale() { return st.k; }, svgBox: box };
  }

  root.KIMap = { render, createZoom, REGIONS, regionOf, HEAT, heatColor };
})(typeof self !== 'undefined' ? self : this);
