/** Pencarian sederhana untuk agen AI: mencocokkan kata kunci dengan bagian-bagian halaman. */
const ABAIKAN = new Set("yang dan di ke dari untuk dengan atau apa apakah berapa bagaimana ini itu ada bisa the a of in for and is how much what".split(" "));
const SINONIM = { harga: ["rp", "tarif"], biaya: ["rp", "tarif"], jogja: ["yogyakarta"], jogjakarta: ["yogyakarta"], nikah: ["pernikahan"], wedding: ["pernikahan", "resepsi"], generator: ["genset"], price: ["harga", "rp"], ongkir: ["ongkos"], dp: ["pembayaran"], alamat: ["basecamp"], lampu: ["lighting"] };

const kata = (s) => s.toLowerCase().normalize("NFKD").match(/[a-z0-9]+/g) || [];

export function cari(bagian, query, maks = 5) {
  const istilah = [...new Set(kata(query))].filter((k) => !ABAIKAN.has(k));
  if (!istilah.length) return [];
  return bagian
    .map((b) => {
      const judul = new Set(kata(b.judul)), isi = kata(b.isi);
      let skor = 0;
      for (const k of istilah) {
        for (const [v, bobot] of [[k, 1], ...(SINONIM[k] || []).map((s) => [s, 0.5])]) {
          const n = isi.filter((x) => x === v).length;
          skor += bobot * ((judul.has(v) ? 5 : 0) + (n ? 1 + Math.log(n) : 0));
        }
      }
      return { ...b, skor };
    })
    .filter((b) => b.skor > 0)
    .sort((a, b) => b.skor - a.skor)
    .slice(0, maks);
}

export function hasilMarkdown(query, hasil) {
  const q = query.replace(/\s+/g, " ").replace(/[\\`*_[\]<>#|]/g, "").slice(0, 200);
  const isi = hasil.length
    ? hasil.map((h) => `## ${h.judul}\n\nSumber: ${h.url}\n\n${h.isi}`).join("\n\n")
    : "Tidak ada hasil. Coba kata kunci lain, misalnya: sound system, lighting, genset, harga, DP, lokasi.";
  return `# Search results\n\nKata kunci: ${q}\n\n${isi}\n`;
}
