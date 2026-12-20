/**
 * Halaman Bantu Pilih Paket: alur pertanyaan, lalu rekomendasi di akhir.
 * Butuh main.js (window.LTP). Harga di sini harus sama dengan daftar harga di index.html.
 */
(function () {
  "use strict";
  if (!window.LTP) return;
  var rupiah = window.LTP.rupiah, waUrl = window.LTP.waUrl;

  /* ---------- Data harga resmi ---------- */
  var SOUND = {
    A:       { name: "Paket A",       full: "Sound System Paket A",       price: 850000,   watt: null,       guests: "±100 tamu",   genset: null },
    B:       { name: "Paket B",       full: "Sound System Paket B",       price: 1300000,  watt: "3.000 W",  guests: "±500 tamu",   genset: null },
    silver:  { name: "Paket Silver",  full: "Sound System Paket Silver",  price: 2500000,  watt: "5.000 W",  guests: "±500 tamu",   genset: 10 },
    gold:    { name: "Paket Gold",    full: "Sound System Paket Gold",    price: 3500000,  watt: "5.000 W",  guests: "±800 tamu",   genset: 20 },
    premium: { name: "Premium Large", full: "Sound System Premium Large", price: 12000000, watt: "10.000 W", guests: "±1.000 tamu", genset: 40 }
  };
  var ORDER = ["A", "B", "silver", "gold", "premium"];
  var REASON = {
    A: "Cukup untuk sekitar 100 tamu: 2 speaker aktif, 1 monitor, mixer 8 channel, dan 2 mic wireless untuk sambutan, MC, atau pengajian.",
    B: "Untuk sekitar 500 tamu dengan hiburan akustik: 3.000 W dengan 2 speaker delay agar area tamu belakang tetap terdengar, mixer digital 12 channel, dan 2 direct box.",
    silver: "Untuk band di sekitar 500 tamu: 5.000 W, mixer digital Midas MR18, 6 direct box, dan sudah termasuk Genset 10 kVA.",
    gold: "Untuk sekitar 800 tamu dengan band atau musik klasik: 5.000 W (Top 215 dan Sub 218), mixer Midas M32 32 channel, dan Genset 20 kVA sudah termasuk.",
    premium: "Untuk sekitar 1.000 tamu atau semi-konser: line array 10.000 W, 6 monitor panggung, mixer digital 32 channel, dan Genset 40 kVA sudah termasuk."
  };
  var LIGHTING = {
    none:      null,
    general:   { name: "Lighting General",   price: 750000 },
    minimalis: { name: "Lighting Minimalis", price: 1800000 },
    silver:    { name: "Lighting Silver",    price: 3500000 },
    gold:      { name: "Lighting Gold",      price: 5000000 }
  };
  var GENSET = [
    { kva: 10, price: 750000 }, { kva: 15, price: 1000000 }, { kva: 20, price: 1350000 },
    { kva: 25, price: 1550000 }, { kva: 30, price: 1850000 }, { kva: 40, price: 2400000 },
    { kva: 50, price: 3000000 }, { kva: 60, price: 3500000 }, { kva: 80, price: 4000000 },
    { kva: 100, price: 5000000 }
  ];
  var AC_PRICE = 850000, MISTY_PRICE = 250000, QTY_MAX = 10;

  /* ---------- Pertanyaan ---------- */
  var ACARA = {
    kecil:    { label: "Lamaran, pengajian, atau rapat", tamu: ["100", "500"], musik: ["mc", "akustik", "band"] },
    resepsi:  { label: "Akad atau resepsi pernikahan, atau gathering", tamu: ["100", "500", "800", "1000"], musik: ["mc", "akustik", "band"] },
    besar:    { label: "Gala dinner, konser, atau event besar", tamu: ["500", "800", "1000"], musik: ["akustik", "band", "konser"] },
    genset:   { label: "Hanya butuh listrik (sewa genset)" }
  };
  var TAMU = {
    "100":  { label: "Sekitar 100 tamu atau kurang", tier: "A" },
    "500":  { label: "Sekitar 300–500 tamu", tier: "B" },
    "800":  { label: "Sekitar 500–800 tamu", tier: "gold" },
    "1000": { label: "Sekitar 1.000 tamu atau lebih", tier: "premium" }
  };
  var MUSIK = {
    mc:      { label: "Hanya sambutan, MC, atau doa", tier: "A" },
    akustik: { label: "Musik akustik (gitar, keyboard, vokal)", tier: "B" },
    band:    { label: "Band atau alat musik klasik", tier: "silver" },
    konser:  { label: "Full band, panggung konser atau semi-konser", tier: "premium" }
  };
  var BEBAN = {
    "10":  { label: "Sound kecil dan lampu standar di acara rumahan", kva: 10 },
    "20":  { label: "Resepsi tenda dengan sound band dan lighting", kva: 20 },
    "40":  { label: "Full band, lighting lengkap, atau acara outdoor menengah", kva: 40 },
    "100": { label: "Konser atau event skala besar", kva: 100 },
    lain:  { label: "Saya tahu kapasitas yang dibutuhkan", kva: null }
  };
  var LIGHT_Q = [
    { v: "none", t: "Cukup cahaya yang sudah ada di lokasi", m: "" },
    { v: "general", t: "Wajah pengantin atau pembicara terang di foto dan video", m: "Lighting General · Rp 750.000" },
    { v: "minimalis", t: "Pelaminan terang, plus sorot cahaya bergerak", m: "Lighting Minimalis · Rp 1.800.000" },
    { v: "silver", t: "Panggung berwarna dengan kabut tipis", m: "Lighting Silver · Rp 3.500.000" },
    { v: "gold", t: "Tenda besar atau ballroom, cahaya merata", m: "Lighting Gold · Rp 5.000.000" }
  ];

  /* ---------- State ---------- */
  var answers = { acara: null, tamu: null, musik: null, power: null, area: null, beban: null, kva: "10", light: "none", ac: 0, misty: 0 };
  var override = null;     // paket yang dipilih lewat saran upsell
  var stepIdx = 0;

  function flow() { return answers.acara === "genset" ? ["acara", "beban"] : ["acara", "tamu", "musik", "lokasi", "tambahan"]; }

  var el = {
    wizard: document.getElementById("wizard"), page: document.getElementById("wizard-page"),
    progress: document.getElementById("wz-progress"), count: document.getElementById("wz-count"), bar: document.getElementById("wz-bar"),
    form: document.getElementById("wz-form"), step: document.getElementById("wz-step"),
    back: document.getElementById("wz-back"), next: document.getElementById("wz-next"),
    result: document.getElementById("wz-result")
  };

  function radios(name, opts, current) {
    return '<div class="options">' + opts.map(function (o) {
      return '<label class="opt' + (current === o.v ? " is-checked" : "") + '"><input type="radio" name="' + name + '" value="' + o.v + '"' + (current === o.v ? " checked" : "") + ">" +
        '<span class="opt-main">' + o.t + "</span>" + (o.m ? '<span class="opt-meta mono">' + o.m + "</span>" : "") + "</label>";
    }).join("") + "</div>";
  }
  function group(title, html) { return '<fieldset class="step"><legend>' + title + "</legend>" + html + "</fieldset>"; }

  function stepHtml(id) {
    var h, a = answers;
    if (id === "acara") {
      return '<h2 class="wz-q" tabindex="-1">Acara apa yang sedang Anda rencanakan?</h2><p class="wz-help">Pilih yang paling mendekati. Detailnya kita tanyakan berikutnya.</p>' +
        radios("acara", Object.keys(ACARA).map(function (k) { return { v: k, t: ACARA[k].label }; }), a.acara);
    }
    if (id === "tamu") {
      return '<h2 class="wz-q" tabindex="-1">Berapa tamu yang diperkirakan hadir?</h2><p class="wz-help">Perkiraan kasar sudah cukup. Jumlah tamu menentukan seberapa luas area yang harus terjangkau suara.</p>' +
        radios("tamu", ACARA[a.acara].tamu.map(function (k) { return { v: k, t: TAMU[k].label }; }), a.tamu);
    }
    if (id === "musik") {
      return '<h2 class="wz-q" tabindex="-1">Hiburan seperti apa yang akan tampil?</h2><p class="wz-help">Musik langsung membutuhkan mixer dan perangkat yang lebih lengkap dibanding acara tanpa musik.</p>' +
        radios("musik", ACARA[a.acara].musik.map(function (k) { return { v: k, t: MUSIK[k].label }; }), a.musik);
    }
    if (id === "lokasi") {
      return '<h2 class="wz-q" tabindex="-1">Bagaimana kondisi lokasi acara?</h2><p class="wz-help">Dua hal ini menentukan perlu tidaknya genset dan ongkos kirim.</p>' +
        group("Kondisi listrik di lokasi acara?", radios("power", [
          { v: "ok", t: "Listrik gedung / daya besar (aman)" },
          { v: "need", t: "Listrik rumah / area tenda (butuh genset biar nggak jeglek)" }], a.power)) +
        group("Acara diadakan di mana?", radios("area", [
          { v: "bantul", t: "Wilayah Kabupaten Bantul" },
          { v: "luar", t: "Di luar Bantul", m: "Kota Jogja, Sleman, Kulon Progo, Gunungkidul, Klaten, dan sekitarnya" }], a.area));
    }
    if (id === "beban") {
      return '<h2 class="wz-q" tabindex="-1">Listriknya akan dipakai untuk apa?</h2><p class="wz-help">Pilih yang paling mirip, kami cocokkan dengan kapasitas genset.</p>' +
        group("Kebutuhan listrik", radios("beban", Object.keys(BEBAN).map(function (k) { return { v: k, t: BEBAN[k].label, m: BEBAN[k].kva ? BEBAN[k].kva + " kVA" : "" }; }), a.beban) +
          '<div class="kva-pick" id="kva-pick"' + (a.beban === "lain" ? "" : " hidden") + '><label for="kva-select" class="sub-label">Kapasitas</label><select id="kva-select" name="kva">' +
          GENSET.map(function (g) { return '<option value="' + g.kva + '"' + (String(g.kva) === String(a.kva) ? " selected" : "") + ">" + g.kva + " kVA (" + rupiah(g.price) + ")</option>"; }).join("") + "</select></div>") +
        group("Acara diadakan di mana?", radios("area", [
          { v: "bantul", t: "Wilayah Kabupaten Bantul" },
          { v: "luar", t: "Di luar Bantul", m: "Kota Jogja, Sleman, Kulon Progo, Gunungkidul, Klaten, dan sekitarnya" }], a.area));
    }
    if (id === "tambahan") {
      function addon(key, name, price, desc) {
        return '<div class="addon' + (a[key] >= 1 ? " is-active" : "") + '"><div class="check"><span>' + name + ' <em class="mono">' + rupiah(price) + '</em><small class="addon-desc">' + desc + '</small></span></div>' +
          '<div class="qty' + (a[key] >= 1 ? "" : " is-off") + '" data-qty="' + key + '"><button type="button" data-step="-1" aria-label="Kurangi ' + name + '"' + (a[key] <= 0 ? " disabled" : "") + '>−</button>' +
          '<output class="mono" aria-label="Jumlah ' + name + '">' + a[key] + '</output><button type="button" data-step="1" aria-label="Tambah ' + name + '"' + (a[key] >= QTY_MAX ? " disabled" : "") + ">+</button></div></div>";
      }
      return '<h2 class="wz-q" tabindex="-1">Apa lagi yang membuat acara terasa nyaman?</h2><p class="wz-help">Bagian ini boleh dilewati. Anda bisa menambah atau mengurangi lewat WhatsApp.</p>' +
        group("Pencahayaan", radios("light", LIGHT_Q, a.light)) +
        group("Pendingin udara", '<div class="addons">' + addon("ac", "AC Pelaminan 4 PK", AC_PRICE, "Untuk area pelaminan atau panggung utama. Satu unit terdiri dari 1 AC 2 PK dan 2 AC 1 PK.") +
          addon("misty", "Mistyfan", MISTY_PRICE, "Kipas embun untuk area tamu atau ruang semi-terbuka.") + "</div>");
    }
    return "";
  }

  function valid(id) {
    var a = answers;
    if (id === "acara") return !!a.acara;
    if (id === "tamu") return !!a.tamu;
    if (id === "musik") return !!a.musik;
    if (id === "lokasi") return !!a.power && !!a.area;
    if (id === "beban") return !!a.beban && !!a.area;
    return true;
  }

  function sanitize() {
    var ac = ACARA[answers.acara];
    if (ac && ac.tamu && ac.tamu.indexOf(answers.tamu) < 0) answers.tamu = null;
    if (ac && ac.musik && ac.musik.indexOf(answers.musik) < 0) answers.musik = null;
  }

  /* ---------- Tampilan langkah ---------- */
  function renderStep(focus) {
    var f = flow(); if (stepIdx >= f.length) stepIdx = f.length - 1;
    var id = f[stepIdx];
    el.result.hidden = true; el.form.hidden = false; el.progress.hidden = false;
    el.page.classList.remove("is-result");
    el.step.innerHTML = stepHtml(id);
    el.count.textContent = "Pertanyaan " + (stepIdx + 1) + " dari " + f.length;
    el.bar.style.width = ((stepIdx + 1) / f.length * 100) + "%";
    el.back.hidden = stepIdx === 0;
    el.next.textContent = stepIdx === f.length - 1 ? "Lihat Rekomendasi" : "Lanjut";
    el.next.disabled = !valid(id);
    if (focus !== false) {
      var q = el.step.querySelector(".wz-q"); if (q) q.focus({ preventScroll: true });
      el.wizard.scrollIntoView({ block: "start" });
    }
  }

  function go(i, push) {
    stepIdx = i; renderStep();
    if (push) history.pushState({ s: i }, "", "#langkah-" + (i + 1));
  }

  /* ---------- Hasil ---------- */
  function pickPackage() {
    if (override) return override;
    var t = [TAMU[answers.tamu].tier, MUSIK[answers.musik].tier];
    return ORDER[Math.max(ORDER.indexOf(t[0]), ORDER.indexOf(t[1]))];
  }

  function compute() {
    var a = answers, items = [], advise = false, pkg = null;
    if (a.acara === "genset") {
      var kva = a.beban === "lain" ? Number(a.kva) : BEBAN[a.beban].kva;
      var g = GENSET.filter(function (x) { return x.kva === kva; })[0] || GENSET[0];
      items.push({ name: "Sewa Genset " + g.kva + " kVA", note: "Durasi 8 jam, termasuk BBM solar & kru", price: g.price });
    } else {
      pkg = pickPackage();
      var s = SOUND[pkg];
      items.push({ name: s.full, note: [s.guests, s.watt].filter(Boolean).join(" · ") + " · per acara", price: s.price });
      if (s.genset) items.push({ name: "Genset " + s.genset + " kVA", note: "Sudah termasuk dalam paket", price: 0, included: true });
      else if (a.power === "need") {
        items.push({ name: "Genset 10 kVA", note: "Durasi 8 jam, termasuk BBM solar & kru", price: GENSET[0].price });
        if (pkg === "B") advise = true;
      }
      var l = LIGHTING[a.light];
      if (l) items.push({ name: l.name, note: "Per acara · termasuk tripod, kru & instalasi", price: l.price });
      if (a.ac >= 1) items.push({ name: "AC Pelaminan 4 PK" + (a.ac > 1 ? " × " + a.ac : ""), note: rupiah(AC_PRICE) + " per unit (1 AC 2 PK + 2 AC 1 PK)", price: AC_PRICE * a.ac });
      if (a.misty >= 1) items.push({ name: "Mistyfan" + (a.misty > 1 ? " × " + a.misty : ""), note: rupiah(MISTY_PRICE) + " per unit", price: MISTY_PRICE * a.misty });
    }
    var total = items.reduce(function (n, it) { return n + it.price; }, 0);
    return { pkg: pkg, items: items, total: total, advise: advise };
  }

  function answerLines() {
    var a = answers, out = [["Acara", ACARA[a.acara].label]];
    if (a.acara === "genset") {
      var kva = a.beban === "lain" ? a.kva + " kVA" : BEBAN[a.beban].label;
      out.push(["Kebutuhan listrik", kva]);
    } else {
      out.push(["Perkiraan tamu", TAMU[a.tamu].label], ["Hiburan", MUSIK[a.musik].label],
        ["Listrik lokasi", a.power === "need" ? "Listrik rumah / area tenda (butuh genset)" : "Listrik gedung / daya besar (aman)"]);
    }
    out.push(["Lokasi", a.area === "luar" ? "Di luar Kabupaten Bantul" : "Kabupaten Bantul"]);
    return out;
  }

  function message(r) {
    var a = answers, lines = ["Halo, LT Production.", "", "Saya telah menggunakan fitur Bantu Pilih Paket di situs LT Production dan ingin mengonfirmasi ketersediaan tanggal dengan rincian berikut:", ""];
    answerLines().forEach(function (x) { lines.push(x[0] + ": " + x[1]); });
    lines.push("", "Rekomendasi:");
    r.items.forEach(function (it) { lines.push("- " + it.name + ": " + (it.included ? "termasuk paket" : rupiah(it.price))); });
    lines.push("", "Estimasi total: " + rupiah(r.total) + (a.area === "luar" ? " (belum termasuk ongkos kirim)" : ""));
    lines.push("", "Tanggal acara: [Tanggal Acara]", "Lokasi lengkap: [Lokasi Lengkap]", "", "Mohon informasi ketersediaan tanggal dan langkah selanjutnya. Terima kasih.");
    return lines.join("\n");
  }

  function renderResult(focus) {
    var r = compute(), a = answers;
    el.form.hidden = true; el.progress.hidden = true; el.result.hidden = false;
    el.page.classList.add("is-result");
    var title = document.getElementById("res-title"), why = document.getElementById("res-why"), ok = document.getElementById("res-ok");
    if (r.pkg) {
      title.textContent = SOUND[r.pkg].name + " (" + rupiah(SOUND[r.pkg].price) + ")";
      why.textContent = REASON[r.pkg] + (a.tamu === "1000" ? " Untuk lebih dari 1.000 tamu, kebutuhan dihitung bersama tim lewat WhatsApp." : "");
      var g = SOUND[r.pkg].genset;
      ok.hidden = !g; if (g) ok.textContent = "Paket ini sudah termasuk Genset " + g + " kVA, aman untuk listrik rumah maupun area tenda.";
    } else {
      var items = r.items[0];
      title.textContent = items.name + " (" + rupiah(items.price) + ")";
      why.textContent = "Genset sudah termasuk BBM solar dan kru selama 8 jam. Tim akan memastikan kapasitasnya cukup untuk beban acara Anda.";
      ok.hidden = true;
    }
    document.getElementById("res-advisory").hidden = !r.advise;
    document.getElementById("res-answers").innerHTML = answerLines().map(function (x) { return "<li><span class=\"mono\">" + x[0] + "</span>" + x[1] + "</li>"; }).join("");
    var list = document.getElementById("sum-list"); list.innerHTML = "";
    r.items.forEach(function (it) {
      var li = document.createElement("li"); if (it.included) li.className = "is-included";
      var n = document.createElement("span"); n.className = "sum-name"; n.textContent = it.name;
      var sm = document.createElement("small"); sm.textContent = it.note; n.appendChild(sm);
      var p = document.createElement("span"); p.className = "sum-price"; p.textContent = it.included ? "Termasuk" : rupiah(it.price);
      li.appendChild(n); li.appendChild(p); list.appendChild(li);
    });
    document.getElementById("sum-total").textContent = rupiah(r.total);
    document.getElementById("sum-ship").hidden = a.area !== "luar";
    document.getElementById("sim-wa").setAttribute("href", waUrl(message(r)));
    if (focus !== false) { title.focus({ preventScroll: true }); el.wizard.scrollIntoView({ block: "start" }); }
  }

  /* ---------- Interaksi ---------- */
  el.step.addEventListener("change", function (e) {
    var t = e.target, name = t.name, id = flow()[stepIdx];
    if (t.type === "radio") {
      answers[name] = t.value;
      if (name === "acara") { sanitize(); }
      if (name === "acara") override = null;
      Array.prototype.forEach.call(el.step.querySelectorAll('input[name="' + name + '"]'), function (r) { r.closest(".opt") && r.closest(".opt").classList.toggle("is-checked", r.checked); });
      if (name === "beban") { document.getElementById("kva-pick").hidden = t.value !== "lain"; }
      if (name === "acara") { var f = flow(); el.next.textContent = stepIdx === f.length - 1 ? "Lihat Rekomendasi" : "Lanjut"; el.count.textContent = "Pertanyaan " + (stepIdx + 1) + " dari " + f.length; el.bar.style.width = ((stepIdx + 1) / f.length * 100) + "%"; }
    } else if (name === "kva") { answers.kva = t.value; }
    el.next.disabled = !valid(id);
  });

  el.step.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".qty button") : null;
    if (!b) return;
    var key = b.parentNode.getAttribute("data-qty");
    answers[key] = Math.min(QTY_MAX, Math.max(0, answers[key] + Number(b.getAttribute("data-step"))));
    var box = b.parentNode;
    box.querySelector("output").textContent = String(answers[key]);
    box.classList.toggle("is-off", answers[key] < 1);
    box.closest(".addon").classList.toggle("is-active", answers[key] >= 1);
    box.querySelector('[data-step="-1"]').disabled = answers[key] <= 0;
    box.querySelector('[data-step="1"]').disabled = answers[key] >= QTY_MAX;
  });

  el.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = flow(), id = f[stepIdx];
    if (!valid(id)) return;
    if (stepIdx === f.length - 1) { history.pushState({ s: "hasil" }, "", "#hasil"); renderResult(); }
    else go(stepIdx + 1, true);
  });
  el.back.addEventListener("click", function () { history.back(); });

  document.getElementById("res-switch").addEventListener("click", function () { override = "silver"; renderResult(false); });
  document.getElementById("res-edit").addEventListener("click", function () { override = null; go(flow().length - 1, true); });
  document.getElementById("res-restart").addEventListener("click", function () {
    answers = { acara: null, tamu: null, musik: null, power: null, area: null, beban: null, kva: "10", light: "none", ac: 0, misty: 0 };
    override = null; go(0, true);
  });

  window.addEventListener("popstate", function (e) {
    var st = e.state;
    if (st && st.s === "hasil" && valid("acara")) renderResult();
    else if (st && typeof st.s === "number") { stepIdx = Math.min(st.s, flow().length - 1); renderStep(); }
    else { stepIdx = 0; renderStep(); }
  });

  /* ---------- Awal ---------- */
  var q = new URLSearchParams(location.search).get("acara");
  history.replaceState({ s: 0 }, "", location.pathname + location.search);
  if (q && ACARA[q]) { answers.acara = q; stepIdx = 1; history.replaceState({ s: 0 }, "", location.pathname); history.pushState({ s: 1 }, "", "#langkah-2"); }
  renderStep(!!q);
})();
