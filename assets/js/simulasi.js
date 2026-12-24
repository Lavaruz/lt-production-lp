/**
 * Halaman Bantu Pilih Paket: alur pertanyaan, lalu rekomendasi di akhir.
 * Butuh katalog.js (window.LTKatalog): data harga, aturan rekomendasi, dan pesan WhatsApp ada di sana.
 */
(function () {
  "use strict";
  var K = window.LTKatalog;
  if (!K) return;
  var rupiah = K.rupiah, waUrl = K.waUrl;
  var SOUND = K.SOUND, REASON = K.REASON, GENSET = K.GENSET, AC_PRICE = K.AC_PRICE, MISTY_PRICE = K.MISTY_PRICE;
  var ACARA = K.ACARA, TAMU = K.TAMU, MUSIK = K.MUSIK, BEBAN = K.BEBAN, QTY_MAX = K.QTY_MAX;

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
  function renderResult(focus) {
    var a = answers, r = K.hitung(a, override);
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
    document.getElementById("res-answers").innerHTML = K.ringkasJawaban(a).map(function (x) { return "<li><span class=\"mono\">" + x[0] + "</span>" + x[1] + "</li>"; }).join("");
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
    document.getElementById("sim-wa").setAttribute("href", waUrl(K.pesan(a, r)));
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
