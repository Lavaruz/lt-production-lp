/**
 * Halaman layanan (sewa-sound-system.html, sewa-lighting.html, sewa-genset.html).
 * Teks khusus tiap layanan ada di sini. Daftar harga, kontak, dan lokasi diambil dari index.html,
 * jadi harga cukup diubah di satu tempat. Alamat situs diganti oleh scripts/build.mjs.
 */
const potong = (html, awal, akhir) => {
  const i = html.indexOf(awal), j = html.indexOf(akhir, i);
  if (i < 0 || j < 0) throw new Error(`Bagian tidak ditemukan di index.html: ${awal}`);
  return html.slice(i, j);
};

/* Isi panel harga tanpa pembungkus tab dan tanpa tautan ke halaman layanan itu sendiri. */
function panel(html, id) {
  const isi = potong(html, `id="panel-${id}"`, id === "sound" ? "<!-- Lighting & Pendingin -->" : id === "lighting" ? "<!-- Genset -->" : '<ul class="terms">');
  return isi.slice(isi.indexOf(">") + 1, isi.lastIndexOf("</div>")).replace(/\s*<p class="service-more">.*?<\/p>/s, "").trim();
}

const WILAYAH = "Kabupaten Bantul, Kota Yogyakarta, Sleman, Kulon Progo, Gunungkidul, hingga Klaten dan sekitarnya";
const ONGKIR = {
  t: "Apakah melayani lokasi di luar Bantul?",
  j: `Ya. Kami melayani ${WILAYAH}. Ongkir luar Bantul dihitung sesuai jarak dan armada, dan disampaikan sebelum DP.`,
};
const DP = {
  t: "Bagaimana cara mengunci tanggal acara?",
  j: "Tanyakan dulu ketersediaan tanggalnya lewat WhatsApp. Tanggal dikunci setelah DP Rp 500.000 dibayarkan.",
};

export const LAYANAN = [
  {
    file: "sewa-sound-system", panel: "sound", singkat: "Sewa Sound System",
    title: "Sewa Sound System Bantul &amp; Jogja, Mulai Rp 850.000 | LT Production",
    description: "Sewa sound system di Bantul dan Yogyakarta untuk pernikahan, pengajian, rapat, hingga semi-konser. Lima paket untuk 100 sampai 1.000 tamu, mulai Rp 850.000 per acara, teknisi berjaga di lokasi.",
    h1: "Sewa Sound System di Bantul dan Jogja",
    lead: "Lima paket untuk sekitar 100 sampai 1.000 tamu, dari speaker aktif untuk pengajian sampai line array 10.000 watt untuk semi-konser. Tarif dihitung per acara dan teknisi berjaga di lokasi sampai acara selesai.",
    fakta: [["Mulai", "Rp 850.000"], ["Hitungan", "Per Acara"], ["Kapasitas", "100–1.000 Tamu"]],
    cocok: "Memilih Paket Sesuai Acara",
    pengantar: "Mulai dari jumlah tamu, lalu lihat hiburannya. Kalau keduanya menunjuk paket berbeda, ambil yang lebih besar.",
    poin: [
      ["Lamaran, pengajian, atau rapat", "Sampai sekitar 100 tamu dengan sambutan, MC, atau doa cukup memakai Paket A. Dua mic wireless sudah termasuk."],
      ["Resepsi dengan musik akustik", "Paket B punya dua speaker delay untuk area belakang, supaya tamu yang duduk jauh tetap mendengar tanpa volume depan dikeraskan."],
      ["Resepsi atau gathering dengan band", "Paket Silver untuk sekitar 500 tamu dan Paket Gold untuk sekitar 800 tamu. Keduanya sudah termasuk genset, jadi listrik rumah tidak terbebani."],
      ["Gala dinner atau semi-konser", "Premium Large memakai line array 10.000 watt, enam monitor panggung, dan genset 40 kVA untuk sekitar 1.000 tamu."],
    ],
    faq: [
      { t: "Apakah harga sewa sound system sudah termasuk genset?", j: "Paket Silver, Gold, dan Premium Large sudah termasuk genset 10, 20, dan 40 kVA. Paket A dan B belum termasuk. Kalau lokasi memakai listrik rumah atau tenda, genset 10 kVA bisa ditambah Rp 750.000." },
      { t: "Paket B ditambah genset, atau langsung Paket Silver?", j: "Paket B ditambah genset 10 kVA totalnya Rp 2.050.000. Dengan menambah Rp 450.000, Paket Silver memberi daya 5.000 watt, mixer Midas MR18, dan genset 10 kVA yang sudah termasuk." },
      { t: "Kapan sound system dipasang?", j: "Pada H-1 atau hari H, sesuai kesepakatan dan kesiapan lokasi." },
    ],
  },
  {
    file: "sewa-lighting", panel: "lighting", singkat: "Sewa Lighting",
    title: "Sewa Lighting Pernikahan &amp; Panggung Bantul, Jogja | LT Production",
    description: "Sewa lighting pelaminan dan panggung di Bantul dan Yogyakarta mulai Rp 750.000 per acara, termasuk tripod, kru, dan instalasi. Tersedia juga AC pelaminan 4 PK dan mistyfan.",
    h1: "Sewa Lighting Pernikahan dan Panggung di Bantul dan Jogja",
    lead: "Empat paket tata cahaya untuk pelaminan, resepsi, dan panggung. Tripod, kru, dan instalasi sudah termasuk. AC pelaminan dan mistyfan bisa disewa sekalian atau terpisah.",
    fakta: [["Mulai", "Rp 750.000"], ["Hitungan", "Per Acara"], ["Termasuk", "Kru &amp; Instalasi"]],
    cocok: "Fungsi Setiap Jenis Lampu",
    pengantar: "Beda antar paket ada di jenis dan jumlah lampunya. Ini yang dikerjakan masing-masing di acara Anda.",
    poin: [
      ["Fresnel untuk wajah", "Cahaya lembut ke pengantin atau pembicara supaya wajah terang di foto dan video. Ada di semua paket."],
      ["Beam untuk momen masuk", "Sorotan tajam yang bergerak, cocok untuk kirab atau pembukaan acara. Ada mulai paket Minimalis."],
      ["Par LED untuk warna", "Memberi warna pada panggung atau dekorasi pelaminan. Ada di paket Silver dan Gold."],
      ["Hazer untuk garis cahaya", "Kabut tipis yang membuat sorotan beam terlihat. Ada di paket Silver dan Gold."],
    ],
    faq: [
      { t: "Paket lighting mana yang cocok untuk resepsi di rumah?", j: "Lighting General cukup bila yang dibutuhkan hanya pelaminan terang untuk foto. Pilih Minimalis bila ingin sorotan bergerak saat pengantin masuk." },
      { t: "Apakah lighting butuh genset?", j: "Tergantung daya di lokasi. Untuk acara rumahan atau tenda dengan daya PLN terbatas, sebaiknya memakai genset agar listrik rumah tetap aman. Tim membantu mengecek kondisi listrik sebelum hari H." },
      { t: "Bisa sewa AC pelaminan atau mistyfan saja?", j: "Bisa. AC pelaminan 4 PK Rp 850.000 per unit dan mistyfan Rp 250.000 per unit, tanpa harus mengambil paket lain." },
    ],
  },
  {
    file: "sewa-genset", panel: "genset", singkat: "Sewa Genset",
    title: "Sewa Genset Bantul &amp; Jogja 10–100 kVA, Mulai Rp 750.000 | LT Production",
    description: "Sewa genset 10 sampai 100 kVA di Bantul dan Yogyakarta untuk pernikahan, tenda, konser, dan cadangan listrik gedung. Mulai Rp 750.000 untuk 8 jam, termasuk BBM solar dan kru.",
    h1: "Sewa Genset di Bantul dan Jogja, 10 sampai 100 kVA",
    lead: "Sepuluh pilihan kapasitas untuk hajatan di rumah, resepsi tenda, konser, sampai cadangan listrik gedung. Harga untuk 8 jam sudah termasuk BBM solar dan kru, dan bisa disewa tanpa paket sound.",
    fakta: [["Mulai", "Rp 750.000"], ["Durasi", "8 Jam"], ["Termasuk", "Solar &amp; Kru"]],
    cocok: "Menghitung Kapasitas Genset",
    pengantar: "Jumlahkan watt semua alat yang menyala bersamaan, lalu sisakan ruang. Dengan faktor daya umum 0,8, setiap 10 kVA setara kira-kira 8.000 watt.",
    poin: [
      ["Catat semua beban", "Sound, lampu, AC, kulkas katering, dan pompa air sering terlupa. Sebutkan semuanya saat konsultasi."],
      ["Sisakan cadangan", "Alat bermotor seperti AC dan pompa menarik daya lebih besar saat baru menyala, jadi jangan memilih kapasitas yang pas-pasan."],
      ["Siapkan jalur masuk", "Pastikan ada akses kendaraan dan ruang untuk menurunkan genset. Untuk gang sempit, tim bisa mengecek lokasi lebih dulu."],
      ["Hitung durasinya", "Tarif berlaku untuk 8 jam. Kalau acara lebih panjang, sebutkan jam mulai dan selesai supaya dibahas sebelum DP."],
    ],
    faq: [
      { t: "Genset berapa kVA untuk hajatan di rumah?", j: "Genset 10 kVA untuk sound kecil dan lampu standar, 15 kVA untuk sound akustik dan lampu tenda, dan 20 kVA untuk sound band dengan lighting minimalis. Tambah kapasitas bila memakai AC pelaminan." },
      { t: "Apakah harga sewa genset sudah termasuk solar dan operator?", j: "Ya. Semua tarif sewa genset satuan sudah termasuk BBM solar dan kru selama 8 jam." },
      { t: "Bisa sewa genset saja tanpa sound system?", j: "Bisa. Semua kapasitas dari 10 sampai 100 kVA bisa disewa satuan." },
    ],
  },
];

const strip = (s) => s.replaceAll("&amp;", "&");

function jsonLd(l, SRC, katalog) {
  const harga = katalog.daftarHarga();
  const item = { sound: harga.sound_system, lighting: [...harga.lighting, ...harga.pendingin], genset: harga.genset }[l.panel];
  const url = `${SRC}${l.file}.html`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service", "@id": `${url}#layanan`, name: `${l.singkat} di Bantul dan Yogyakarta`, serviceType: l.singkat,
        description: l.description, url,
        provider: { "@type": "LocalBusiness", "@id": `${SRC}#bisnis`, name: "LT Production", url: SRC, telephone: "+62-857-4015-9888", image: `${SRC}assets/img/og-image.jpg`,
          address: { "@type": "PostalAddress", streetAddress: "Bogoran RT 02, Trirenggo", addressLocality: "Kabupaten Bantul", addressRegion: "DI Yogyakarta", postalCode: "55714", addressCountry: "ID" } },
        areaServed: ["Kabupaten Bantul", "Kota Yogyakarta", "Sleman", "Kulon Progo", "Gunungkidul", "Klaten"],
        offers: item.map((i) => ({ "@type": "Offer", name: i.nama, description: i.satuan, price: String(i.harga), priceCurrency: "IDR" })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SRC },
          { "@type": "ListItem", position: 2, name: l.singkat, item: url },
        ],
      },
    ],
  }, null, 2);
}

export function halamanLayanan(l, index, SRC, katalog) {
  const versi = index.match(/tokens\.css\?v=(\w+)/)[1];
  const ikon = potong(index, '<link rel="icon" href="favicon.ico"', '<script type="application/ld+json">').trim();
  const footer = potong(index, '<footer class="site-footer" id="lokasi"', "</footer>") + "</footer>";
  const url = `${SRC}${l.file}.html`;
  const lain = LAYANAN.filter((x) => x !== l);
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${l.title}</title>
  <meta name="description" content="${l.description}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#0E0E10">
  <meta name="format-detection" content="telephone=no">
  <link rel="canonical" href="${url}">
  <meta name="geo.region" content="ID-YO">
  <meta name="geo.placename" content="Bantul, Daerah Istimewa Yogyakarta">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="id_ID">
  <meta property="og:site_name" content="LT Production">
  <meta property="og:title" content="${l.title}">
  <meta property="og:description" content="${l.description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SRC}assets/img/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">

  ${ikon}

  <script type="application/ld+json">
${jsonLd(l, SRC, katalog)}
  </script>
</head>
<body>
  <a class="skip-link" href="#isi">Langsung ke isi</a>

  <header class="site-header">
    <div class="container header-row">
      <a class="brand" href="index.html" aria-label="LT Production, kembali ke beranda">
        <img src="assets/img/logo-mark.svg" alt="" width="34" height="31">
        <span class="brand-word">LT PRODUCTION</span>
      </a>
      <nav class="nav" aria-label="Menu utama">
        ${LAYANAN.map((x) => `<a href="${x.file}.html"${x === l ? ' aria-current="page"' : ""}>${x.singkat.replace("Sewa ", "")}</a>`).join("\n        ")}
        <a href="simulasi.html">Simulasi Paket</a>
        <a href="#lokasi">Lokasi</a>
      </nav>
      <a class="btn btn-primary btn-sm" href="https://wa.me/${katalog.WA_NUMBER}" data-wa-general target="_blank" rel="noopener">Cek Ketersediaan</a>
    </div>
  </header>

  <main id="isi">
    <section class="hero hero-service" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-main">
          <a class="back-link" href="index.html">Kembali ke beranda</a>
          <h1 id="hero-title">${l.h1}</h1>
          <p class="lead">${l.lead}</p>
          <div class="actions">
            <a class="btn btn-primary" href="https://wa.me/${katalog.WA_NUMBER}" data-wa-general target="_blank" rel="noopener">Tanya Ketersediaan Tanggal</a>
            <a class="btn btn-ghost" href="#harga">Lihat Harga</a>
          </div>
          <ul class="facts mono" aria-label="Ringkasan">
            ${l.fakta.map(([k, v]) => `<li>${k} <strong>${v}</strong></li>`).join("\n            ")}
          </ul>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="harga" aria-labelledby="harga-title">
      <div class="container">
        <h2 class="service-h2" id="harga-title">Harga ${l.singkat}</h2>
        ${panel(index, l.panel)}
      </div>
    </section>

    <section class="section" aria-labelledby="cocok-title">
      <div class="container">
        <h2 class="service-h2" id="cocok-title">${l.cocok}</h2>
        <p class="service-intro">${l.pengantar}</p>
        <ul class="service-points">
          ${l.poin.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section-alt" id="faq" aria-labelledby="faq-title">
      <div class="container grid-12">
        <header class="faq-head">
          <h2 id="faq-title">Pertanyaan Seputar ${l.singkat}</h2>
        </header>
        <div class="faq">
          ${[...l.faq, ONGKIR, DP].map((f) => `<details>\n            <summary>${f.t}</summary>\n            <p>${f.j}</p>\n          </details>`).join("\n          ")}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="lain-title">
      <div class="container">
        <h2 class="service-h2" id="lain-title">Layanan Lain</h2>
        <ul class="doc-links">
          ${lain.map((x) => `<li><a href="${x.file}.html"><span class="mono">${x.panel}</span><strong>${x.singkat} di Bantul dan Jogja</strong><span class="router-arrow" aria-hidden="true">→</span></a></li>`).join("\n          ")}
          <li><a href="simulasi.html"><span class="mono">Simulasi</span><strong>Hitung estimasi biaya acara</strong><span class="router-arrow" aria-hidden="true">→</span></a></li>
        </ul>
      </div>
    </section>
  </main>

  ${footer}

  <script src="assets/js/katalog.js?v=${versi}" defer></script>
  <script src="assets/js/main.js?v=${versi}" defer></script>
  <script src="assets/js/webmcp.js?v=${versi}" defer></script>
</body>
</html>
`;
}

export const ringkas = (l) => ({ url: `${l.file}.html`, md: `${l.file}.md`, nama: `${l.singkat} di Bantul dan Jogja`, isi: strip(l.description) });
