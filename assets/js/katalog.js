/**
 * Katalog LT Production: satu sumber untuk harga, aturan rekomendasi, dan pesan WhatsApp.
 * Dipakai oleh halaman (window.LTKatalog) dan oleh server MCP/API di worker/ (module.exports).
 * Harga di sini harus sama dengan daftar harga di index.html; `npm test` memeriksanya.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LTKatalog = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var WA_NUMBER = "6285740159888";
  var DP = 500000;

  function rupiah(n) {
    return "Rp " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function waUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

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
  /* ---------- Perhitungan ---------- */
  function pickPackage(answers, override) {
    if (override) return override;
    var t = [TAMU[answers.tamu].tier, MUSIK[answers.musik].tier];
    return ORDER[Math.max(ORDER.indexOf(t[0]), ORDER.indexOf(t[1]))];
  }

  function hitung(a, override) {
    var items = [], advise = false, pkg = null;
    if (a.acara === "genset") {
      var kva = a.beban === "lain" ? Number(a.kva) : BEBAN[a.beban].kva;
      var g = GENSET.filter(function (x) { return x.kva === kva; })[0] || GENSET[0];
      items.push({ name: "Sewa Genset " + g.kva + " kVA", note: "Durasi 8 jam, termasuk BBM solar & kru", price: g.price });
    } else {
      pkg = pickPackage(a, override);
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

  function ringkasJawaban(a) {
    var out = [["Acara", ACARA[a.acara].label]];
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

  function pesan(a, r, opsi) {
    opsi = opsi || {};
    var lines = ["Halo, LT Production.", "", opsi.pembuka || "Saya telah menggunakan fitur Bantu Pilih Paket di situs LT Production dan ingin mengonfirmasi ketersediaan tanggal dengan rincian berikut:", ""];
    ringkasJawaban(a).forEach(function (x) { lines.push(x[0] + ": " + x[1]); });
    lines.push("", "Rekomendasi:");
    r.items.forEach(function (it) { lines.push("- " + it.name + ": " + (it.included ? "termasuk paket" : rupiah(it.price))); });
    lines.push("", "Estimasi total: " + rupiah(r.total) + (a.area === "luar" ? " (belum termasuk ongkos kirim)" : ""));
    lines.push("", "Tanggal acara: " + (opsi.tanggal || "[Tanggal Acara]"), "Lokasi lengkap: " + (opsi.alamat || "[Lokasi Lengkap]"), "", "Mohon informasi ketersediaan tanggal dan langkah selanjutnya. Terima kasih.");
    return lines.join("\n");
  }

  /* ---------- Alat untuk agen AI (WebMCP di browser, MCP dan API di server) ---------- */
  function pilihan(obj) {
    return Object.keys(obj).map(function (k) { return k + " = " + obj[k].label; }).join("; ");
  }
  var KVA = GENSET.map(function (g) { return g.kva; });

  var SKEMA_REKOMENDASI = {
    type: "object",
    properties: {
      acara: { type: "string", enum: Object.keys(ACARA), description: "Jenis acara. " + pilihan(ACARA) + "." },
      jumlah_tamu: { type: "integer", minimum: 1, description: "Perkiraan jumlah tamu. Wajib kecuali acara = genset." },
      hiburan: { type: "string", enum: Object.keys(MUSIK), description: "Hiburan yang tampil. Wajib kecuali acara = genset. " + pilihan(MUSIK) + "." },
      butuh_genset: { type: "boolean", description: "true bila memakai listrik rumah atau area tenda; false bila listrik gedung berdaya besar. Bawaan: true." },
      luar_bantul: { type: "boolean", description: "true bila lokasi di luar Kabupaten Bantul (ada ongkos kirim). Bawaan: false." },
      kapasitas_genset_kva: { type: "integer", enum: KVA, description: "Kapasitas genset. Wajib bila acara = genset." },
      lighting: { type: "string", enum: Object.keys(LIGHTING), description: "Paket lighting tambahan. none = tanpa lighting. Bawaan: none." },
      ac_pelaminan: { type: "integer", minimum: 0, maximum: QTY_MAX, description: "Jumlah unit AC Pelaminan 4 PK. Bawaan: 0." },
      mistyfan: { type: "integer", minimum: 0, maximum: QTY_MAX, description: "Jumlah unit mistyfan. Bawaan: 0." },
      tanggal: { type: "string", maxLength: 100, description: "Tanggal acara, untuk diisikan ke pesan WhatsApp." },
      alamat: { type: "string", maxLength: 300, description: "Alamat lokasi, untuk diisikan ke pesan WhatsApp." }
    },
    required: ["acara"],
    additionalProperties: false
  };

  /* Pemeriksaan ringan sesuai SKEMA_REKOMENDASI, supaya API, MCP, dan WebMCP menolak masukan yang sama. */
  function periksa(input) {
    var props = SKEMA_REKOMENDASI.properties;
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Masukan harus berupa objek JSON.");
    Object.keys(input).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(props, k)) throw new Error("Isian tidak dikenal: " + k + ".");
      var p = props[k], v = input[k];
      var ok = p.type === "integer" ? Number.isInteger(v) : typeof v === p.type;
      if (ok && p.enum) ok = p.enum.indexOf(v) >= 0;
      if (ok && p.minimum !== undefined) ok = v >= p.minimum;
      if (ok && p.maximum !== undefined) ok = v <= p.maximum;
      if (ok && p.maxLength !== undefined) ok = v.length <= p.maxLength;
      if (!ok) throw new Error("Isian " + k + " tidak valid. " + p.description);
    });
    if (!input.acara) throw new Error("Isian acara wajib diisi.");
    if (input.acara === "genset") {
      if (!input.kapasitas_genset_kva) throw new Error("Isian kapasitas_genset_kva wajib diisi bila acara = genset.");
    } else if (!input.jumlah_tamu || !input.hiburan) {
      throw new Error("Isian jumlah_tamu dan hiburan wajib diisi.");
    }
  }

  function rekomendasi(input) {
    periksa(input);
    var n = input.jumlah_tamu;
    var a = {
      acara: input.acara,
      tamu: n <= 100 ? "100" : n <= 500 ? "500" : n <= 800 ? "800" : "1000",
      musik: input.hiburan,
      power: input.butuh_genset === false ? "ok" : "need",
      area: input.luar_bantul ? "luar" : "bantul",
      beban: "lain", kva: String(input.kapasitas_genset_kva || ""),
      light: input.lighting || "none", ac: input.ac_pelaminan || 0, misty: input.mistyfan || 0
    };
    var r = hitung(a, null), catatan = [];
    if (r.advise) catatan.push("Menambah " + rupiah(SOUND.silver.price - SOUND.B.price - GENSET[0].price) + " ke Paket Silver (" + rupiah(SOUND.silver.price) + ") menaikkan suara ke 5.000 W dan sudah termasuk Genset 10 kVA.");
    if (n > 1000) catatan.push("Untuk lebih dari 1.000 tamu, kebutuhan dihitung bersama tim lewat WhatsApp.");
    if (a.area === "luar") catatan.push("Estimasi belum termasuk ongkos kirim luar Bantul.");
    catatan.push("Ini estimasi, bukan pemesanan. Ketersediaan tanggal dikonfirmasi tim lewat WhatsApp; tanggal dikunci dengan DP " + rupiah(DP) + ".");
    return {
      paket: r.pkg ? SOUND[r.pkg].full : r.items[0].name,
      alasan: r.pkg ? REASON[r.pkg] : "Genset sudah termasuk BBM solar dan kru selama 8 jam.",
      rincian: r.items.map(function (it) { return { nama: it.name, keterangan: it.note, harga: it.price, termasuk_paket: !!it.included }; }),
      total: r.total, total_teks: rupiah(r.total), mata_uang: "IDR",
      catatan: catatan,
      whatsapp_url: waUrl(pesan(a, r, { tanggal: input.tanggal, alamat: input.alamat, pembuka: "Saya ingin mengonfirmasi ketersediaan tanggal dengan rincian berikut:" }))
    };
  }

  function daftarHarga() {
    return {
      mata_uang: "IDR",
      sound_system: ORDER.map(function (k) {
        var s = SOUND[k];
        return { nama: s.full, harga: s.price, satuan: "per acara", kapasitas: s.guests, daya: s.watt, genset_termasuk_kva: s.genset };
      }),
      lighting: Object.keys(LIGHTING).filter(function (k) { return LIGHTING[k]; }).map(function (k) {
        return { nama: LIGHTING[k].name, harga: LIGHTING[k].price, satuan: "per acara, termasuk tripod, kru, dan instalasi" };
      }),
      pendingin: [
        { nama: "AC Pelaminan 4 PK", harga: AC_PRICE, satuan: "per unit" },
        { nama: "Mistyfan", harga: MISTY_PRICE, satuan: "per unit" }
      ],
      genset: GENSET.map(function (g) {
        return { nama: "Sewa Genset " + g.kva + " kVA", kapasitas_kva: g.kva, harga: g.price, satuan: "8 jam, termasuk BBM solar dan kru" };
      }),
      ketentuan: { dp_kunci_tanggal: DP, ongkir: "Luar Bantul dihitung sesuai jarak dan armada, disampaikan sebelum DP." }
    };
  }

  var KOSONG = { type: "object", properties: {}, additionalProperties: false };
  var ALAT = [
    {
      name: "lihat_daftar_harga",
      title: "Lihat daftar harga",
      description: "Daftar harga resmi sewa sound system, lighting, AC pelaminan, mistyfan, dan genset LT Production di Bantul, Yogyakarta (rupiah).",
      inputSchema: KOSONG,
      run: function () { return daftarHarga(); }
    },
    {
      name: "rekomendasi_paket",
      title: "Rekomendasi paket dan estimasi biaya",
      description: "Pilihkan paket LT Production sesuai acara, hitung estimasi biaya, dan siapkan tautan WhatsApp berisi rincian. Tidak mengirim pesan dan tidak membuat pemesanan; pengguna sendiri yang membuka tautannya.",
      inputSchema: SKEMA_REKOMENDASI,
      run: rekomendasi
    }
  ];

  return {
    WA_NUMBER: WA_NUMBER, DP: DP, rupiah: rupiah, waUrl: waUrl,
    SOUND: SOUND, ORDER: ORDER, REASON: REASON, LIGHTING: LIGHTING, GENSET: GENSET,
    AC_PRICE: AC_PRICE, MISTY_PRICE: MISTY_PRICE, QTY_MAX: QTY_MAX,
    ACARA: ACARA, TAMU: TAMU, MUSIK: MUSIK, BEBAN: BEBAN,
    hitung: hitung, ringkasJawaban: ringkasJawaban, pesan: pesan,
    daftarHarga: daftarHarga, rekomendasi: rekomendasi, ALAT: ALAT
  };
});
