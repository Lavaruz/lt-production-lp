/**
 * Agen A2A 1.0 (JSON-RPC) yang memberi rekomendasi paket.
 * Menjawab langsung dengan Message dan tidak menyimpan apa pun, jadi tidak pernah ada Task.
 */
import katalog from "../assets/js/katalog.js";

const VERSI = "1.0";
const CARA =
  "Saya menghitung rekomendasi paket sewa sound system, lighting, dan genset LT Production. " +
  "Kirim satu bagian data JSON berisi acara, jumlah_tamu, dan hiburan (atau acara = genset dan kapasitas_genset_kva). " +
  'Contoh: {"acara":"resepsi","jumlah_tamu":400,"hiburan":"akustik"}. Kirim {} untuk daftar harga.';

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function bacaMasukan(parts) {
  for (const p of parts) {
    if (isObject(p?.data)) return p.data;
    if (typeof p?.text === "string") {
      try {
        const v = JSON.parse(p.text);
        if (isObject(v)) return v;
      } catch { /* teks biasa: dijawab dengan cara pakai */ }
    }
  }
  return null;
}

function jawab(parts) {
  const input = bacaMasukan(parts);
  if (!input) return [{ text: CARA }];
  if (!Object.keys(input).length) return [{ data: katalog.daftarHarga(), mediaType: "application/json" }];
  try {
    const r = katalog.rekomendasi(input);
    return [
      { text: `${r.paket}, estimasi total ${r.total_teks}. ${r.catatan.join(" ")}` },
      { data: r, mediaType: "application/json" },
    ];
  } catch (e) {
    return [{ text: `${e.message} ${CARA}` }];
  }
}

export async function a2a(request, maxBody) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST, OPTIONS" } });
  let id = null;
  const error = (code, message, reason) => Response.json({
    jsonrpc: "2.0", id,
    error: { code, message, ...(reason && { data: [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason, domain: "a2a-protocol.org" }] }) },
  });

  const text = await request.text();
  if (text.length > maxBody) return error(-32600, "Isi permintaan terlalu besar.");
  let req;
  try {
    req = JSON.parse(text);
  } catch {
    return error(-32700, "Isi permintaan bukan JSON yang valid.");
  }
  if (!isObject(req) || req.jsonrpc !== "2.0" || typeof req.method !== "string") return error(-32600, "Permintaan JSON-RPC tidak valid.");
  id = req.id ?? null;

  // Menurut spesifikasi, klien tanpa A2A-Version dianggap memakai 0.3.
  const versi = request.headers.get("A2A-Version") || new URL(request.url).searchParams.get("A2A-Version") || "0.3";
  if (versi !== VERSI) return error(-32009, `Versi A2A ${versi} tidak didukung. Gunakan ${VERSI}.`, "VERSION_NOT_SUPPORTED");

  switch (req.method) {
    case "SendMessage": {
      const m = req.params?.message;
      if (!m || !Array.isArray(m.parts) || !m.parts.length) return error(-32602, "params.message.parts wajib diisi.");
      if (m.taskId) return error(-32001, "Task tidak ditemukan.", "TASK_NOT_FOUND");
      return Response.json({
        jsonrpc: "2.0", id,
        result: { message: { messageId: crypto.randomUUID(), contextId: m.contextId || crypto.randomUUID(), role: "ROLE_AGENT", parts: jawab(m.parts) } },
      });
    }
    case "GetTask":
    case "CancelTask":
      return error(-32001, "Task tidak ditemukan.", "TASK_NOT_FOUND");
    case "SendStreamingMessage":
    case "SubscribeToTask":
    case "ListTasks":
      return error(-32004, "Operasi ini tidak didukung.", "UNSUPPORTED_OPERATION");
    default:
      return error(-32601, "Metode tidak dikenal.");
  }
}
