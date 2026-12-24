/** true bila klien menyebut text/markdown secara eksplisit dan tidak lebih memilih text/html. */
export function wantsMarkdown(accept) {
  const q = { "text/markdown": 0, "text/html": 0 };
  for (const part of (accept || "").toLowerCase().split(",")) {
    const [type, ...params] = part.split(";").map((s) => s.trim());
    if (!(type in q)) continue;
    const p = params.find((x) => x.startsWith("q="));
    const n = p ? Number(p.slice(2)) : 1;
    q[type] = Number.isFinite(n) ? n : 1;
  }
  return q["text/markdown"] > 0 && q["text/markdown"] >= q["text/html"];
}
