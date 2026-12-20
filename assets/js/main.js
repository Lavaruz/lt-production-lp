/**
 * LT Production landing page.
 * - Tautan WhatsApp (pesan otomatis, di-encode dengan encodeURIComponent)
 * - Tab daftar harga
 * - Galeri dokumentasi lokal dengan fallback
 * - Menyediakan window.LTP (nomor WA, waUrl, rupiah) untuk simulasi.js
 *
 * Nomor WhatsApp diatur di satu tempat: WA_NUMBER.
 * Data harga untuk simulasi ada di assets/js/simulasi.js dan harus sama dengan daftar harga di index.html.
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var WA_NUMBER = "6285740159888";
  function rupiah(n) {
    return "Rp " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function waUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  window.LTP = { WA_NUMBER: WA_NUMBER, waUrl: waUrl, rupiah: rupiah };

  /* ---------- Tautan WhatsApp statis ---------- */
  var GENERAL_MSG =
    "Halo, LT Production.\n\n" +
    "Saya ingin menanyakan ketersediaan jadwal sewa perangkat untuk acara berikut:\n\n" +
    "Jenis acara: [Jenis Acara]\n" +
    "Tanggal acara: [Tanggal Acara]\n" +
    "Lokasi lengkap: [Lokasi Lengkap]\n\n" +
    "Mohon informasinya. Terima kasih.";

  function itemMsg(item) {
    return "Halo, LT Production.\n\n" +
      "Saya ingin menanyakan ketersediaan " + item + ".\n\n" +
      "Tanggal acara: [Tanggal Acara]\n" +
      "Lokasi lengkap: [Lokasi Lengkap]\n\n" +
      "Mohon informasinya. Terima kasih.";
  }

  document.querySelectorAll("[data-wa-general]").forEach(function (el) {
    el.setAttribute("href", waUrl(GENERAL_MSG));
  });
  document.querySelectorAll("[data-wa-item]").forEach(function (el) {
    el.setAttribute("href", waUrl(itemMsg(el.getAttribute("data-wa-item"))));
  });

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Tab daftar harga ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function selectTab(name, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-tab") === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
      if (on && focus) t.focus();
    });
  }

  if (tabs.length) {
    selectTab("sound");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t.getAttribute("data-tab")); });
      t.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next.getAttribute("data-tab"), true); }
      });
    });
  }

  document.querySelectorAll("[data-tab-target]").forEach(function (el) {
    el.addEventListener("click", function () { selectTab(el.getAttribute("data-tab-target")); });
  });

  /* ---------- Galeri dokumentasi ----------
     Foto: assets/gallery/doc-01.webp … doc-06.webp (slot kosong tidak tampil).
     Keterangan opsional per foto: assets/gallery/captions.json. Tanpa keterangan, foto tampil tanpa teks. */
  var gallery = document.getElementById("gallery");
  if (gallery) {
    var shots = Array.prototype.slice.call(gallery.querySelectorAll(".shot[data-src]"));
    var captions = {};
    var loadCaptions = window.fetch
      ? fetch("assets/gallery/captions.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      : Promise.resolve({});

    loadCaptions.then(function (data) {
      captions = data || {};
      shots.forEach(function (fig) {
        var src = fig.getAttribute("data-src");
        var probe = new Image();
        probe.onload = function () {
          var text = String(captions[src.split("/").pop()] || "").trim();
          var img = document.createElement("img");
          img.src = src;
          img.alt = text;
          img.width = probe.naturalWidth;
          img.height = probe.naturalHeight;
          img.loading = "lazy";
          img.decoding = "async";
          fig.insertBefore(img, fig.firstChild);
          if (text) {
            var cap = document.createElement("figcaption");
            cap.textContent = text;
            fig.appendChild(cap);
          }
          fig.hidden = false;
          gallery.hidden = false;
        };
        probe.src = src;
      });
    });
  }
})();
