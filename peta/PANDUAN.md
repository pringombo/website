# Panduan Peta Jalur Pringombo

Halaman peta: `https://pringombo.github.io/website/peta/`
Alamat untuk QR (jangan diubah, sudah tercetak di papan):
- Jalan kaki: `https://pringombo.github.io/website/q/jalan/`
- Motor trail: `https://pringombo.github.io/website/q/motor/`

Semua perubahan dilakukan lewat GitHub (organisasi `pringombo`, repo `website`) → buka file → ikon pensil ✏️ → ubah → **Commit changes**. Halaman akan berubah dalam 1–2 menit.

## 1. Mengubah teks dan kontak
Buka `peta/data/config.js`. Ubah tulisan di antara tanda kutip `"..."`.
Tulisan yang diawali `[` berarti belum diisi dan tampil berwarna kuning.

- **Titik tengah peta:** isi `pusat: [-7.xxxx, 110.xxxx]` dari share location di Pringombo.
- **Setelah zona disepakati warga:** ganti `status: "draf"` menjadi `status: "disepakati"`.

## 2. Menggambar atau mengubah jalur dan zona
1. Buka **geojson.io** di laptop.
2. Menu **Open → File**, pilih `jalan.geojson` atau `motor.geojson` (unduh dulu dari folder `peta/data/`).
3. Gambar: garis untuk jalur, kotak/poligon untuk zona, titik untuk tanda.
4. Klik gambar → isi tabel **properties**:

| Nama kolom | Isi | Contoh |
|---|---|---|
| `jenis` | `jalur`, `larangan`, `rawan`, `titik`, `papan`, `mulai`, `tanjakan` (garis motor), `main` (titik mulai tanjakan) | `rawan` |
| `nama` | Nama singkat | `Tikungan dekat kebun` |
| `catatan` | Keterangan | `Licin saat hujan` |
| `alasan` | Untuk zona larangan | `Kebun kopi` / `Rawan longsor` / `Permukiman` |
| `status` | `draf` atau `disepakati` | `disepakati` |
| `no` | Nomor percabangan / nomor tanjakan (opsional) | `3` |

5. Menu **Save → GeoJSON**, lalu unggah ke `peta/data/` di GitHub dengan nama file yang **sama persis** (Add file → Upload files).

Garis/zona `draf` tampil putus-putus. Yang `disepakati` tampil utuh.

## Motor trail
- Data di `peta/data/motor.geojson`: titik `main` (tempat main hill climb) dengan nomor `no`. Kalau nanti ada rekaman jalur, bisa ditambah garis `tanjakan` (digambar dari bawah ke atas, panah otomatis).
- Aturan dan nama komunitas ada di `config.js` bagian `motor`.
- Tab motor bisa disembunyikan dengan `tampilMotor: false`.

## 3. Gambar peta untuk tanpa sinyal (opsional)
Simpan screenshot peta sebagai `peta/img/peta-jalan.jpg` dan `peta/img/peta-motor.jpg`. Tombol "Unduh gambar peta" akan muncul otomatis.

## 4. Kalau mengubah file aplikasi
Jika mengubah `app.js`, `style.css`, atau `index.html`, naikkan angka `VERSI` di `sw.js` (misal `peta-v1` → `peta-v2`) supaya HP pengunjung mendapat versi baru.

## Penting
- Jangan menandai zona sebagai `disepakati` sebelum ada kesepakatan dengan Pak Dukuh, kelompok tani, dan komunitas trail.
- Peta ini bukan pengganti arahan warga dan peringatan resmi BMKG/BPBD.
