/**
 * WebMCP: mendaftarkan alat LT Production ke agen AI di browser.
 * Butuh katalog.js. Browser tanpa WebMCP tidak terpengaruh.
 */
(function () {
  "use strict";
  if (!window.LTKatalog) return;

  /* window.toolManager adalah API terbaru; modelContext dipakai Chrome versi sebelumnya. */
  var baru = window.toolManager;
  var ctx = baru || document.modelContext || navigator.modelContext;
  if (!ctx || typeof ctx.registerTool !== "function") return;

  window.LTKatalog.ALAT.forEach(function (alat) {
    var tool = {
      name: alat.name,
      title: alat.title,
      annotations: { readOnlyHint: true },
      execute: function (input) {
        return Promise.resolve().then(function () { return alat.run(input || {}); });
      }
    };
    if (baru) tool.naturalLanguageProperties = { description: alat.description, inputSchema: alat.inputSchema };
    else { tool.description = alat.description; tool.inputSchema = alat.inputSchema; }
    try {
      Promise.resolve(ctx.registerTool(tool)).catch(function () {});
    } catch (e) { /* alat bersifat tambahan: halaman tetap berjalan */ }
  });
})();
