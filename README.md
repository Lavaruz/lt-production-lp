# LT Production, Landing Page

Halaman konsultasi cepat untuk **LT Production**, penyedia sewa **sound system, lighting, dan genset** di Bantul, Daerah Istimewa Yogyakarta. Melayani pernikahan, lamaran, pengajian, rapat, gathering, gala dinner, semi-konser, hingga sewa genset satuan.

Website statis murni (HTML + CSS + Vanilla JS), tanpa proses build. Di-deploy lewat GitHub Pages: `https://lavaruz.github.io/lt-production-lp/`.

## Isi halaman

1. Header: menu + tombol *Cek Ketersediaan*
2. Hero: identitas layanan + direktori kebutuhan cepat (memilih preset simulasi)
3. Simulasi kebutuhan & estimasi biaya (3 langkah, ringkasan langsung, saran Paket B + genset vs Paket Silver, pesan WhatsApp terstruktur)
4. Daftar harga dua lapisan (tab Sound System, Lighting & Pendingin, Sewa Genset)
5. Dokumentasi lapangan (foto asli dari `assets/gallery/`, dengan fallback ke Instagram & Google Maps)
6. Prosedur pemesanan & pertimbangan teknis
7. Tanya jawab + lokasi basecamp

Tidak ada testimoni, portofolio, atau angka klaim karangan. Semua harga dan ketentuan mengikuti price list resmi.

## Struktur folder

```
index.html              Halaman utama (daftar harga statis, ramah SEO)
assets/css/tokens.css   Design token (warna, font, jarak)
assets/css/styles.css   Style semua komponen
assets/js/main.js       Tautan WhatsApp, simulasi, tab harga, galeri
assets/gallery/         Foto dokumentasi asli (doc-01.webp … doc-06.webp) + README
assets/img/             Logo, favicon, gambar share
assets/img/lighting/    Ilustrasi perangkat lighting (background transparan)
docs/                   Riset brand dan design system
scripts/                Pembuat gambar share (Open Graph)
```

## Mengubah data

| Yang diubah | Di mana |
|---|---|
| Nomor WhatsApp | `WA_NUMBER` di `assets/js/main.js`, plus link `tel:` dan JSON-LD di `index.html` |
| Harga | Daftar harga di `index.html` **dan** objek `SOUND`, `LIGHTING`, `GENSET`, `AC_PRICE`, `MISTY_PRICE` di `assets/js/main.js`. Keduanya harus sama. |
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
