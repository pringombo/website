// ================================================================
//  PENGATURAN PETA PRINGOMBO
//  Ubah isi di antara tanda kutip "..." saja. Jangan hapus koma.
//  Teks yang diawali "[" adalah isian yang BELUM diisi dan akan
//  tampil dengan warna kuning di halaman.
// ================================================================
window.PETA_CONFIG = {
  // Status peta: "draf" = belum disepakati warga (muncul spanduk peringatan)
  //              "disepakati" = sudah disepakati (spanduk hilang)
  status: "disepakati",
  tanggalDiperbarui: "27 November 2026",

  // Titik tengah peta [lintang, bujur]. Isi dari share location di Pringombo.
  // Selama masih null, peta menampilkan seluruh data atau wilayah Gunungkidul.
  pusat: [-7.8280, 110.6479], // dari titik Google Maps 23 Nov 2026 (perkiraan tengah, cek lagi)
  zoom: 15,

  // Kontak darurat (112 = nomor darurat nasional)
  kontak: [
    { nama: "Darurat nasional", nomor: "112" },
    { nama: "Pusdalops BPBD DIY (bencana)", nomor: "(0274) 555585" },
    { nama: "BPBD Gunungkidul", nomor: "[NOMOR BPBD GUNUNGKIDUL]" },
    { nama: "Puskesmas Nglipar II (Jl. Nglipar–Ngawen, Natah)", nomor: "[NOMOR PUSKESMAS]" },
    { nama: "Pak Dukuh Pringombo", nomor: "[NOMOR PAK DUKUH]" },
  ],

  // Tampilkan tab Motor Trail? (true / false)
  tampilMotor: true,

  // ---------------- JALUR JALAN KAKI (tracking) ----------------
  jalan: {
    nama: "Jalur Puncak Sumilir",
    jarak: "± 330 m dari jalan ke Puncak Sumilir (perkiraan dari peta)",
    waktu: "± 10–15 menit naik (perkiraan dari peta)",
    kesulitan: "Mudah–sedang (perkiraan): tangga dan tanjakan pendek, naik ± 50 m",
    sinyal: "[BAGIAN MANA YANG ADA / TIDAK ADA SINYAL]",
    fasilitas: "[PARKIR, TOILET, WARUNG, SUMBER AIR]",
    aturanLokal: [
      "Di sekitar puncak ada area makam/ziarah (menurut peta). Jaga sikap dan berpakaian sopan.",
      "[ATURAN DARI WARGA, contoh: lapor ke Pak Dukuh sebelum naik]",
    ],
  },

  // ---------------- JALUR MOTOR TRAIL ----------------
  motor: {
    komunitas: "TrialHore Indonesia",
    // Kontak komunitas (sudah diizinkan yang bersangkutan, 27 Nov 2026)
    kontakKomunitas: { nama: "Mas Budi", peran: "Ketua TrialHore Indonesia", nomor: "0813-9357-9637" },
    aturanLokal: [
      "Jalur di Pringombo hanya dipakai saat musim kemarau. Saat musim hujan jalur tidak bisa dilewati.",
      "Hindari lahan produktif: sawah dan lahan pertanian yang sedang ditanami. Cari jalur yang aman.",
      "Jangan sampai merugikan warga.",
    ],
    laporKerusakan: "[CARA LAPOR KERUSAKAN JALAN/LAHAN, contoh: WA Pak Dukuh]",
  },
};
