# Design System — LT Production

Arah: *Swiss-grid editorial / technical specification sheet*. Halaman harus terasa seperti katalog teknis rumah produksi, bukan template SaaS. Semua nilai tersedia sebagai CSS variable di `assets/css/tokens.css`.

## Prinsip

1. **Struktur dari garis, bukan dari bayangan.** Pemisah memakai garis tipis `1px`. Tidak ada drop shadow, gradien, atau glassmorphism.
2. **Merah dan emas dari logo, dipakai terukur.** Merah untuk aksi dan penanda aktif, emas hanya di blok hitam. Sisanya netral.
3. **Angka rata kolom.** Harga, watt, kVA, dan label teknis memakai monospace dengan `tabular-nums`.
4. **Asimetris.** Grid 12 kolom di desktop: judul section 3/8, hero 7/4, simulasi 7/5, prosedur 7/4.
5. **Ramah HP.** Didesain mulai 360px. Tabel genset menjadi daftar, simulasi punya ringkasan mini yang menempel di bawah layar.
6. **Tanpa emoji dan tanpa grid ikon-dalam-lingkaran.**

## Warna

Warna aksen diambil dari logo: **merah LT**, **emas PRO**, dan **hitam**. Proporsi sasaran: ±60% netral terang, ±30% hitam (header, ringkasan estimasi, footer), ±10% merah dan emas.

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--c-bg` | `#F6F5F1` | Latar utama (warm alabaster) |
| `--c-surface` | `#FFFFFF` | Kartu harga, input terpilih |
| `--c-surface-2` | `#ECEAE3` | Section selang-seling |
| `--c-ink-block` | `#0E0E10` | Hitam logo: header, panel ringkasan, footer |
| `--c-text` | `#1A1A18` | Teks utama |
| `--c-muted` | `#57564F` | Teks sekunder |
| `--c-line` | `#DDDAD0` | Garis hairline |
| `--c-accent` | `#D62A1E` | Merah LT: tombol utama, indikator aktif, garis penanda |
| `--c-accent-hover` | `#B01F15` | Hover tombol utama |
| `--c-accent-text` | `#B01F15` | Merah untuk teks kecil di latar terang |
| `--c-gold` | `#D4A72C` | Emas PRO: label, total, dan angka penting, **hanya di atas blok hitam** |
| `--c-gold-soft` | `#F6EBC8` | Isi kotak saran (teks gelap di atasnya) |

Aturan pakai:

- Merah untuk aksi dan penanda: tombol utama, pilihan aktif, tab aktif, garis tipis di bawah header dan di atas panel ringkasan/footer, tanda pendek di indeks section.
- Emas bukan warna teks di latar terang. Di blok hitam dipakai untuk label, total estimasi, jam layanan; di latar terang hanya sebagai isi lembut (kotak saran).
- Teks merah kecil di latar terang memakai `--c-accent-text`, bukan `--c-accent`.

Kontras (WCAG AA): putih di `#D62A1E` 5,0:1; `#B01F15` di `#F6F5F1` 6,3:1; `#D4A72C` di `#0E0E10` 8,6:1; `#F6F5F1` di `#0E0E10` 17,7:1; `#B4B4BD` di `#0E0E10` 9,0:1; `#57564F` di `#F6F5F1` 6,8:1.

## Tipografi

- **Plus Jakarta Sans** 400–700 untuk heading dan UI. Judul besar `letter-spacing: -0.02em`.
- **IBM Plex Mono** 400–600 untuk harga, kapasitas, nomor langkah, dan label section, dengan `font-variant-numeric: tabular-nums`.

| Token | Ukuran |
|---|---|
| `--fs-display` | clamp(2rem, 3.4vw + 1rem, 3.5rem) |
| `--fs-h2` | clamp(1.625rem, 1.6vw + 1rem, 2.375rem) |
| `--fs-h3` | 1.125rem |
| `--fs-body` | 1rem |

## Komponen

- **Tombol** `.btn-primary` (merah), `.btn-ghost` (garis gelap), `.btn-dark` (garis di footer). Sudut 2px, tinggi minimal 40–48px.
- **Router hero** `.router`: daftar bernomor berbatas garis, memilih preset simulasi.
- **Opsi simulasi** `.opt`: baris radio berbatas garis, terpilih ditandai garis aksen kiri.
- **Kartu paket** `.plan`: baris spesifikasi 3 kolom + `<details>` rincian perangkat.
- **Tabel genset** `.genset-table`: tabel di desktop, daftar 2 kolom di HP.
- **FAQ** `<details>` bawaan browser, tanpa JavaScript.

## Aksesibilitas

- Tab harga memakai pola ARIA tablist (panah kiri/kanan, Home/End). Tanpa JavaScript semua panel tampil.
- Ringkasan estimasi memakai `aria-live` agar perubahan dibacakan.
- Fokus keyboard terlihat (outline merah), menghormati `prefers-reduced-motion`.
