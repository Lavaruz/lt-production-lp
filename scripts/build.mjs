/**
 * Menyusun dist/ untuk Cloudflare Workers dari berkas sumber di root.
 * - Mengganti alamat situs (canonical, sitemap, JSON-LD) dengan siteUrl di site.config.json
 * - Membuat versi Markdown halaman, llms.txt, OpenAPI, dan berkas /.well-known untuk agen AI
 */
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import TurndownService from "turndown";
import gfm from "turndown-plugin-gfm";
import { LAYANAN, halamanLayanan, ringkas } from "./layanan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const katalog = createRequire(import.meta.url)("../assets/js/katalog.js");
const read = (p) => readFileSync(join(root, p), "utf8");
const info = JSON.parse(read("worker/server-info.json"));

/* ---------- Alamat situs ---------- */
const SOURCE_URL = "https://lavaruz.github.io/lt-production-lp/";
const configured = process.env.SITE_URL || JSON.parse(read("site.config.json")).siteUrl;
if (!configured && process.env.WRANGLER_COMMAND === "deploy") {
  console.error('Isi "siteUrl" di site.config.json dengan alamat situs (contoh: https://domain-anda.com) sebelum deploy.');
  process.exit(1);
}
const site = new URL(configured || "http://localhost:8787");
if (site.pathname !== "/" || site.search || site.hash) throw new Error("siteUrl harus berupa alamat domain saja, tanpa path.");
const SITE = site.href;

function write(path, content) {
  const target = join(dist, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, typeof content === "string" ? content : JSON.stringify(content, null, 2) + "\n");
}
const withSite = (s) => s.replaceAll(SOURCE_URL, SITE).replaceAll("{{SITE}}", SITE);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true, filter: (p) => !p.endsWith("README.md") });
cpSync(join(root, "favicon.ico"), join(dist, "favicon.ico"));
for (const f of ["robots.txt", "sitemap.xml", "site.webmanifest", "404.html"]) write(f, withSite(read(f)));

/* ---------- Halaman HTML dan versi Markdown ---------- */
const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
td.use(gfm.gfm);
td.remove(["script", "style", "noscript", "button", "figure"]);
td.addRule("gambar", { filter: "img", replacement: () => "" });
td.addRule("tersembunyi", { filter: (n) => n.hasAttribute("hidden") || n.getAttribute("aria-hidden") === "true" || /\b(section-index|service-more|back-link)\b/.test(n.className), replacement: () => "" });
td.addRule("aksi", {
  // Tombol "Pilih Paket Ini" dan sejenisnya tidak berarti di Markdown; nomor WhatsApp ditulis sekali di akhir.
  filter: (n) => n.nodeName === "A" && (n.hasAttribute("data-wa-item") || n.hasAttribute("data-wa-general")),
  replacement: () => "",
});
td.addRule("summary", { filter: "summary", replacement: (c) => `\n\n**${c.trim()}**\n\n` });
td.addRule("dt", { filter: "dt", replacement: (c) => `\n- **${c.trim()}**: ` });
td.addRule("dd", { filter: "dd", replacement: (c) => c.trim() + "\n" });
// Label monospace di awal baris ("Sound & Lighting", "3.000 W") menempel ke teks sesudahnya tanpa pemisah.
td.addRule("label", {
  filter: (n) => n.nodeName === "SPAN" && /\bmono\b/.test(n.className) && !/\brouter-num\b/.test(n.className),
  replacement: (c, n) => (!c.trim() ? "" : n.parentNode.firstElementChild === n && n.nextSibling && !n.previousSibling?.textContent.trim() ? `${c.trim()}: ` : ` ${c.trim()} `),
});
td.addRule("nomorUrut", { filter: (n) => /\b(router-num|step-no)\b/.test(n.className), replacement: () => "" });

function meta(html, name) {
  const m = html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`));
  return m ? m[1].replaceAll("&amp;", "&") : "";
}

/* Iklan pencarian untuk agen AI, di <head> dan di awal Markdown. */
const PENCARIAN = {
  instructions: "Use this search API to find relevant content across this site with keywords, instead of crawling individual pages. Content is in Indonesian. Results are returned in Markdown.",
  endpoint: `${SITE}.well-known/search?q={query}`,
  method: "GET",
};

function toMarkdown(html, url) {
  const main = html.match(/<main[^>]*>(.*)<\/main>/s)[1];
  const footer = html.match(/<footer[^>]*id="lokasi"[^>]*>(.*)<\/footer>/s)?.[1] || "";
  const body = td.turndown((main + footer).replace(/<tr><th scope="col">Kapasitas.*?<\/tr>/s, (r) => r.replace(/<th scope="col"><span class="sr-only">.*?<\/th>/, ""))
    .replace(/<td><a class="link-action".*?<\/td>/g, ""))
    .replace(/^-\s*$/gm, "").replace(/^(\s*(?:-|\d+\.)) {2,}(?=\S)/gm, "$1 ").replace(/(\S) {2,}/g, "$1 ").replace(/\[\s+/g, "[")
    .replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n")
    .replace(/\]\((?!https?:|#|tel:|mailto:)([^)]*)\)/g, (_, p) => `](${SITE}${p.replace(/^index\.html/, "")})`);
  return `---\ntitle: ${JSON.stringify(title(html))}\ndescription: ${JSON.stringify(meta(html, "description"))}\nurl: ${url}\nagent:\n${Object.entries(PENCARIAN).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}\n`).join("")}---\n\n${body}\n`;
}

/* Satu bagian pencarian per judul atau pertanyaan FAQ. */
const indeks = [];
const title = (html) => html.match(/<title>(.*?)<\/title>/s)[1].replaceAll("&amp;", "&");
function bagianDari(md, url, judulHalaman) {
  const out = [{ judul: judulHalaman, baris: [] }];
  for (const line of md.replace(/^---\n[\s\S]*?\n---\n/, "").split("\n")) {
    const judul = line.match(/^\s*(?:(?:-|\d+\.)\s+)?#{1,4}\s+(.*)$/)?.[1] ?? line.match(/^\*\*(.+\?)\*\*$/)?.[1];
    if (judul) out.push({ judul, baris: [] });
    else out.at(-1).baris.push(line.trim());
  }
  return out.map((b) => ({ judul: b.judul, url, isi: b.baris.join("\n").replace(/\n{2,}/g, "\n\n").trim() })).filter((b) => b.isi);
}

const photos = new Set(readdirSync(join(root, "assets/gallery")));
function page(name, mdName, url, mdExtra = "", sumber = read(name)) {
  let html = withSite(sumber);
  // Slot galeri yang fotonya belum ada dibuang, supaya browser tidak meminta berkas yang tidak ada (404 di konsol).
  html = html.replace(/[ \t]*<figure class="shot" data-src="assets\/gallery\/([^"]+)" hidden><\/figure>\n/g, (m, f) => (photos.has(f) ? m : ""));
  html = html.replace("</head>", `${Object.entries(PENCARIAN).map(([k, v]) => `  <meta name="agent:${k}" content="${v}">\n`).join("")}  <link rel="alternate" type="text/markdown" href="/${mdName}">\n</head>`);
  write(name, html);
  const md = toMarkdown(html, url) + mdExtra;
  write(mdName, md);
  // Harga dan lokasi di halaman layanan disalin dari beranda, jadi cukup sekali di indeks.
  indeks.push(...bagianDari(md, url, title(html)).filter((b) => !indeks.some((x) => x.judul === b.judul && x.isi === b.isi)));
}

const kontak = `
## Kontak

- WhatsApp: https://wa.me/${katalog.WA_NUMBER}
- Untuk agen AI: ${SITE}llms.txt
`;
const contoh = katalog.ALAT.find((a) => a.name === "rekomendasi_paket").inputSchema.properties;
page("index.html", "index.md", SITE, kontak);
page("simulasi.html", "simulasi.md", `${SITE}simulasi.html`, `
## Menghitung rekomendasi tanpa membuka halaman

Kirim \`POST ${SITE}api/rekomendasi\` dengan isi JSON, atau panggil alat \`rekomendasi_paket\` di server MCP ${SITE}mcp.

${Object.entries(contoh).map(([k, v]) => `- \`${k}\`: ${v.description}`).join("\n")}
${kontak}`);

for (const l of LAYANAN) page(`${l.file}.html`, `${l.file}.md`, `${SITE}${l.file}.html`, kontak, halamanLayanan(l, read("index.html"), SOURCE_URL, katalog));

write("search-index.json", indeks);

/* ---------- API ---------- */
const harga = katalog.daftarHarga();
write("api/harga.json", harga);
const jsonBody = (schema) => ({ content: { "application/json": { schema } } });
write("openapi.json", {
  openapi: "3.1.0",
  info: { title: "LT Production", version: info.version, description: "Daftar harga dan rekomendasi paket sewa sound system, lighting, dan genset. Publik, tanpa login, hanya baca." },
  servers: [{ url: SITE.replace(/\/$/, "") }],
  paths: {
    "/api/harga.json": {
      get: { operationId: "daftarHarga", summary: "Daftar harga resmi", responses: { 200: { description: "Daftar harga dalam rupiah", ...jsonBody({ type: "object" }) } } },
    },
    "/api/rekomendasi": {
      post: {
        operationId: "rekomendasiPaket",
        summary: "Rekomendasi paket dan estimasi biaya",
        description: "Menghitung estimasi dan menyiapkan tautan WhatsApp. Tidak membuat pemesanan.",
        requestBody: { required: true, ...jsonBody(katalog.ALAT.find((a) => a.name === "rekomendasi_paket").inputSchema) },
        responses: {
          200: { description: "Rekomendasi, rincian, total, dan tautan WhatsApp", ...jsonBody({ type: "object" }) },
          400: { description: "Masukan tidak valid", ...jsonBody({ type: "object", properties: { error: { type: "string" } } }) },
        },
      },
    },
  },
});
write(".well-known/api-catalog", {
  linkset: [{
    anchor: `${SITE}api/`,
    "service-desc": [{ href: `${SITE}openapi.json`, type: "application/vnd.oai.openapi+json" }],
    "service-doc": [{ href: `${SITE}llms.txt`, type: "text/plain" }],
  }],
});

/* ---------- MCP, Agent Skills, katalog AI ---------- */
const card = {
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  ...info,
  websiteUrl: SITE,
  repository: { url: "https://github.com/Lavaruz/lt-production-lp", source: "github" },
  remotes: [{ type: "streamable-http", url: `${SITE}mcp`, supportedProtocolVersions: ["2026-07-28", "2025-11-25", "2025-06-18"] }],
};
write("mcp/server-card", card);
write(".well-known/mcp/server-card.json", card);

const skills = readdirSync(join(root, "agent/skills")).sort().map((name) => {
  const md = withSite(read(`agent/skills/${name}/SKILL.md`));
  const path = `.well-known/agent-skills/${name}/SKILL.md`;
  write(path, md);
  return {
    name, type: "skill-md", description: md.match(/^description: (.*)$/m)[1],
    url: `/${path}`, digest: "sha256:" + createHash("sha256").update(md).digest("hex"),
  };
});
write(".well-known/agent-skills/index.json", { $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json", skills });

const agentCard = {
  name: "LT Production",
  description: "Agen rekomendasi paket sewa sound system, lighting, dan genset di Bantul dan DIY. Memberi estimasi biaya dan tautan WhatsApp, tidak membuat pemesanan.",
  version: info.version,
  documentationUrl: `${SITE}llms.txt`,
  provider: { organization: "LT Production", url: SITE },
  supportedInterfaces: [{ url: `${SITE}a2a`, protocolBinding: "JSONRPC", protocolVersion: "1.0" }],
  capabilities: { streaming: false, pushNotifications: false },
  defaultInputModes: ["application/json", "text/plain"],
  defaultOutputModes: ["text/plain", "application/json"],
  skills: [{
    id: "rekomendasi_paket",
    name: "Rekomendasi paket dan estimasi biaya",
    description: `${katalog.ALAT.find((a) => a.name === "rekomendasi_paket").description} Masukan berupa bagian data JSON dengan skema yang sama seperti POST /api/rekomendasi di ${SITE}openapi.json.`,
    tags: ["sewa", "sound system", "lighting", "genset", "yogyakarta"],
    examples: ['{"acara":"resepsi","jumlah_tamu":400,"hiburan":"akustik"}', '{"acara":"genset","kapasitas_genset_kva":20}'],
  }],
};
write(".well-known/agent-card.json", agentCard);

const urn = (name, kind) => `urn:air:${site.hostname}:${name}:${kind}`;
const catalog = {
  specVersion: "1.0",
  host: { displayName: "LT Production", identifier: `did:web:${site.hostname}`, documentationUrl: `${SITE}llms.txt` },
  entries: [
    { identifier: urn("lt-production", "mcp"), type: "application/mcp-server-card+json", url: `${SITE}mcp/server-card`, displayName: info.title, description: info.description,
      representativeQueries: ["sewa sound system di Bantul", "harga sewa genset Yogyakarta", "sewa lighting pernikahan Jogja", "estimasi biaya sound system untuk 500 tamu"] },
    { identifier: urn("lt-production", "a2a"), type: "application/a2a-agent-card+json", url: `${SITE}.well-known/agent-card.json`, displayName: agentCard.name, description: agentCard.description,
      representativeQueries: ["rekomendasi paket sound system untuk acara saya", "hitung biaya sewa sound dan genset di Bantul"] },
    ...skills.map((s) => ({ identifier: urn(s.name, "skill"), type: "application/agent-skills+md", url: new URL(s.url, SITE).href, displayName: s.name, description: s.description,
      representativeQueries: ["pilih paket sound system untuk resepsi", "genset berapa kVA untuk acara tenda", "rekomendasi paket sewa sound dan lighting di Jogja"] })),
  ],
};
write(".well-known/ai-catalog.json", catalog);
write(".well-known/ard.json", catalog);

write("llms.txt", `# LT Production

> ${meta(read("index.html"), "description")}

Basecamp di Bogoran RT 02, Trirenggo, Bantul, DI Yogyakarta. Setiap hari 08.00-21.00 WIB. Pemesanan dikonfirmasi lewat [WhatsApp](https://wa.me/${katalog.WA_NUMBER}); situs ini tidak menerima pembayaran.

## Halaman

- [Beranda](${SITE}index.md): daftar harga lengkap, prosedur pemesanan, tanya jawab, dan lokasi
- [Bantu Pilih Paket](${SITE}simulasi.md): rekomendasi paket dan estimasi biaya
${LAYANAN.map(ringkas).map((l) => `- [${l.nama}](${SITE}${l.md}): ${l.isi}`).join("\n")}

## Untuk agen AI

- [Server MCP](${SITE}mcp/server-card): Streamable HTTP di ${SITE}mcp, tanpa login
- [Agen A2A](${SITE}.well-known/agent-card.json): A2A 1.0 JSON-RPC di ${SITE}a2a, tanpa login
- Pencarian: ${PENCARIAN.endpoint} (hasil Markdown)
- [OpenAPI](${SITE}openapi.json): API daftar harga dan rekomendasi paket
- [Daftar harga JSON](${SITE}api/harga.json)
${skills.map((s) => `- [Skill ${s.name}](${new URL(s.url, SITE).href}): cara memilih paket dan batasannya`).join("\n")}
`);

/* ---------- Header aset statis ---------- */
const cors = "  Access-Control-Allow-Origin: *\n";
const typed = (path, type) => `${path}\n  ! Content-Type\n  Content-Type: ${type}\n${cors}`;
write("_headers", [
  "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n",
  // CSS dan JS dipanggil dengan ?v=..., jadi naikkan versinya setiap berubah.
  "/assets/css/*\n  Cache-Control: public, max-age=31536000, immutable\n",
  "/assets/js/*\n  Cache-Control: public, max-age=31536000, immutable\n",
  "/assets/img/*\n  Cache-Control: public, max-age=604800\n",
  typed("/.well-known/api-catalog", 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'),
  typed("/.well-known/ai-catalog.json", "application/ai-catalog+json"),
  typed("/.well-known/ard.json", "application/ai-catalog+json"),
  typed("/.well-known/mcp/server-card.json", "application/mcp-server-card+json"),
  typed("/mcp/server-card", "application/mcp-server-card+json"),
  `/.well-known/agent-card.json\n${cors}`,
  `/.well-known/agent-skills/*\n${cors}`,
  `/api/harga.json\n${cors}`,
  `/openapi.json\n${cors}`,
].join("\n"));

console.log(`dist/ siap untuk ${SITE}`);
