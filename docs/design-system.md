# Design System — LT Production

Arah: *Swiss-grid editorial / technical specification sheet*. Halaman harus terasa seperti katalog teknis rumah produksi, bukan template SaaS. Semua nilai tersedia sebagai CSS variable di `assets/css/tokens.css`.

## Prinsip

1. **Struktur dari garis, bukan dari bayangan.** Pemisah memakai garis tipis `1px`. Tidak ada drop shadow, gradien, atau glassmorphism.
2. **Satu aksen, dipakai disiplin.** Deep Brass hanya untuk tombol aksi utama, indikator aktif, dan penanda penting (mis. "Termasuk Genset").
3. **Angka rata kolom.** Harga, watt, kVA, dan label teknis memakai monospace dengan `tabular-nums`.
4. **Asimetris.** Grid 12 kolom di desktop: judul section 3/8, hero 7/4, simulasi 7/5, prosedur 7/4.
5. **Ramah HP.** Didesain mulai 360px. Tabel genset menjadi daftar, simulasi punya ringkasan mini yang menempel di bawah layar.
6. **Tanpa emoji dan tanpa grid ikon-dalam-lingkaran.**

## Warna

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--c-bg` | `#F6F5F1` | Latar utama (warm alabaster) |
| `--c-surface` | `#FFFFFF` | Kartu harga, input terpilih |
| `--c-surface-2` | `#ECEAE3` | Section selang-seling |
| `--c-ink-block` | `#161614` | Panel ringkasan estimasi, footer |
| `--c-text` | `#1A1A18` | Teks utama |
| `--c-muted` | `#57564F` | Teks sekunder |
| `--c-line` | `#DDDAD0` | Garis hairline |
| `--c-accent` | `#A65E1E` | Aksen Deep Brass (tombol utama, indikator aktif) |
| `--c-accent-hover` | `#8A4C16` | Hover tombol utama |
| `--c-accent-on-dark` | `#D9965A` | Teks aksen kecil di atas blok gelap |

Kontras (WCAG AA): putih di `#A65E1E` ±4,9:1; `#A65E1E` di `#F6F5F1` ±4,5:1; `#D9965A` di `#161614` ±7,3:1; `#57564F` di `#F6F5F1` ±6,8:1.

Logo asli (LT merah, PRO emas) tetap dipakai apa adanya sebagai identitas brand, terpisah dari aksen UI.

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

- **Tombol** `.btn-primary` (brass), `.btn-ghost` (garis gelap), `.btn-dark` (garis di footer). Sudut 2px, tinggi minimal 40–48px.
- **Router hero** `.router`: daftar bernomor berbatas garis, memilih preset simulasi.
- **Opsi simulasi** `.opt`: baris radio berbatas garis, terpilih ditandai garis aksen kiri.
- **Kartu paket** `.plan`: baris spesifikasi 3 kolom + `<details>` rincian perangkat.
- **Tabel genset** `.genset-table`: tabel di desktop, daftar 2 kolom di HP.
- **FAQ** `<details>` bawaan browser, tanpa JavaScript.

## Aksesibilitas

- Tab harga memakai pola ARIA tablist (panah kiri/kanan, Home/End). Tanpa JavaScript semua panel tampil.
- Ringkasan estimasi memakai `aria-live` agar perubahan dibacakan.
- Fokus keyboard terlihat (outline brass), menghormati `prefers-reduced-motion`.
