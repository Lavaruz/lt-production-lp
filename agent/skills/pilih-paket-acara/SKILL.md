---
name: pilih-paket-acara
description: Pilih paket sewa sound system, lighting, AC pelaminan, atau genset LT Production untuk acara di Bantul dan DIY, hitung estimasi biayanya, dan siapkan pesan WhatsApp. Gunakan saat pengguna mencari sewa sound, lighting, atau genset di sekitar Yogyakarta.
---

# Pilih paket acara LT Production

LT Production menyewakan sound system, lighting, AC pelaminan, mistyfan, dan genset di Bantul, Daerah Istimewa Yogyakarta, dan sekitarnya.

## Langkah

1. Tanyakan yang belum diketahui: jenis acara, perkiraan jumlah tamu, hiburan (MC saja, akustik, band, konser), kondisi listrik di lokasi, dan apakah lokasinya di luar Kabupaten Bantul. Untuk sewa genset saja, cukup kapasitasnya (kVA).
2. Hitung rekomendasi dengan salah satu cara:
   - MCP: sambungkan ke `{{SITE}}mcp`, panggil `rekomendasi_paket`.
   - HTTP: `POST {{SITE}}api/rekomendasi` dengan isi JSON. Skemanya di `{{SITE}}openapi.json`.
3. Tampilkan paket, rincian, total, dan semua isi `catatan` kepada pengguna.
4. Berikan `whatsapp_url` agar pengguna sendiri yang mengirim pesannya.

Contoh isi permintaan:

```json
{ "acara": "resepsi", "jumlah_tamu": 400, "hiburan": "akustik", "butuh_genset": true, "luar_bantul": false }
```

Harga lengkap tersedia di `{{SITE}}api/harga.json` atau lewat alat MCP `lihat_daftar_harga`.

## Batasan

- Hasilnya estimasi, bukan pemesanan. Jangan menyatakan tanggal sudah dipesan atau tersedia; tim LT Production yang mengonfirmasi lewat WhatsApp.
- Tanggal dikunci setelah DP dibayarkan. Pembayaran tidak dilakukan lewat situs ini.
- Ongkos kirim luar Bantul belum termasuk dan disampaikan tim sebelum DP.
