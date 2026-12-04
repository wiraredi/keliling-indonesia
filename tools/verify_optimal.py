#!/usr/bin/env python3
"""
Verifikasi independen rute optimal Keliling Indonesia
=====================================================

Skrip ini TIDAK memakai kode solver aplikasi. Ia memformulasikan ulang masalahnya
sebagai Mixed Integer Linear Program (MILP) dan menyelesaikannya dengan solver HiGHS
(lewat SciPy), lalu membandingkan hasilnya dengan rute yang Anda masukkan.

Model: TSP asimetris (ATSP), formulasi Dantzig–Fulkerson–Johnson (DFJ)
  Variabel   x[i,j] = 1 jika perjalanan langsung dari kota i ke kota j dipakai
  Tujuan     min  Σ c[i,j] · x[i,j]                     (c = menit dari matriks CSV)
  Kendala    Σ_j x[i,j] = 1   untuk setiap i             (berangkat tepat sekali)
             Σ_i x[i,j] = 1   untuk setiap j             (tiba tepat sekali)
             Σ_{i,j ∈ S} x[i,j] ≤ |S| − 1                (tidak boleh ada subtur)
  Kendala subtur ditambahkan bertahap (cutting plane): selesaikan, cari subtur,
  tambahkan kendalanya, ulangi sampai solusi berupa satu tur utuh. Karena setiap
  iterasi adalah relaksasi dari masalah asli, tur utuh pertama yang ditemukan
  terbukti optimal.

Total waktu perjalanan = waktu tempuh optimal + 60 menit × jumlah ibu kota.
Waktu menginap sama untuk semua rute valid, jadi tidak memengaruhi urutan optimal.

Pemakaian:
  pip install scipy numpy
  python3 tools/verify_optimal.py
  python3 tools/verify_optimal.py --awal 73
  python3 tools/verify_optimal.py --rute "Bandung,Serang,Bandar Lampung,..."   (tanpa kota awal)
  python3 tools/verify_optimal.py --matriks data_saya.csv

Format CSV sama dengan impor aplikasi: kolom asal,tujuan,menit (id provinsi, mis. 31 = Jakarta).
"""
import argparse
import csv
import os
import sys
import time

try:
    import numpy as np
    from scipy.optimize import Bounds, LinearConstraint, milp
    from scipy.sparse import lil_matrix
except ImportError:
    sys.exit("Butuh SciPy ≥ 1.9 dan NumPy:  pip install scipy numpy")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAY = 60  # menit menginap per ibu kota

# Nama ibu kota per id provinsi, dibaca dari js/01-cities.js agar selalu sama dengan aplikasi
def _baca_nama():
    import re
    try:
        src = open(os.path.join(ROOT, "js", "01-cities.js"), encoding="utf-8").read()
        rows = re.findall(r"\[\s*'(\d+)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'", src)
        return {pid: kota for pid, _prov, kota in rows}
    except OSError:
        return {}


NAMA = _baca_nama()
ALIAS = {"jayawijaya": "95", "wamena": "95", "jayawijaya (wamena)": "95"}


def jam(m):
    return f"{m // 60} j {m % 60:02d} m"


def baca_matriks(path):
    c = {}
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            a, b, v = r["asal"].strip(), r["tujuan"].strip(), r["menit"].strip()
            if a and b and v and a != b:
                c[(a, b)] = int(float(v))
    ids = sorted({a for a, _ in c} | {b for _, b in c})
    return ids, c


def nilai_rute(c, awal, rute):
    """Hitung waktu tempuh rute (tanpa kota awal di daftar) + leg kembali. Periksa kelengkapan."""
    seq = [awal] + rute + [awal]
    total, legs = 0, []
    for a, b in zip(seq, seq[1:]):
        if (a, b) not in c:
            raise ValueError(f"Tidak ada koneksi {NAMA.get(a, a)} → {NAMA.get(b, b)}")
        total += c[(a, b)]
        legs.append((a, b, c[(a, b)]))
    return total, legs


def selesaikan_atsp(ids, c):
    n = len(ids)
    arcs = list(c.keys())
    k = {a: i for i, a in enumerate(arcs)}
    biaya = np.array([c[a] for a in arcs], dtype=float)
    pos = {v: i for i, v in enumerate(ids)}

    # Kendala derajat: keluar = 1, masuk = 1
    A = lil_matrix((2 * n, len(arcs)))
    for j, (a, b) in enumerate(arcs):
        A[pos[a], j] = 1
        A[n + pos[b], j] = 1
    kendala = [LinearConstraint(A.tocsr(), 1, 1)]

    potongan, iterasi, t0 = [], 0, time.time()
    while True:
        iterasi += 1
        semua = list(kendala)
        if potongan:
            B = lil_matrix((len(potongan), len(arcs)))
            for r, S in enumerate(potongan):
                for a in S:
                    for b in S:
                        if a != b and (a, b) in k:
                            B[r, k[(a, b)]] = 1
            semua.append(LinearConstraint(B.tocsr(), -np.inf, [len(S) - 1 for S in potongan]))
        hasil = milp(biaya, constraints=semua, integrality=np.ones(len(arcs)), bounds=Bounds(0, 1))
        if not hasil.success:
            sys.exit("Solver gagal: " + str(hasil.message))
        succ = {a: b for (a, b), v in zip(arcs, hasil.x) if v > 0.5}
        # cari siklus
        sisa, siklus = set(ids), []
        while sisa:
            s = next(iter(sisa)); cyc = [s]; sisa.discard(s); u = succ[s]
            while u != s:
                cyc.append(u); sisa.discard(u); u = succ[u]
            siklus.append(cyc)
        print(f"  iterasi {iterasi:2d}: batas bawah {round(hasil.fun):6d} menit, {len(siklus)} siklus")
        if len(siklus) == 1:
            return round(hasil.fun), siklus[0], len(potongan), time.time() - t0
        potongan.extend(siklus)


def main():
    ap = argparse.ArgumentParser(description="Verifikasi rute optimal Keliling Indonesia dengan MILP (HiGHS).")
    ap.add_argument("--matriks", default=os.path.join(ROOT, "simulated-matrix.csv"))
    ap.add_argument("--awal", default="31", help="id kota awal (default 31 = Jakarta)")
    ap.add_argument("--rute", help="rute untuk diperiksa: nama kota atau id, dipisah koma, TANPA kota awal")
    args = ap.parse_args()

    ids, c = baca_matriks(args.matriks)
    print(f"Matriks: {os.path.basename(args.matriks)} — {len(ids)} kota, {len(c)} arc berarah")
    print("Menyelesaikan ATSP dengan MILP (formulasi DFJ, solver HiGHS)…")
    opt, cyc, ncut, dt = selesaikan_atsp(ids, c)
    i = cyc.index(args.awal)
    rute_opt = cyc[i + 1:] + cyc[:i]
    cek, legs = nilai_rute(c, args.awal, rute_opt)
    assert cek == opt

    stay = STAY * len(ids)
    print(f"\nOPTIMUM TERBUKTI ({ncut} kendala subtur, {dt:.1f} dtk)")
    print(f"  Waktu tempuh optimal : {opt} menit = {jam(opt)}")
    print(f"  Menginap             : {stay} menit = {jam(stay)}")
    print(f"  Total waktu optimal  : {opt + stay} menit = {jam(opt + stay)}")
    print(f"\nRute optimal dari {NAMA.get(args.awal, args.awal)}:")
    for n_, (a, b, m) in enumerate(legs, 1):
        print(f"  {n_:2d}. {NAMA.get(a, a):>20} → {NAMA.get(b, b):<20} {m:5d} mnt")

    if args.rute:
        balik = {v.lower(): k_ for k_, v in NAMA.items()}
        balik.update(ALIAS)
        rute = []
        for t in [x.strip() for x in args.rute.split(",") if x.strip()]:
            rid = t if t in NAMA else balik.get(t.lower())
            if not rid:
                sys.exit(f"Kota tidak dikenal: {t}")
            rute.append(rid)
        hilang = set(ids) - {args.awal} - set(rute)
        dobel = {x for x in rute if rute.count(x) > 1}
        if hilang or dobel or args.awal in rute:
            sys.exit(f"Rute tidak valid. Hilang: {[NAMA[x] for x in hilang]}, dobel: {[NAMA[x] for x in dobel]}")
        t, _ = nilai_rute(c, args.awal, rute)
        print(f"\nRute yang diperiksa: tempuh {jam(t)}, total {jam(t + stay)}")
        print("  ✓ SAMA dengan optimum — rute ini optimal." if t == opt else f"  ✗ {jam(t - opt)} lebih lambat dari optimum.")


if __name__ == "__main__":
    main()
