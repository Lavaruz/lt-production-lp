# LT Production, Landing Page

Halaman konsultasi cepat untuk **LT Production**, penyedia sewa **sound system, lighting, dan genset** di Bantul, Daerah Istimewa Yogyakarta. Melayani pernikahan, lamaran, pengajian, rapat, gathering, gala dinner, semi-konser, hingga sewa genset satuan.

HTML, CSS, dan Vanilla JS, ditambah Worker kecil di Cloudflare untuk layanan agen AI (Markdown, MCP, A2A, API). Cara deploy dan daftar cek skor ada di [docs/deploy.md](docs/deploy.md).

## Isi halaman

**Beranda (`index.html`)**
1. Header: menu + tombol *Cek Ketersediaan*
2. Hero: identitas layanan + kartu kebutuhan yang membuka halaman simulasi
3. Daftar harga dua lapisan (tab Sound System, Lighting & Pendingin, Sewa Genset), dengan ilustrasi isi paket Lighting dan Pendukung Area Acara
4. Dokumentasi lapangan (foto asli dari `assets/gallery/`, dengan fallback ke Instagram & Google Maps)
5. Prosedur pemesanan, pertimbangan teknis, tanya jawab, dan lokasi basecamp

**Bantu Pilih Paket (`simulasi.html`)**: alur pertanyaan (acara, jumlah tamu, hiburan, kondisi listrik dan lokasi, tambahan), dengan rekomendasi paket, estimasi biaya, saran Paket B + genset ke Paket Silver, dan pesan WhatsApp terstruktur baru muncul di akhir. Beranda tidak menampilkan solusi tersebut.

**Halaman layanan (`sewa-sound-system.html`, `sewa-lighting.html`, `sewa-genset.html`)**: untuk pencarian lokal seperti "sewa genset Bantul". Dibuat saat build oleh `scripts/layanan.mjs`; harga dan lokasinya diambil dari `index.html`.

Tidak ada testimoni, portofolio, atau angka klaim karangan. Semua harga dan ketentuan mengikuti price list resmi.

## Struktur folder

```
index.html              Beranda (daftar harga statis, ramah SEO)
simulasi.html           Halaman Bantu Pilih Paket (alur pertanyaan, rekomendasi di akhir)
assets/css/tokens.css   Design token (warna, font, jarak)
assets/css/styles.css   Style semua komponen
assets/js/main.js       Tautan WhatsApp, tab harga, galeri
assets/js/katalog.js    Harga, aturan rekomendasi, pesan WhatsApp (dipakai halaman dan Worker)
assets/js/simulasi.js   Alur pertanyaan
assets/js/webmcp.js     Alat untuk agen AI di browser (WebMCP)
worker/                 Worker Cloudflare: Markdown, /mcp, /a2a, /api/rekomendasi
agent/skills/           Agent Skill yang diterbitkan di /.well-known/agent-skills/
scripts/build.mjs       Menyusun dist/ (Markdown, llms.txt, OpenAPI, berkas .well-known)
scripts/layanan.mjs     Teks dan templat halaman layanan (sewa sound, lighting, genset)
site.config.json        Alamat situs (siteUrl)
assets/gallery/         Foto dokumentasi asli (doc-01.webp … doc-06.webp) + README
assets/img/             Logo, favicon, gambar share
assets/img/lighting/    Ilustrasi perangkat lighting (background transparan)
assets/img/support/     Ilustrasi AC dan Mistyfan (background transparan)
docs/                   Riset brand dan design system
scripts/og-image.*      Pembuat gambar share (Open Graph)
tests/                  Cek harga HTML = katalog, rekomendasi, dan negosiasi Markdown
```

## Mengubah data

| Yang diubah | Di mana |
|---|---|
| Nomor WhatsApp | `WA_NUMBER` di `assets/js/katalog.js`, plus link `wa.me`, `tel:`, dan JSON-LD di HTML |
| Harga | Daftar harga dan JSON-LD di `index.html` **dan** objek `SOUND`, `LIGHTING`, `GENSET`, `AC_PRICE`, `MISTY_PRICE` di `assets/js/katalog.js`. Jalankan `npm test` untuk memastikan semuanya sama. |
| Teks halaman layanan | `scripts/layanan.mjs`. Halaman baru juga perlu ditambah di `sitemap.xml`, `worker/index.js`, dan `wrangler.jsonc` (`npm test` memeriksanya). |
| CSS atau JS | Naikkan angka `?v=` di `index.html`, `simulasi.html`, dan `404.html`, karena berkasnya di-cache setahun di Cloudflare |
| Foto dokumentasi | Taruh `doc-01.webp` … `doc-06.webp` di `assets/gallery/` (lihat `assets/gallery/README.md`) |
| Logo | `assets/img/logo-mark.svg` (header) dan `assets/img/logo.svg` (footer). Masih gambar ulang dari banner Google Maps; ganti dengan file logo asli bila ada. |

## Coba di komputer

```bash
npm install
npm run dev     # http://localhost:8787, sama seperti di Cloudflare
npm test
```

## Domain

Isi `siteUrl` di `site.config.json`. Build mengganti alamat GitHub Pages di HTML, `robots.txt`, dan `sitemap.xml` dengan alamat itu, jadi berkas sumber tidak perlu diubah.

Setelah mengubah teks gambar share, buat ulang gambarnya:

```bash
npm i -D playwright && npx playwright install chromium
node scripts/render-og-image.js
```
