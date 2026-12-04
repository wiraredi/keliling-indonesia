/*
 * Daftar ibu kota 38 provinsi Indonesia.
 * id = kode wilayah provinsi (2 digit) sesuai penomoran Kemendagri.
 * Koordinat dibulatkan; hanya dipakai untuk peta orientasi dan pembuatan Data simulasi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KICities = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const DATASET = {
    label: 'Daftar ibu kota provinsi (38 provinsi)',
    verifiedOn: '2026-12-03',
    sources: [
      { title: 'Kepmendagri No. 300.2.2-2138 Tahun 2025 tentang Pemberian dan Pemutakhiran Kode, Data Wilayah Administrasi Pemerintahan, dan Pulau (38 provinsi; acuan kode wilayah)', url: 'https://satudata.rejanglebongkab.go.id/dataset/b4beafc0-402f-43e9-a8e2-3c9eaa9e89eb/resource/9d826217-3e90-4210-9aa4-b79a5ed78499/download/ilovepdf_merged-39.pdf' },
      { title: 'UU No. 14 Tahun 2022 (Papua Selatan, ibu kota di Kab. Merauke), Pasal 6', url: 'https://peraturan.bpk.go.id/Details/217796' },
      { title: 'UU No. 15 Tahun 2022 (Papua Tengah, ibu kota di Kab. Nabire), Pasal 6', url: 'https://peraturan.bpk.go.id/Details/217798' },
      { title: 'UU No. 16 Tahun 2022 (Papua Pegunungan, ibu kota di Kab. Jayawijaya/Wamena), Pasal 6', url: 'https://peraturan.bpk.go.id/Details/217799' },
      { title: 'UU No. 29 Tahun 2022 (Papua Barat Daya, ibu kota di Kota Sorong), Pasal 6', url: 'https://peraturan.bpk.go.id/Details/232726' },
      { title: 'UU No. 8 Tahun 2022 (Kalimantan Selatan, ibu kota di Kota Banjarbaru), Pasal 4', url: 'https://peraturan.bpk.go.id/Details/202556' },
      { title: 'UU No. 2 Tahun 2024 tentang Provinsi Daerah Khusus Jakarta: berlaku saat Keppres pemindahan ibu kota negara ditetapkan (Pasal 73); sampai saat itu nama provinsi tetap DKI Jakarta', url: 'https://peraturan.bpk.go.id/Details/283616' },
      { title: 'Putusan MK No. 71/PUU-XXIV/2026 (12 Mei 2026): Jakarta tetap ibu kota negara sampai Keppres pemindahan diterbitkan (ANTARA)', url: 'https://www.antaranews.com/berita/5566460/putusan-uji-materiil-uu-ikn-tegaskan-jakarta-masih-ibu-kota-negara' },
      { title: 'UU No. 46 Tahun 1999 jo. perubahannya (Maluku Utara, ibu kota Sofifi)', url: 'https://peraturan.bpk.go.id/Search?keywords=46+tahun+1999' },
      { title: 'Sekretariat Kabinet: Pembentukan Tiga Provinsi Baru di Papua', url: 'https://setkab.go.id/pembentukan-tiga-provinsi-baru-di-papua/' }
    ]
  };

  // [id, provinsi, ibu kota, keterangan ibu kota, lat, lon]
  const RAW = [
    ['11', 'Aceh', 'Banda Aceh', '', 5.55, 95.32],
    ['12', 'Sumatera Utara', 'Medan', '', 3.59, 98.67],
    ['13', 'Sumatera Barat', 'Padang', '', -0.95, 100.35],
    ['14', 'Riau', 'Pekanbaru', '', 0.51, 101.45],
    ['15', 'Jambi', 'Jambi', '', -1.61, 103.61],
    ['16', 'Sumatera Selatan', 'Palembang', '', -2.98, 104.76],
    ['17', 'Bengkulu', 'Bengkulu', '', -3.8, 102.27],
    ['18', 'Lampung', 'Bandar Lampung', '', -5.43, 105.26],
    ['19', 'Kepulauan Bangka Belitung', 'Pangkalpinang', '', -2.13, 106.11],
    ['21', 'Kepulauan Riau', 'Tanjungpinang', '', 0.92, 104.45],
    ['31', 'DKI Jakarta', 'Jakarta', 'Pusat pemerintahan provinsi di Jakarta Pusat', -6.18, 106.83],
    ['32', 'Jawa Barat', 'Bandung', '', -6.91, 107.61],
    ['33', 'Jawa Tengah', 'Semarang', '', -6.97, 110.42],
    ['34', 'Daerah Istimewa Yogyakarta', 'Yogyakarta', '', -7.8, 110.36],
    ['35', 'Jawa Timur', 'Surabaya', '', -7.25, 112.75],
    ['36', 'Banten', 'Serang', '', -6.12, 106.15],
    ['51', 'Bali', 'Denpasar', '', -8.65, 115.22],
    ['52', 'Nusa Tenggara Barat', 'Mataram', '', -8.58, 116.12],
    ['53', 'Nusa Tenggara Timur', 'Kupang', '', -10.17, 123.61],
    ['61', 'Kalimantan Barat', 'Pontianak', '', -0.03, 109.33],
    ['62', 'Kalimantan Tengah', 'Palangka Raya', '', -2.21, 113.92],
    ['63', 'Kalimantan Selatan', 'Banjarbaru', '', -3.44, 114.83],
    ['64', 'Kalimantan Timur', 'Samarinda', '', -0.5, 117.15],
    ['65', 'Kalimantan Utara', 'Tanjung Selor', '', 2.84, 117.37],
    ['71', 'Sulawesi Utara', 'Manado', '', 1.47, 124.84],
    ['72', 'Sulawesi Tengah', 'Palu', '', -0.9, 119.87],
    ['73', 'Sulawesi Selatan', 'Makassar', '', -5.15, 119.43],
    ['74', 'Sulawesi Tenggara', 'Kendari', '', -3.97, 122.51],
    ['75', 'Gorontalo', 'Gorontalo', '', 0.54, 123.06],
    ['76', 'Sulawesi Barat', 'Mamuju', '', -2.68, 118.89],
    ['81', 'Maluku', 'Ambon', '', -3.7, 128.18],
    ['82', 'Maluku Utara', 'Sofifi', '', 0.74, 127.56],
    ['91', 'Papua', 'Jayapura', '', -2.53, 140.72],
    ['92', 'Papua Barat', 'Manokwari', '', -0.86, 134.08],
    ['93', 'Papua Selatan', 'Merauke', 'Kab. Merauke', -8.49, 140.4],
    ['94', 'Papua Tengah', 'Nabire', 'Kab. Nabire', -3.37, 135.5],
    ['95', 'Papua Pegunungan', 'Wamena', 'Kab. Jayawijaya', -4.1, 138.94],
    ['96', 'Papua Barat Daya', 'Sorong', '', -0.88, 131.26]
  ];

  const CITIES = RAW.map(([id, province, city, note, lat, lon]) => ({ id, province, city, note, lat, lon }));
  const BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]));

  return { DATASET, CITIES, BY_ID, DEFAULT_START: '31' };
});
