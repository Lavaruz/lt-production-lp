import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { cari, hasilMarkdown } from "../worker/cari.js";
import { LAYANAN, halamanLayanan } from "../scripts/layanan.mjs";
import { wantsMarkdown } from "../worker/accept.js";

const katalog = createRequire(import.meta.url)("../assets/js/katalog.js");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("harga di index.html sama dengan katalog", () => {
  const harga = katalog.daftarHarga();
  const items = [...harga.sound_system, ...harga.lighting, ...harga.pendingin, ...harga.genset];
  const pesan = [...html.matchAll(/data-wa-item="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(pesan.length, items.length);
  for (const it of items) {
    const p = pesan.find((x) => x.startsWith(`${it.nama} (`));
    assert.ok(p, `${it.nama} tidak ada di index.html`);
    assert.match(p, new RegExp(`\\(${katalog.rupiah(it.harga)}\\b(?!\\.)`), it.nama);
  }
  // Harga yang tampil ke pengunjung, sesuai urutan kartu.
  const tampil = [...html.matchAll(/(?:class="price mono"|data-label="Tarif")>(Rp [\d.]+)</g)].map((m) => m[1]);
  assert.deepEqual(tampil, items.map((it) => katalog.rupiah(it.harga)));
});

test("harga JSON-LD sama dengan katalog", () => {
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const harga = katalog.daftarHarga();
  const semua = new Map([...harga.sound_system, ...harga.lighting, ...harga.pendingin, ...harga.genset].map((i) => [i.nama, i.harga]));
  for (const o of ld.makesOffer) assert.equal(Number(o.price), semua.get(o.name.replace(" (8 jam)", "")), o.name);
});

test("rekomendasi menghitung paket dan total", () => {
  const b = katalog.rekomendasi({ acara: "resepsi", jumlah_tamu: 400, hiburan: "akustik" });
  assert.equal(b.paket, "Sound System Paket B");
  assert.equal(b.total, 1300000 + 750000);
  assert.match(b.catatan[0], /Rp 450\.000 ke Paket Silver/);
  const gold = katalog.rekomendasi({ acara: "resepsi", jumlah_tamu: 700, hiburan: "band", lighting: "gold", ac_pelaminan: 2 });
  assert.equal(gold.total, 3500000 + 5000000 + 2 * 850000);
  assert.equal(katalog.rekomendasi({ acara: "genset", kapasitas_genset_kva: 40 }).total, 2400000);
});

test("rekomendasi menolak masukan yang salah", () => {
  for (const input of [null, {}, { acara: "resepsi" }, { acara: "genset" }, { acara: "x" },
    { acara: "resepsi", jumlah_tamu: "400", hiburan: "band" }, { acara: "genset", kapasitas_genset_kva: 11 },
    { acara: "resepsi", jumlah_tamu: 1, hiburan: "mc", constructor: 1 }]) {
    assert.throws(() => katalog.rekomendasi(input));
  }
});

test("Markdown hanya untuk klien yang memintanya", () => {
  assert.equal(wantsMarkdown("text/markdown"), true);
  assert.equal(wantsMarkdown("text/markdown, text/html;q=0.9, */*;q=0.1"), true);
  assert.equal(wantsMarkdown("text/html,application/xhtml+xml,*/*;q=0.8"), false);
  assert.equal(wantsMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(wantsMarkdown("text/markdown;q=0"), false);
  assert.equal(wantsMarkdown("*/*"), false);
  assert.equal(wantsMarkdown(null), false);
});

test("pencarian mengurutkan bagian yang cocok", () => {
  const b = [{ judul: "Lokasi", url: "u", isi: "Bantul" }, { judul: "Sewa Genset", url: "u", isi: "genset 10 kVA Rp 750.000" }];
  assert.equal(cari(b, "berapa harga genset?")[0].judul, "Sewa Genset");
  assert.deepEqual(cari(b, "zzz"), []);
  assert.match(hasilMarkdown("zzz", []), /^# Search results\n/);
});

test("halaman layanan lengkap, harganya sama dengan katalog, dan terdaftar", () => {
  const baca = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const harga = katalog.daftarHarga();
  const isi = { sound: harga.sound_system, lighting: [...harga.lighting, ...harga.pendingin], genset: harga.genset };
  for (const l of LAYANAN) {
    const hal = halamanLayanan(l, html, "https://contoh.id/", katalog);
    const pesan = [...hal.matchAll(/data-wa-item="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(pesan.length, isi[l.panel].length, l.file);
    for (const it of isi[l.panel]) assert.ok(pesan.some((p) => p.startsWith(`${it.nama} (${katalog.rupiah(it.harga)}`)), it.nama);
    assert.ok(hal.includes(`<strong>${katalog.rupiah(Math.min(...isi[l.panel].filter((i) => i.nama !== "Mistyfan").map((i) => i.harga)))}</strong>`), l.file);
    JSON.parse(hal.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal((hal.match(/<div\b/g) || []).length, (hal.match(/<\/div>/g) || []).length, l.file);
    for (const p of ["sitemap.xml", "worker/index.js", "wrangler.jsonc"]) assert.ok(baca(p).includes(`/${l.file}.html`), `${l.file} belum ada di ${p}`);
  }
});
