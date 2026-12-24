# Deploy ke Cloudflare dan cek skor

Situs ini memerlukan Cloudflare Workers. GitHub Pages tidak bisa mengirim header `Link`, versi Markdown, atau menjalankan `/mcp`, jadi sebagian cek isitagentready.com pasti gagal di sana. Fitur Markdown bawaan Cloudflare (paket Pro) tidak dibutuhkan karena Worker di repo ini yang mengerjakannya.

## Deploy pertama

1. Tambahkan domain ke akun Cloudflare, lalu arahkan nameserver domain (di Hostinger) ke nameserver dari Cloudflare.
2. Pastikan alamat di `site.config.json` benar:
   ```json
   { "siteUrl": "https://ltproduction.id" }
   ```
   Deploy sengaja gagal bila ini masih kosong, supaya canonical dan sitemap tidak salah alamat.
3. Di dashboard Cloudflare: **Workers & Pages → Create → Import a repository**, pilih repo ini. Build command dikosongkan, deploy command `npx wrangler deploy`. Setelah itu setiap push ke `main` otomatis terbit. Alternatif dari komputer: `npx wrangler login`, lalu `npm run deploy`.
4. Domain dipasang otomatis dari `routes` di `wrangler.jsonc`, asalkan domain sudah berstatus **Active** di Cloudflare. Bila domain berganti, ubah juga di sana.

## Setelan domain di Cloudflare

- **DNS-AID** (cek "DNS for AI Discovery"). Tambahkan record di **DNS → Records**:

  | Type | Name | Priority | Target | Value |
  |---|---|---|---|---|
  | SVCB | `_index._agents` | 1 | `ltproduction.id` | `alpn="h2,h3"` |

- **DNSSEC**: aktifkan di **DNS → Settings**. Disarankan untuk DNS-AID, tidak wajib.
- **AI bot**: pastikan pemblokiran bot AI dan robots.txt terkelola milik Cloudflare **nonaktif**. Kalau aktif, Cloudflare dapat menolak bot AI atau mengubah `robots.txt` di repo ini.
- **Bot Fight Mode**: nonaktifkan bila pemindai mendapat halaman tantangan (403).

## Setelah terbit

1. Pindai domain di <https://isitagentready.com/> dan <https://pagespeed.web.dev/>.
2. Daftarkan domain di [Google Search Console](https://search.google.com/search-console) dan kirim `sitemap.xml`.
3. Matikan GitHub Pages (**Settings → Pages**) supaya tidak ada dua salinan situs di Google.

## Yang dicek isitagentready.com

| Cek | Dipenuhi oleh |
|---|---|
| robots.txt, aturan bot AI, Content Signals | `robots.txt` |
| Sitemap | `sitemap.xml` |
| Header Link | `worker/links.js` |
| Markdown | `worker/index.js`, isi dari `scripts/build.mjs` |
| API Catalog | `/.well-known/api-catalog`, API di `/api/` |
| MCP Server Card | `/.well-known/mcp/server-card.json`, server di `/mcp` |
| A2A Agent Card | `/.well-known/agent-card.json`, agen di `/a2a` |
| Agent Skills | `agent/skills/` |
| WebMCP | `assets/js/webmcp.js` |
| Search for Agents (hanya informasi) | `/.well-known/search?q=`, `worker/cari.js` |
| ARD | `/.well-known/ai-catalog.json` |
| DNS-AID | Record DNS di atas, perlu domain sendiri |

Sengaja tidak dibuat (akan tetap tampil "fail" atau netral di hasil pindai, tetapi di luar skor):

- **OAuth, Protected Resource, auth.md**: situs ini tidak punya login. Menurut dokumentasi pemindai, ketiganya tidak masuk skor persentase. Memasang metadata palsu akan menyesatkan agen.
- **Personal Agent Protocol**: hanya informasi, tidak masuk skor.
- **Web Bot Auth**: untuk situs yang mengirim bot. Hanya informasi, tidak masuk skor.
- **Commerce (x402, MPP, UCP, ACP)**: untuk pembayaran oleh agen. Pindaian 24 Desember 2026 menandai situs ini "not a commerce site", jadi tidak dinilai.

Selain persentase, pemindai memberi level 0 sampai 5. Tanpa login atau Web Bot Auth, situs ini diperkirakan berhenti di level 4, karena level 5 mensyaratkan salah satunya.

Kebijakan di `robots.txt`: bot AI boleh membaca situs dan memakainya untuk menjawab (`ai-input=yes`), tetapi tidak untuk melatih model (`ai-train=no`). Nilainya boleh diganti tanpa memengaruhi cek.
