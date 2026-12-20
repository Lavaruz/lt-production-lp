/**
 * LT Production landing page.
 * - Tautan WhatsApp (pesan otomatis, di-encode dengan encodeURIComponent)
 * - Simulasi kebutuhan & estimasi biaya
 * - Tab daftar harga
 * - Galeri dokumentasi lokal dengan fallback
 *
 * Nomor WhatsApp diatur di satu tempat: WA_NUMBER.
 * Harga di sini harus sama dengan daftar harga di index.html.
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var WA_NUMBER = "6285740159888";
  var DP = 500000;

  /* ---------- Data harga resmi ---------- */
  var SOUND = {
    A:       { name: "Sound System Paket A",        price: 850000,   watt: null,    guests: "±100 tamu",   genset: null },
    B:       { name: "Sound System Paket B",        price: 1300000,  watt: "3.000 W", guests: "±500 tamu", genset: null },
    silver:  { name: "Sound System Paket Silver",   price: 2500000,  watt: "5.000 W", guests: "±500 tamu", genset: 10 },
    gold:    { name: "Sound System Paket Gold",     price: 3500000,  watt: "5.000 W", guests: "±800 tamu", genset: 20 },
    premium: { name: "Sound System Premium Large",  price: 12000000, watt: "10.000 W", guests: "±1.000 tamu", genset: 40 }
  };
  var LIGHTING = {
    none:      null,
    general:   { name: "Lighting General",   price: 750000 },
    minimalis: { name: "Lighting Minimalis", price: 1800000 },
    silver:    { name: "Lighting Silver",    price: 3500000 },
    gold:      { name: "Lighting Gold",      price: 5000000 }
  };
  var GENSET = [
    { kva: 10, price: 750000 },
    { kva: 15, price: 1000000 },
    { kva: 20, price: 1350000 },
    { kva: 25, price: 1550000 },
    { kva: 30, price: 1850000 },
    { kva: 40, price: 2400000 },
    { kva: 50, price: 3000000 },
    { kva: 60, price: 3500000 },
    { kva: 80, price: 4000000 },
    { kva: 100, price: 5000000 }
  ];
  var AC_PRICE = 850000;
  var MISTY_PRICE = 250000;
  var QTY_MAX = 10;

  function rupiah(n) {
    return "Rp " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function waUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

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

  /* ---------- Simulasi ---------- */
  var form = document.getElementById("sim-form");
  if (form) initSimulator(form);

  function initSimulator(form) {
    var stepPower = document.getElementById("step-power");
    var stepGenset = document.getElementById("step-genset");
    var powerHint = document.getElementById("power-hint");
    var powerOk = document.getElementById("power-ok");
    var advisory = document.getElementById("advisory");
    var kvaBox = document.getElementById("kva-options");
    var list = document.getElementById("sum-list");
    var totalEl = document.getElementById("sum-total");
    var shipEl = document.getElementById("sum-ship");
    var waBtn = document.getElementById("sim-wa");
    var qty = { ac: 0, misty: 0 };

    // Pilihan kapasitas genset dibuat dari data
    GENSET.forEach(function (g, i) {
      var label = document.createElement("label");
      label.className = "opt";
      label.innerHTML =
        '<input type="radio" name="kva" value="' + g.kva + '"' + (i === 0 ? " checked" : "") + ">" +
        '<span class="opt-main">' + g.kva + " kVA</span>" +
        '<span class="opt-meta mono">' + rupiah(g.price) + "</span>";
      kvaBox.appendChild(label);
    });

    function val(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : null;
    }
    function checked(name) {
      return form.querySelector('input[name="' + name + '"]').checked;
    }

    // Kuantitas 0 = tidak dipilih. Centang dan angka selalu sejalan.
    function setQtyUI(key) {
      var box = form.querySelector('[data-qty="' + key + '"]');
      var on = qty[key] >= 1;
      form.querySelector('input[name="' + key + '"]').checked = on;
      box.classList.toggle("is-off", !on);
      box.closest(".addon").classList.toggle("is-active", on);
      document.getElementById("qty-" + key).textContent = String(qty[key]);
      box.querySelector('[data-step="-1"]').disabled = qty[key] <= 0;
      box.querySelector('[data-step="1"]').disabled = qty[key] >= QTY_MAX;
    }

    function compute() {
      var need = val("need");
      var power = val("power");
      var items = [];
      var advise = false;

      if (need === "genset") {
        var kva = Number(val("kva"));
        var g = GENSET.filter(function (x) { return x.kva === kva; })[0] || GENSET[0];
        items.push({ name: "Sewa Genset " + g.kva + " kVA", note: "Durasi 8 jam, termasuk BBM solar & kru", price: g.price });
      } else {
        var s = SOUND[need];
        var meta = [s.guests, s.watt].filter(Boolean).join(" · ");
        items.push({ name: s.name, note: meta + " · per acara", price: s.price });
        if (s.genset) {
          items.push({ name: "Genset " + s.genset + " kVA", note: "Sudah termasuk dalam paket", price: 0, included: true });
        } else if (power === "need") {
          items.push({ name: "Genset 10 kVA", note: "Durasi 8 jam, termasuk BBM solar & kru", price: GENSET[0].price });
          if (need === "B") advise = true;
        }
      }

      var l = LIGHTING[val("lighting")];
      if (l) items.push({ name: l.name, note: "Per acara · termasuk tripod, kru & instalasi", price: l.price });
      if (qty.ac >= 1) items.push({ name: "AC Pelaminan 4 PK" + (qty.ac > 1 ? " × " + qty.ac : ""), note: rupiah(AC_PRICE) + " per unit", price: AC_PRICE * qty.ac });
      if (qty.misty >= 1) items.push({ name: "Mistyfan" + (qty.misty > 1 ? " × " + qty.misty : ""), note: rupiah(MISTY_PRICE) + " per unit", price: MISTY_PRICE * qty.misty });

      var total = items.reduce(function (sum, it) { return sum + it.price; }, 0);
      return { need: need, power: power, area: val("area"), items: items, total: total, advise: advise };
    }

    function buildMessage(r) {
      var lines = [
        "Halo, LT Production.",
        "",
        "Saya telah menggunakan simulasi paket di situs LT Production dan ingin mengonfirmasi ketersediaan tanggal dengan rincian berikut:",
        ""
      ];
      r.items.forEach(function (it) {
        lines.push("- " + it.name + ": " + (it.included ? "termasuk paket" : rupiah(it.price)));
      });
      lines.push("");
      lines.push("Estimasi total: " + rupiah(r.total) + (r.area === "luar" ? " (belum termasuk ongkos kirim)" : ""));
      if (r.need !== "genset") {
        lines.push("Daya listrik lokasi: " + (r.power === "need" ? "listrik rumah terbatas / area tenda (perlu genset)" : "listrik gedung / daya lokasi memadai"));
      }
      lines.push("Wilayah acara: " + (r.area === "luar" ? "di luar Kabupaten Bantul" : "Kabupaten Bantul"));
      lines.push("");
      lines.push("Tanggal acara: [Tanggal Acara]");
      lines.push("Lokasi lengkap: [Lokasi Lengkap]");
      lines.push("");
      lines.push("Mohon informasi ketersediaan tanggal dan langkah selanjutnya. Terima kasih.");
      return lines.join("\n");
    }

    var userTouched = false;

    function render() {
      var need = val("need");
      var isGenset = need === "genset";
      stepPower.hidden = isGenset;
      stepGenset.hidden = !isGenset;

      var s = SOUND[need];
      powerOk.hidden = true;
      if (!isGenset && s.genset) {
        powerHint.innerHTML = "";
        powerOk.hidden = false;
        powerOk.textContent = "Paket ini sudah termasuk Genset " + s.genset + " kVA — aman untuk listrik rumah maupun area tenda.";
      } else if (!isGenset && val("power") === "need") {
        powerHint.innerHTML = "Genset 10 kVA (" + rupiah(GENSET[0].price) + ", durasi 8 jam) ditambahkan ke estimasi.";
      } else {
        powerHint.innerHTML = "";
      }

      // Penanda opsi terpilih untuk browser yang belum mendukung :has()
      form.querySelectorAll(".opt").forEach(function (o) {
        var input = o.querySelector("input");
        o.classList.toggle("is-checked", !!(input && input.checked));
      });

      setQtyUI("ac");
      setQtyUI("misty");

      var r = compute();
      advisory.hidden = !r.advise;
      var ex = document.getElementById("sum-example");
      if (ex) ex.hidden = userTouched;

      list.innerHTML = "";
      r.items.forEach(function (it) {
        var li = document.createElement("li");
        if (it.included) li.className = "is-included";
        var name = document.createElement("span");
        name.className = "sum-name";
        name.textContent = it.name;
        var small = document.createElement("small");
        small.textContent = it.note;
        name.appendChild(small);
        var price = document.createElement("span");
        price.className = "sum-price";
        price.textContent = it.included ? "Termasuk" : rupiah(it.price);
        li.appendChild(name);
        li.appendChild(price);
        list.appendChild(li);
      });
      totalEl.textContent = rupiah(r.total);
      document.getElementById("mini-total").textContent = rupiah(r.total);
      shipEl.hidden = r.area !== "luar";
      waBtn.setAttribute("href", waUrl(buildMessage(r)));
    }

    form.addEventListener("change", function (e) {
      var t = e.target;
      if (t && (t.name === "ac" || t.name === "misty")) qty[t.name] = t.checked ? Math.max(1, qty[t.name]) : 0;
      render();
    });
    form.addEventListener("input", function () { userTouched = true; });
    form.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".qty button")) userTouched = true; });
    form.addEventListener("submit", function (e) { e.preventDefault(); });

    form.querySelectorAll(".qty button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.closest(".qty").getAttribute("data-qty");
        qty[key] = Math.min(QTY_MAX, Math.max(0, qty[key] + Number(btn.getAttribute("data-step"))));
        render();
      });
    });

    function setRadio(name, value) {
      var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
      if (el) el.checked = true;
    }

    document.getElementById("switch-silver").addEventListener("click", function () {
      userTouched = true;
      setRadio("need", "silver");
      render();
      var el = form.querySelector('input[name="need"][value="silver"]');
      if (el) el.focus();
    });

    // Baris "Tentukan Kebutuhan Anda" di hero memilih preset simulasi
    document.querySelectorAll("[data-preset]").forEach(function (el) {
      el.addEventListener("click", function () {
        userTouched = true;
        setRadio("need", el.getAttribute("data-preset"));
        render();
      });
    });

    render();
  }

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
