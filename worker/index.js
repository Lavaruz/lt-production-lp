/**
 * Worker LT Production.
 * - /, /simulasi.html, /sewa-*.html : HTML untuk browser, Markdown bila diminta lewat Accept: text/markdown
 * - /mcp              : server MCP (hanya baca, tanpa login)
 * - /a2a              : agen A2A dengan rekomendasi yang sama
 * - /api/rekomendasi  : rekomendasi paket dan estimasi biaya (POST JSON)
 * - /.well-known/search?q= : pencarian isi situs, hasilnya Markdown
 * Selain itu dilayani langsung sebagai aset statis dari dist/.
 */
import { McpServer, createMcpHandler, fromJsonSchema } from "@modelcontextprotocol/server";
import katalog from "../assets/js/katalog.js";
import info from "./server-info.json";
import { LINK_HEADER } from "./links.js";
import { a2a } from "./a2a.js";
import { cari, hasilMarkdown } from "./cari.js";
import { wantsMarkdown } from "./accept.js";

const PAGES = {
  "/": { html: "/index.html", md: "/index.md" },
  "/simulasi.html": { html: "/simulasi.html", md: "/simulasi.md" },
  "/sewa-sound-system.html": { html: "/sewa-sound-system.html", md: "/sewa-sound-system.md" },
  "/sewa-lighting.html": { html: "/sewa-lighting.html", md: "/sewa-lighting.md" },
  "/sewa-genset.html": { html: "/sewa-genset.html", md: "/sewa-genset.md" },
};
const MAX_BODY = 16 * 1024;
const ENDPOINTS = {
  "/mcp": (request) => mcp.fetch(request),
  "/a2a": (request) => a2a(request, MAX_BODY),
  "/api/rekomendasi": rekomendasi,
  "/.well-known/search": search,
};

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: info.name, title: info.title, version: info.version });
  for (const alat of katalog.ALAT) {
    server.registerTool(
      alat.name,
      {
        title: alat.title,
        description: alat.description,
        inputSchema: fromJsonSchema(alat.inputSchema),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async (input) => {
        try {
          return { content: [{ type: "text", text: JSON.stringify(alat.run(input ?? {}), null, 2) }] };
        } catch (e) {
          return { content: [{ type: "text", text: e.message }], isError: true };
        }
      },
    );
  }
  return server;
}, { maxRequestBodySize: MAX_BODY });

/* Data publik tanpa login, jadi boleh diakses dari origin mana pun. */
function withCors(res) {
  const out = new Response(res.body, res);
  out.headers.set("Access-Control-Allow-Origin", "*");
  out.headers.set("Access-Control-Expose-Headers", "Mcp-Session-Id");
  return out;
}

function preflight(request) {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") || "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Access-Control-Request-Headers",
    },
  });
}

async function page(request, env, url, entry) {
  const markdown = wantsMarkdown(request.headers.get("Accept"));
  const asset = await env.ASSETS.fetch(new Request(new URL(markdown ? entry.md : entry.html, url), request));
  const res = new Response(asset.body, asset);
  if (markdown) res.headers.set("Content-Type", "text/markdown; charset=utf-8");
  res.headers.set("Link", LINK_HEADER + `, <${entry.md}>; rel="alternate"; type="text/markdown"`);
  res.headers.append("Vary", "Accept");
  return res;
}

async function rekomendasi(request) {
  if (request.method !== "POST") {
    return Response.json({ error: "Gunakan POST dengan isi JSON. Lihat /openapi.json." }, { status: 405, headers: { Allow: "POST, OPTIONS" } });
  }
  const text = await request.text();
  if (text.length > MAX_BODY) return Response.json({ error: "Isi permintaan terlalu besar." }, { status: 413 });
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "Isi permintaan bukan JSON yang valid." }, { status: 400 });
  }
  try {
    return Response.json(katalog.rekomendasi(input));
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}

async function search(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD, OPTIONS" } });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
  if (!q) return Response.json({ error: "Isi parameter q, contoh: /.well-known/search?q=genset" }, { status: 400 });
  const index = await env.ASSETS.fetch(new URL("/search-index.json", url));
  if (!index.ok) return Response.json({ error: "Indeks pencarian tidak tersedia." }, { status: 503, headers: { "Retry-After": "60" } });
  const body = hasilMarkdown(q, cari(await index.json(), q));
  return new Response(request.method === "HEAD" ? null : body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Accept-Query": "q", "Cache-Control": "public, max-age=300", "X-Robots-Tag": "noindex" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.href, 308);
    }
    if (url.pathname === "/index.html") {
      url.pathname = "/";
      return Response.redirect(url.href, 301);
    }
    const entry = PAGES[url.pathname];
    if (entry) return page(request, env, url, entry);
    const endpoint = ENDPOINTS[url.pathname];
    if (endpoint) return request.method === "OPTIONS" ? preflight(request) : withCors(await endpoint(request, env));
    return env.ASSETS.fetch(request);
  },
};
