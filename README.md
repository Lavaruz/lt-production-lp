# LT Production, Landing Page

Halaman konsultasi cepat untuk **LT Production**, penyedia sewa **sound system, lighting, dan genset** di Bantul, Daerah Istimewa Yogyakarta. Melayani pernikahan, lamaran, pengajian, rapat, gathering, gala dinner, semi-konser, hingga sewa genset satuan.

Website statis murni (HTML + CSS + Vanilla JS), tanpa proses build. Di-deploy lewat GitHub Pages: `https://lavaruz.github.io/lt-production-lp/`.

## Isi halaman

**Beranda (`index.html`)**
1. Header: menu + tombol *Cek Ketersediaan*
2. Hero: identitas layanan + kartu kebutuhan yang membuka halaman simulasi
3. Daftar harga dua lapisan (tab Sound System, Lighting & Pendingin, Sewa Genset), dengan ilustrasi isi paket Lighting dan Pendukung Area Acara
4. Dokumentasi lapangan (foto asli dari `assets/gallery/`, dengan fallback ke Instagram & Google Maps)
5. Prosedur pemesanan, pertimbangan teknis, tanya jawab, dan lokasi basecamp

**Bantu Pilih Paket (`simulasi.html`)**: alur pertanyaan (acara, jumlah tamu, hiburan, kondisi listrik dan lokasi, tambahan), dengan rekomendasi paket, estimasi biaya, saran Paket B + genset ke Paket Silver, dan pesan WhatsApp terstruktur baru muncul di akhir. Beranda tidak menampilkan solusi tersebut.

Tidak ada testimoni, portofolio, atau angka klaim karangan. Semua harga dan ketentuan mengikuti price list resmi.

## Struktur folder

```
index.html              Beranda (daftar harga statis, ramah SEO)
simulasi.html           Halaman Bantu Pilih Paket (alur pertanyaan, rekomendasi di akhir)
assets/css/tokens.css   Design token (warna, font, jarak)
assets/css/styles.css   Style semua komponen
assets/js/main.js       Tautan WhatsApp, tab harga, galeri
assets/js/simulasi.js   Alur pertanyaan dan perhitungan estimasi
assets/gallery/         Foto dokumentasi asli (doc-01.webp … doc-06.webp) + README
assets/img/             Logo, favicon, gambar share
assets/img/lighting/    Ilustrasi perangkat lighting (background transparan)
assets/img/support/     Ilustrasi AC dan Mistyfan (background transparan)
docs/                   Riset brand dan design system
scripts/                Pembuat gambar share (Open Graph)
```

## Mengubah data

| Yang diubah | Di mana |
|---|---|
| Nomor WhatsApp | `WA_NUMBER` di `assets/js/main.js`, plus link `tel:` dan JSON-LD di `index.html` |
| Harga | Daftar harga di `index.html` **dan** objek `SOUND`, `LIGHTING`, `GENSET`, `AC_PRICE`, `MISTY_PRICE` di `assets/js/simulasi.js`. Keduanya harus sama. |
| Foto dokumentasi | Taruh `doc-01.webp` … `doc-06.webp` di `assets/gallery/` (lihat `assets/gallery/README.md`) |
| Logo | `assets/img/logo-mark.svg` (header) dan `assets/img/logo.svg` (footer). Masih gambar ulang dari banner Google Maps; ganti dengan file logo asli bila ada. |

## Coba di komputer

```bash
python3 -m http.server 8000
# atau
npx serve .
```

## Domain

Bila memakai domain sendiri, ganti `https://lavaruz.github.io/lt-production-lp/` di `index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt`, dan `sitemap.xml`.

Setelah mengubah teks gambar share, buat ulang gambarnya:

```bash
npm i -D playwright && npx playwright install chromium
node scripts/render-og-image.js
```
