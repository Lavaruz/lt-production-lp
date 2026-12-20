# Galeri Dokumentasi Lapangan

Folder ini berisi foto asli dokumentasi LT Production untuk bagian **Dokumentasi Lapangan** di halaman utama.

Selama folder ini belum berisi foto, halaman otomatis menampilkan kartu akses ke Instagram `@ltproduction313` dan galeri foto Google Maps basecamp. Tidak ada gambar rusak atau foto stok.

## Cara menambahkan foto

1. Simpan foto asli dari Instagram `@ltproduction313` atau galeri Google Maps basecamp (unduh atau tangkapan layar resolusi penuh). Jangan memakai tautan langsung ke CDN Instagram karena alamatnya cepat kedaluwarsa.
2. Potong ke rasio **4:3** (disarankan 1200 × 900 px) dan simpan sebagai **WebP** (kualitas 75–82, idealnya di bawah 200 KB). Contoh dengan `cwebp`:
   ```bash
   cwebp -q 80 -resize 1200 900 foto-asli.jpg -o doc-01.webp
   ```
   Atau gunakan [squoosh.app](https://squoosh.app) di browser.
3. Beri nama berurutan dan taruh di folder ini:
   ```
   assets/gallery/doc-01.webp
   assets/gallery/doc-02.webp
   ...
   assets/gallery/doc-06.webp
   ```
4. Commit dan push. Foto langsung tampil tanpa mengubah HTML. Slot yang filenya belum ada tidak ditampilkan, jadi 1 sampai 6 foto sama-sama aman.

## Keterangan foto

Keterangan tiap foto ditulis di `captions.json` di folder ini, dengan nama file sebagai kunci. Foto yang keterangannya masih kosong tampil tanpa teks, jadi tidak ada keterangan kembar atau karangan.

```json
{
  "doc-01.webp": "Paket Silver (5.000W) + Lighting Minimalis, Resepsi tenda, Bantul",
  "doc-02.webp": "Mixer digital Midas M32 dan monitor panggung, Gathering kantor"
}
```

Isi dengan apa yang benar-benar terlihat di foto: nama paket, jenis acara, dan area. Contoh di atas hanya format. Jangan mencantumkan nama klien atau pasangan tanpa izin.
