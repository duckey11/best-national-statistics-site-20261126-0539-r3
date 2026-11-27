// Page renderers for NusaStat. Each returns an HTML string for #app.
// State: { year, currency }. Money figures follow the currency toggle.
import { YEARS, NATIONAL, SECTORS, CPI_GROUPS, PROVINCES, POPULATION, USD_RATE, provincePop, provinceUnemployment, provinceGdpPerCapita, provinceDensity, nationalPop, nationalGdpPerCapita, normalisedPyramid, provinceBySlug, islandGroups } from './data.js';
import { fmtNum, fmtPct, fmtChange, fmtMoneyIdr, fmtPerCapita, fmtWage, fmtPop, fmtAxisMillions, esc } from './format.js';
import { sparkline, lineChart, barChart, hbarChart, stackedBar, pyramid, groupedBar } from './charts.js';

const TEAL = '#0e4f4a';
const AMBER = '#c97a1e';
const SLATE = '#4a6b8a';
const GREEN = '#2e7d4f';
const RED = '#b3543f';

const yi = (year) => YEARS.indexOf(year);
const yearOptions = (year) => YEARS.map((y) => `<option value="${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('');

function sourceNote(text) {
  return `<p class="source-note">Sumber: ${text}</p>`;
}

function kpiCard({ label, value, unit, delta, spark, href }) {
  const inner = `<div class="kpi-label">${label}</div>`
    + `<div class="kpi-value">${value} <span class="kpi-unit">${unit}</span></div>`
    + (delta !== undefined ? `<div class="kpi-delta">${delta}</div>` : '')
    + (spark ? `<div class="kpi-spark">${spark}</div>` : '');
  return href ? `<a class="kpi-card" href="${href}">${inner}</a>` : `<div class="kpi-card">${inner}</div>`;
}

function pageHead(title, intro) {
  return `<header class="page-head"><h1>${title}</h1><p class="lede">${intro}</p></header>`;
}

function topProvinces(year, key, count = 5, lowest = false) {
  const rows = PROVINCES.map((p) => ({ p, v: key(p, year) }));
  rows.sort((a, b) => (lowest ? a.v - b.v : b.v - a.v));
  return rows.slice(0, count);
}

// ---------------------------------------------------------------- dashboard

export function renderDashboard(state) {
  const { year, currency } = state;
  const i = yi(year);
  const prev = Math.max(0, i - 1);
  const pop = nationalPop(year);
  const popPrev = nationalPop(YEARS[prev]);
  const gdp = NATIONAL.gdpNominal[i];
  const cards = [
    kpiCard({ label: 'Penduduk', value: fmtNum(pop, 1), unit: 'juta jiwa', delta: `${fmtChange(pop - popPrev, 1, ' jt')} dari ${YEARS[prev]}`, spark: sparkline(POPULATION, TEAL), href: '#/population' }),
    kpiCard({ label: 'PDB nominal', value: fmtMoneyIdr(gdp, currency, USD_RATE), unit: currency === 'USD' ? 'dolar AS' : '', delta: `Tumbuh ${fmtNum(NATIONAL.gdpGrowth[i], 2)}% riil`, spark: sparkline(NATIONAL.gdpNominal, AMBER), href: '#/economy' }),
    kpiCard({ label: 'Inflasi (y-on-y)', value: fmtNum(NATIONAL.inflation[i], 2), unit: '%', delta: `${fmtChange(NATIONAL.inflation[i] - NATIONAL.inflation[prev])} dari ${YEARS[prev]}`, spark: sparkline(NATIONAL.inflation, RED), href: '#/prices' }),
    kpiCard({ label: 'Pengangguran terbuka', value: fmtNum(NATIONAL.unemployment[i], 2), unit: '%', delta: `${fmtChange(NATIONAL.unemployment[i] - NATIONAL.unemployment[prev])} dari ${YEARS[prev]}`, spark: sparkline(NATIONAL.unemployment, SLATE), href: '#/labour' }),
    kpiCard({ label: 'Kemiskinan', value: fmtNum(NATIONAL.poverty[i], 2), unit: '%', delta: `${fmtChange(NATIONAL.poverty[i] - NATIONAL.poverty[prev])} dari ${YEARS[prev]}`, spark: sparkline(NATIONAL.poverty, GREEN), href: '#/labour' }),
    kpiCard({ label: 'PDB per kapita', value: fmtPerCapita(nationalGdpPerCapita(year), currency, USD_RATE), unit: currency === 'USD' ? 'per tahun' : 'per tahun', delta: `Naik dari ${fmtPerCapita(nationalGdpPerCapita(2015), currency, USD_RATE)} pada 2015`, spark: sparkline(YEARS.map((y) => nationalGdpPerCapita(y)), TEAL), href: '#/economy' }),
  ].join('');

  const trend = lineChart({
    labels: YEARS.map(String),
    series: [
      { name: 'Penduduk (juta)', values: POPULATION, color: TEAL },
    ],
    formatY: (v) => fmtAxisMillions(v),
    unit: ' jt',
  });
  const growth = barChart({
    labels: YEARS.map(String),
    values: NATIONAL.gdpGrowth,
    color: TEAL,
    formatY: (v) => `${fmtNum(v, 0)}%`,
    formatTip: (lab, v) => `Pertumbuhan PDB ${lab}: ${fmtNum(v, 2)}%`,
    highlight: yi(2020),
  });

  const topPop = topProvinces(year, (p, y) => provincePop(p, y));
  const topGdp = topProvinces(year, (p, y) => provinceGdpPerCapita(p, y));
  const lowUnemp = topProvinces(year, (p, y) => provinceUnemployment(p, y), 5, true);
  const rankList = (rows, fmt) => '<ol class="rank-list">' + rows.map(({ p, v }) =>
    `<li><a href="#/province/${p.slug}">${esc(p.name)}</a><span>${fmt(v)}</span></li>`).join('') + '</ol>';

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">Statistik resmi gaya BPS &middot; Tahun data ${year}</p>
      <h1>Indonesia in Numbers</h1>
      <p class="lede">Penduduk, ekonomi, harga, dan tenaga kerja Indonesia 2015&ndash;2025, dari 38 provinsi sampai angka nasional, dalam satu tempat.</p>
      <p class="hero-actions"><a class="btn" href="#/population">Jelajahi penduduk</a> <a class="btn btn-ghost" href="#/compare">Bandingkan provinsi</a></p>
    </div>
    <div class="hero-figure">
      <div class="hero-big">${fmtNum(pop, 1)}<span> juta jiwa</span></div>
      <div class="hero-sub">Penduduk Indonesia, ${year} &middot; ${fmtNum(nationalGdpPerCapita(year), 1)} jt PDB per kapita</div>
      ${sparkline(POPULATION, '#ffffff', 320, 64)}
    </div>
  </section>
  <section class="kpi-grid">${cards}</section>
  <section class="grid-2">
    <article class="panel"><h2>Pertumbuhan penduduk, 2015&ndash;2025</h2>
      <p class="panel-sub">Jumlah penduduk naik dari ${fmtNum(POPULATION[0], 1)} juta pada 2015 menjadi ${fmtNum(POPULATION[10], 1)} juta pada 2025.</p>
      ${trend}${sourceNote('BPS-style, dihitung dari tabel 38 provinsi di halaman Penduduk.')}</article>
    <article class="panel"><h2>Pertumbuhan ekonomi, 2015&ndash;2025</h2>
      <p class="panel-sub">PDB tumbuh ${fmtNum(NATIONAL.gdpGrowth[10], 2)}% pada 2025, setelah kontraksi ${fmtNum(NATIONAL.gdpGrowth[5], 2)}% pada 2020.</p>
      ${growth}${sourceNote('Pertumbuhan PDB riil, persen per tahun.')}</article>
  </section>
  <section class="grid-3">
    <article class="panel"><h2>Provinsi terpadat</h2>${hbarChart({ items: topPop.map(({ p, v }) => ({ label: p.name, value: v })), formatValue: (v) => fmtPop(v) })}${sourceNote(`Lima provinsi terpadat, ${year}.`)}</article>
    <article class="panel"><h2>PDB per kapita tertinggi</h2>${rankList(topGdp, (v) => fmtPerCapita(v, currency, USD_RATE))}${sourceNote(`Lima provinsi dengan PDB per kapita tertinggi, ${year}.`)}</article>
    <article class="panel"><h2>Pengangguran terendah</h2>${rankList(lowUnemp, (v) => fmtPct(v))}${sourceNote(`Lima provinsi dengan pengangguran terendah, ${year}.`)}</article>
  </section>`;
}

// ---------------------------------------------------------------- population

export function renderPopulation(state) {
  const { year } = state;
  const pyr = normalisedPyramid();
  const trend = lineChart({
    labels: YEARS.map(String),
    series: [{ name: 'Penduduk (juta)', values: POPULATION, color: TEAL }],
    formatY: (v) => fmtAxisMillions(v),
    unit: ' jt',
  });
  const rows = [...PROVINCES].sort((a, b) => provincePop(b, year) - provincePop(a, year));
  const tableRows = rows.map((p) => {
    const pop = provincePop(p, year);
    return `<tr><td><a href="#/province/${p.slug}">${esc(p.name)}</a></td><td>${esc(p.island)}</td>`
      + `<td data-sort-value="${pop.toFixed(3)}">${fmtPop(pop)}</td>`
      + `<td data-sort-value="${provinceDensity(p, year).toFixed(1)}">${fmtNum(provinceDensity(p, year), 0)} /km&sup2;</td>`
      + `<td data-sort-value="${p.growth}">${fmtNum(p.growth, 1)}%</td></tr>`;
  }).join('');
  return `
  ${pageHead('Penduduk', `Indonesia dihuni ${fmtNum(nationalPop(year), 1)} juta jiwa pada ${year}, tersebar di 38 provinsi dari Aceh sampai Papua. Piramida di bawah menunjukkan struktur umur 2025.`)}
  <section class="grid-2">
    <article class="panel"><h2>Piramida penduduk 2025</h2>
      <p class="panel-sub">Kelompok umur 5 tahunan. Puncak piramida di usia 10&ndash;14 tahun menandakan bonus demografi yang masih berjalan.</p>
      ${pyramid({ rows: pyr })}${sourceNote('Juta jiwa per kelompok umur, dinormalisasi ke total nasional 2025.')}</article>
    <article class="panel"><h2>Tren penduduk 2015&ndash;2025</h2>
      <p class="panel-sub">Laju tumbuh melambat dari sekitar 1,2% per tahun menjadi di bawah 1% per tahun.</p>
      ${trend}${sourceNote('Total nasional adalah jumlah ke-38 provinsi.')}</article>
  </section>
  <section class="panel"><h2>Semua provinsi, ${year}</h2>
    <p class="panel-sub">Klik tajuk kolom untuk mengurutkan. Ketik di kotak cari untuk menyaring provinsi.</p>
    <p><input class="table-search" type="search" placeholder="Cari provinsi atau pulau&hellip;" data-table-filter aria-label="Cari provinsi"></p>
    <div class="table-wrap"><table class="data-table sortable">
      <thead><tr><th data-sort="text">Provinsi</th><th data-sort="text">Pulau</th><th data-sort="num">Penduduk</th><th data-sort="num">Kepadatan</th><th data-sort="num">Laju tumbuh / thn</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table></div>
    ${sourceNote(`Penduduk ${year} dihitung mundur dari 2025 dengan laju tumbuh tiap provinsi; kepadatan = penduduk dibagi luas wilayah.`)}
  </section>`;
}

// ---------------------------------------------------------------- economy

export function renderEconomy(state) {
  const { year, currency } = state;
  const i = yi(year);
  const gdp = NATIONAL.gdpNominal[i];
  const growth = lineChart({
    labels: YEARS.map(String),
    series: [{ name: 'Pertumbuhan PDB (%)', values: NATIONAL.gdpGrowth, color: TEAL }],
    formatY: (v) => `${fmtNum(v, 1)}%`,
    unit: '%',
  });
  const nominal = barChart({
    labels: YEARS.map(String),
    values: NATIONAL.gdpNominal,
    color: AMBER,
    formatY: (v) => currency === 'USD' ? `$${fmtNum(v * 1e12 / USD_RATE / 1e12, 2)} T` : `Rp${fmtNum(v, 0)} T`,
    formatTip: (lab, v) => `PDB nominal ${lab}: ${fmtMoneyIdr(v, currency, USD_RATE)}`,
  });
  const sectorRows = [...SECTORS].sort((a, b) => b.share - a.share).map((s) => {
    const value = (gdp * s.share) / 100;
    return `<tr><td>${esc(s.name)}</td><td data-sort-value="${s.share}">${fmtNum(s.share, 1)}%</td><td data-sort-value="${value}">${fmtMoneyIdr(value, currency, USD_RATE)}</td></tr>`;
  }).join('');
  return `
  ${pageHead('Ekonomi', `PDB Indonesia ${year} mencapai ${fmtMoneyIdr(gdp, currency, USD_RATE)}, tumbuh ${fmtNum(NATIONAL.gdpGrowth[i], 2)}% secara riil. Industri pengolahan tetap penyumbang terbesar.`)}
  <section class="kpi-grid kpi-grid-3">
    ${kpiCard({ label: 'PDB nominal', value: fmtMoneyIdr(gdp, currency, USD_RATE), unit: '', delta: `Tumbuh ${fmtNum(NATIONAL.gdpGrowth[i], 2)}% riil`, spark: sparkline(NATIONAL.gdpNominal, AMBER) })}
    ${kpiCard({ label: 'PDB per kapita', value: fmtPerCapita(nationalGdpPerCapita(year), currency, USD_RATE), unit: 'per tahun', delta: `Dari ${fmtPerCapita(nationalGdpPerCapita(2015), currency, USD_RATE)} pada 2015`, spark: sparkline(YEARS.map((y) => nationalGdpPerCapita(y)), TEAL) })}
    ${kpiCard({ label: 'Pertumbuhan riil', value: fmtNum(NATIONAL.gdpGrowth[i], 2), unit: '%', delta: `Rata-rata 2015&ndash;2025: ${fmtNum(NATIONAL.gdpGrowth.reduce((a, b) => a + b, 0) / 11, 2)}%`, spark: sparkline(NATIONAL.gdpGrowth, SLATE) })}
  </section>
  <section class="grid-2">
    <article class="panel"><h2>Pertumbuhan PDB riil, 2015&ndash;2025</h2>
      <p class="panel-sub">Satu-satunya kontraksi dalam sebelas tahun terjadi pada 2020, saat pandemi.</p>
      ${growth}${sourceNote('Pertumbuhan PDB atas dasar harga konstan, persen per tahun.')}</article>
    <article class="panel"><h2>PDB nominal, 2015&ndash;2025</h2>
      <p class="panel-sub">Nilai PDB hampir berlipat dua dalam satu dekade, dari ${fmtMoneyIdr(NATIONAL.gdpNominal[0], currency, USD_RATE)} menjadi ${fmtMoneyIdr(NATIONAL.gdpNominal[10], currency, USD_RATE)}.</p>
      ${nominal}${sourceNote('PDB atas dasar harga berlaku. Gunakan tombol IDR/USD di atas untuk mengubah mata uang.')}</article>
  </section>
  <section class="panel"><h2>PDB menurut lapangan usaha, ${year}</h2>
    <p class="panel-sub">Tiga belas sektor, pangsa dijumlahkan tepat 100%.</p>
    ${stackedBar({ items: SECTORS })}
    <div class="table-wrap"><table class="data-table sortable">
      <thead><tr><th data-sort="text">Sektor</th><th data-sort="num">Pangsa PDB</th><th data-sort="num">Nilai tambah</th></tr></thead>
      <tbody>${sectorRows}
      <tr class="total-row"><td>Total</td><td>100,0%</td><td>${fmtMoneyIdr(gdp, currency, USD_RATE)}</td></tr></tbody>
    </table></div>
    ${sourceNote('Pangsa sektor dikali PDB nominal menghasilkan nilai tambah tiap sektor.')}
  </section>`;
}

// ---------------------------------------------------------------- prices

export function renderPrices(state) {
  const { year } = state;
  const i = yi(year);
  const bars = barChart({
    labels: YEARS.map(String),
    values: NATIONAL.inflation,
    color: TEAL,
    formatY: (v) => `${fmtNum(v, 0)}%`,
    formatTip: (lab, v) => `Inflasi ${lab}: ${fmtNum(v, 2)}%`,
    highlight: i,
  });
  const groups = CPI_GROUPS.map((g) => ({ label: g.name, value: g.values[i] }));
  groups.sort((a, b) => b.value - a.value);
  const groupRows = CPI_GROUPS.map((g) => `<tr><td>${esc(g.name)}</td><td data-sort-value="${g.values[i]}">${fmtNum(g.values[i], 1)}%</td><td data-sort-value="${g.values[i] - NATIONAL.inflation[i]}">${fmtChange(g.values[i] - NATIONAL.inflation[i])}</td></tr>`).join('');
  return `
  ${pageHead('Harga', `Inflasi Indonesia ${year} sebesar ${fmtNum(NATIONAL.inflation[i], 2)}% (year-on-year). Pilih tahun lain di pemilih tahun atas untuk melihat kelompok pengeluaran pada tahun itu.`)}
  <section class="kpi-grid kpi-grid-3">
    ${kpiCard({ label: `Inflasi ${year}`, value: fmtNum(NATIONAL.inflation[i], 2), unit: '% y-on-y', delta: `Rata-rata 2015&ndash;2025: ${fmtNum(NATIONAL.inflation.reduce((a, b) => a + b, 0) / 11, 2)}%`, spark: sparkline(NATIONAL.inflation, RED) })}
    ${kpiCard({ label: 'Inflasi tertinggi', value: fmtNum(Math.max(...NATIONAL.inflation), 2), unit: '% pada 2022', delta: 'Dipicu kenaikan harga energi dan pangan', spark: sparkline(NATIONAL.inflation, AMBER) })}
    ${kpiCard({ label: 'Inflasi terendah', value: fmtNum(Math.min(...NATIONAL.inflation), 2), unit: '% pada 2024', delta: 'Di bawah sasaran Bank Indonesia 2,5% &plusmn; 1%', spark: sparkline(NATIONAL.inflation, GREEN) })}
  </section>
  <section class="grid-2">
    <article class="panel"><h2>Inflasi tahunan, 2015&ndash;2025</h2>
      <p class="panel-sub">Batang yang disorot adalah tahun yang sedang dipilih (${year}).</p>
      ${bars}${sourceNote('Inflasi Indeks Harga Konsumen, persen year-on-year, Desember ke Desember.')}</article>
    <article class="panel"><h2>Inflasi per kelompok, ${year}</h2>
      <p class="panel-sub">Makanan dan transportasi biasanya paling bergejolak dari tahun ke tahun.</p>
      ${hbarChart({ items: groups, formatValue: (v) => fmtPct(v), barColor: AMBER })}${sourceNote('Inflasi per kelompok pengeluaran, persen year-on-year.')}</article>
  </section>
  <section class="panel"><h2>Rincian kelompok pengeluaran, ${year}</h2>
    <div class="table-wrap"><table class="data-table sortable">
      <thead><tr><th data-sort="text">Kelompok pengeluaran</th><th data-sort="num">Inflasi</th><th data-sort="num">Selisih vs inflasi umum</th></tr></thead>
      <tbody>${groupRows}</tbody>
    </table></div>
    ${sourceNote(`Inflasi umum ${year}: ${fmtNum(NATIONAL.inflation[i], 2)}%. Kelompok di atas umum menekan daya beli lebih kuat.`)}
  </section>`;
}

// ---------------------------------------------------------------- labour

export function renderLabour(state) {
  const { year, currency } = state;
  const i = yi(year);
  const dual = lineChart({
    labels: YEARS.map(String),
    series: [
      { name: 'Pengangguran (%)', values: NATIONAL.unemployment, color: RED },
      { name: 'Partisipasi angkatan kerja (%)', values: NATIONAL.lfpr, color: TEAL },
    ],
    formatY: (v) => `${fmtNum(v, 0)}%`,
    unit: '%',
  });
  const wages = [...PROVINCES].sort((a, b) => b.wage - a.wage);
  const wageRows = wages.map((p, idx) => `<tr><td>${idx + 1}</td><td><a href="#/province/${p.slug}">${esc(p.name)}</a></td>`
    + `<td data-sort-value="${p.wage}">${fmtWage(p.wage, currency, USD_RATE)}</td>`
    + `<td data-sort-value="${provinceUnemployment(p, year)}">${fmtPct(provinceUnemployment(p, year))}</td></tr>`).join('');
  return `
  ${pageHead('Tenaga Kerja', `Tingkat pengangguran terbuka ${year} sebesar ${fmtNum(NATIONAL.unemployment[i], 2)}%, dengan partisipasi angkatan kerja ${fmtNum(NATIONAL.lfpr[i], 2)}%. Upah minimum tertinggi ada di DKI Jakarta.`)}
  <section class="kpi-grid kpi-grid-3">
    ${kpiCard({ label: 'Pengangguran terbuka', value: fmtNum(NATIONAL.unemployment[i], 2), unit: '%', delta: `${fmtChange(NATIONAL.unemployment[i] - NATIONAL.unemployment[Math.max(0, i - 1)])} dari ${YEARS[Math.max(0, i - 1)]}`, spark: sparkline(NATIONAL.unemployment, RED) })}
    ${kpiCard({ label: 'Partisipasi angkatan kerja', value: fmtNum(NATIONAL.lfpr[i], 2), unit: '%', delta: `Naik dari ${fmtNum(NATIONAL.lfpr[0], 2)}% pada 2015`, spark: sparkline(NATIONAL.lfpr, TEAL) })}
    ${kpiCard({ label: 'Upah minimum tertinggi', value: fmtWage(Math.max(...PROVINCES.map((p) => p.wage)), currency, USD_RATE), unit: 'DKI Jakarta / bln', delta: `Terendah: ${fmtWage(Math.min(...PROVINCES.map((p) => p.wage)), currency, USD_RATE)} (Jawa Tengah)`, spark: sparkline(PROVINCES.map((p) => p.wage).sort((a, b) => a - b), AMBER) })}
  </section>
  <section class="panel"><h2>Pengangguran dan partisipasi, 2015&ndash;2025</h2>
    <p class="panel-sub">Pengangguran melonjak pada 2020 saat pandemi, lalu turun tiap tahun hingga 2025. Partisipasi justru naik, artinya lebih banyak penduduk usia kerja yang masuk pasar kerja.</p>
    ${dual}${sourceNote('Survei Angkatan Kerja Nasional (Sakernas), Agustus tiap tahun.')}
  </section>
  <section class="panel"><h2>Upah minimum provinsi (UMP), ${year}</h2>
    <p class="panel-sub">Klik tajuk kolom untuk mengurutkan. UMP ditetapkan tiap provinsi dan berlaku mulai 1 Januari.</p>
    <p><input class="table-search" type="search" placeholder="Cari provinsi&hellip;" data-table-filter aria-label="Cari provinsi"></p>
    <div class="table-wrap"><table class="data-table sortable">
      <thead><tr><th data-sort="num">#</th><th data-sort="text">Provinsi</th><th data-sort="num">UMP / bulan</th><th data-sort="num">Pengangguran</th></tr></thead>
      <tbody>${wageRows}</tbody>
    </table></div>
    ${sourceNote('UMP 2025 per provinsi, sebelum potongan. Gunakan tombol IDR/USD untuk melihat nilainya dalam dolar AS.')}
    <h3>Catatan survei</h3>
    <p>Angka pengangguran berasal dari Sakernas, survei rumah tangga triwulanan dengan sampel ratusan ribu rumah tangga. Pengangguran terbuka menghitung penduduk usia kerja yang tidak bekerja, sedang mencari pekerjaan, atau bersedia bekerja. Angka partisipasi mengukur penduduk usia kerja yang aktif secara ekonomi, bekerja atau mencari kerja. UMP ditetapkan pemerintah provinsi berdasarkan formula upah minimum dan diumumkan tiap akhir tahun.</p>
  </section>`;
}

// ---------------------------------------------------------------- regions

export function renderRegions(state) {
  const { year, currency } = state;
  const groups = islandGroups().map((g) => {
    const totalPop = g.provinces.reduce((s, p) => s + provincePop(p, year), 0);
    const cards = g.provinces.map((p) => `<a class="prov-card" href="#/province/${p.slug}">
      <span class="prov-name">${esc(p.name)}</span>
      <span class="prov-stat"><b>${fmtPop(provincePop(p, year))}</b> penduduk</span>
      <span class="prov-stat"><b>${fmtPerCapita(provinceGdpPerCapita(p, year), currency, USD_RATE)}</b> PDB/kapita</span>
      <span class="prov-stat"><b>${fmtPct(provinceUnemployment(p, year))}</b> pengangguran</span>
    </a>`).join('');
    return `<section class="panel"><h2>${esc(g.island)} <span class="count-badge">${g.provinces.length} provinsi &middot; ${fmtPop(totalPop)}</span></h2><div class="prov-grid">${cards}</div></section>`;
  }).join('');
  return `
  ${pageHead('Provinsi', `Semua 38 provinsi Indonesia, dikelompokkan per pulau. Klik kartu mana pun untuk halaman detail provinsi: tren penduduk, PDB per kapita, pengangguran, dan perbandingan dengan tiga provinsi tetangga.`)}
  ${groups}
  ${sourceNote(`Angka tahun ${year}. PDB per kapita mengikuti tombol IDR/USD di atas.`)}`;
}

// ---------------------------------------------------------------- province detail

export function renderProvince(state, slug) {
  const { year, currency } = state;
  const p = provinceBySlug(slug);
  if (!p) return `<section class="panel"><h1>Provinsi tidak ditemukan</h1><p>Provinsi dengan alamat itu tidak ada. <a href="#/regions">Kembali ke daftar provinsi</a>.</p></section>`;
  const i = yi(year);
  const pop = provincePop(p, year);
  const series = YEARS.map((y) => provincePop(p, y));
  const trend = lineChart({
    labels: YEARS.map(String),
    series: [{ name: 'Penduduk (juta)', values: series, color: TEAL }],
    formatY: (v) => fmtNum(v, 1),
    unit: ' jt',
  });
  const gdpSeries = YEARS.map((y) => provinceGdpPerCapita(p, y));
  const gdpLine = lineChart({
    labels: YEARS.map(String),
    series: [{ name: 'PDB per kapita (Rp jt)', values: gdpSeries, color: AMBER }],
    formatY: (v) => fmtNum(v, 0),
  });
  const unempSeries = YEARS.map((y) => provinceUnemployment(p, y));
  const unempLine = lineChart({
    labels: YEARS.map(String),
    series: [{ name: 'Pengangguran (%)', values: unempSeries, color: RED }],
    formatY: (v) => `${fmtNum(v, 1)}%`,
    unit: '%',
  });
  const neighbours = p.neighbours.map((s) => provinceBySlug(s)).filter(Boolean);
  const compareRows = [p, ...neighbours].map((q) => `<tr${q.slug === p.slug ? ' class="hl-row"' : ''}><td><a href="#/province/${q.slug}">${esc(q.name)}</a></td>`
    + `<td data-sort-value="${provincePop(q, year)}">${fmtPop(provincePop(q, year))}</td>`
    + `<td data-sort-value="${provinceDensity(q, year)}">${fmtNum(provinceDensity(q, year), 0)} /km&sup2;</td>`
    + `<td data-sort-value="${provinceGdpPerCapita(q, year)}">${fmtPerCapita(provinceGdpPerCapita(q, year), currency, USD_RATE)}</td>`
    + `<td data-sort-value="${provinceUnemployment(q, year)}">${fmtPct(provinceUnemployment(q, year))}</td>`
    + `<td data-sort-value="${q.wage}">${fmtWage(q.wage, currency, USD_RATE)}</td></tr>`).join('');
  return `
  <p class="crumbs"><a href="#/regions">Provinsi</a> &rsaquo; ${esc(p.island)} &rsaquo; <b>${esc(p.name)}</b></p>
  <header class="page-head"><h1>${esc(p.name)}</h1>
    <p class="lede">Provinsi di ${esc(p.island)} &middot; luas ${fmtNum(p.area, 0)} km&sup2; &middot; ${fmtPop(pop)} penduduk pada ${year} &middot; ${fmtNum((pop / nationalPop(year)) * 100, 1)}% dari penduduk Indonesia.</p></header>
  <section class="kpi-grid kpi-grid-3">
    ${kpiCard({ label: 'Penduduk', value: fmtPop(pop), unit: '', delta: `Tumbuh ${fmtNum(p.growth, 1)}% per tahun`, spark: sparkline(series, TEAL) })}
    ${kpiCard({ label: 'PDB per kapita', value: fmtPerCapita(provinceGdpPerCapita(p, year), currency, USD_RATE), unit: 'per tahun', delta: `Nasional: ${fmtPerCapita(nationalGdpPerCapita(year), currency, USD_RATE)}`, spark: sparkline(gdpSeries, AMBER) })}
    ${kpiCard({ label: 'Pengangguran', value: fmtPct(provinceUnemployment(p, year)), unit: '', delta: `Nasional: ${fmtPct(NATIONAL.unemployment[i])}`, spark: sparkline(unempSeries, RED) })}
  </section>
  <section class="grid-2">
    <article class="panel"><h2>Tren penduduk, 2015&ndash;2025</h2>${trend}${sourceNote('Dihitung dari penduduk 2025 dan laju tumbuh provinsi.')}</article>
    <article class="panel"><h2>PDB per kapita, 2015&ndash;2025</h2>${gdpLine}${sourceNote('Rp juta per tahun, mengikuti PDB nasional.')}</article>
  </section>
  <section class="grid-2">
    <article class="panel"><h2>Pengangguran, 2015&ndash;2025</h2>${unempLine}${sourceNote('Mengikuti pergerakan pengangguran nasional dari tingkat 2025 provinsi.')}</article>
    <article class="panel"><h2>Profil singkat</h2>
      <dl class="facts">
        <div><dt>Pulau</dt><dd>${esc(p.island)}</dd></div>
        <div><dt>Luas wilayah</dt><dd>${fmtNum(p.area, 0)} km&sup2;</dd></div>
        <div><dt>Kepadatan</dt><dd>${fmtNum(provinceDensity(p, year), 0)} jiwa/km&sup2;</dd></div>
        <div><dt>Laju tumbuh penduduk</dt><dd>${fmtNum(p.growth, 1)}% per tahun</dd></div>
        <div><dt>Upah minimum (UMP)</dt><dd>${fmtWage(p.wage, currency, USD_RATE)} / bulan</dd></div>
        <div><dt>Pangsa penduduk nasional</dt><dd>${fmtNum((pop / nationalPop(year)) * 100, 2)}%</dd></div>
      </dl>
      <p><a class="btn btn-ghost" href="#/compare?a=${p.slug}&b=${neighbours[0] ? neighbours[0].slug : 'jawa-barat'}">Bandingkan dengan ${neighbours[0] ? esc(neighbours[0].name) : 'provinsi lain'}</a></p>
    </article>
  </section>
  <section class="panel"><h2>Tiga provinsi tetangga terdekat</h2>
    <p class="panel-sub">Baris yang disorot adalah ${esc(p.name)} sendiri.</p>
    <div class="table-wrap"><table class="data-table sortable">
      <thead><tr><th data-sort="text">Provinsi</th><th data-sort="num">Penduduk</th><th data-sort="num">Kepadatan</th><th data-sort="num">PDB/kapita</th><th data-sort="num">Pengangguran</th><th data-sort="num">UMP</th></tr></thead>
      <tbody>${compareRows}</tbody>
    </table></div>
    ${sourceNote(`Angka tahun ${year}.`)}
  </section>`;
}

// ---------------------------------------------------------------- compare

export function renderCompare(state, params) {
  const { year, currency } = state;
  const pick = (key, fallback) => {
    const v = params.get(key);
    return provinceBySlug(v) ? v : fallback;
  };
  const a = provinceBySlug(pick('a', 'jawa-barat'));
  const b = provinceBySlug(pick('b', 'jawa-timur'));
  const cSlug = params.get('c');
  const c = cSlug ? provinceBySlug(cSlug) : null;
  const chosen = c ? [a, b, c] : [a, b];
  const colors = [TEAL, AMBER, SLATE];
  const optionList = (selected) => PROVINCES.map((p) => `<option value="${p.slug}"${p.slug === selected ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  const selects = `
    <label class="compare-pick">Provinsi A <select data-compare="a">${optionList(a.slug)}</select></label>
    <label class="compare-pick">Provinsi B <select data-compare="b">${optionList(b.slug)}</select></label>
    <label class="compare-pick">Provinsi C (opsional) <select data-compare="c"><option value="">Tidak ada</option>${optionList(c ? c.slug : '')}</select></label>`;
  const seriesFor = (fn) => chosen.map((p, idx) => ({ name: p.name, values: [fn(p)], color: colors[idx] }));
  const popChart = groupedBar({
    labels: ['Penduduk (juta jiwa)'],
    series: chosen.map((p, idx) => ({ name: p.name, values: [provincePop(p, year)], color: colors[idx] })),
    formatY: (v) => fmtNum(v, 0),
    formatTip: (lab, name, v) => `${name}: ${fmtPop(v)} penduduk`,
  });
  const gdpChart = groupedBar({
    labels: ['PDB per kapita (Rp jt)'],
    series: chosen.map((p, idx) => ({ name: p.name, values: [provinceGdpPerCapita(p, year)], color: colors[idx] })),
    formatY: (v) => fmtNum(v, 0),
    formatTip: (lab, name, v) => `${name}: ${fmtPerCapita(v, currency, USD_RATE)} per tahun`,
  });
  const unempChart = groupedBar({
    labels: ['Pengangguran (%)'],
    series: chosen.map((p, idx) => ({ name: p.name, values: [provinceUnemployment(p, year)], color: colors[idx] })),
    formatY: (v) => `${fmtNum(v, 1)}%`,
    formatTip: (lab, name, v) => `${name}: ${fmtPct(v)} pengangguran`,
  });
  const legend = chosen.map((p, idx) => `<span class="legend-item"><i style="background:${colors[idx]}"></i>${esc(p.name)}</span>`).join('');
  const tableRows = chosen.map((p) => `<tr><td><a href="#/province/${p.slug}">${esc(p.name)}</a></td>`
    + `<td>${fmtPop(provincePop(p, year))}</td><td>${fmtNum(provinceDensity(p, year), 0)} /km&sup2;</td>`
    + `<td>${fmtPerCapita(provinceGdpPerCapita(p, year), currency, USD_RATE)}</td>`
    + `<td>${fmtPct(provinceUnemployment(p, year))}</td><td>${fmtWage(p.wage, currency, USD_RATE)}</td>`
    + `<td>${fmtNum(p.growth, 1)}%</td></tr>`).join('');
  return `
  ${pageHead('Bandingkan Provinsi', `Pilih dua atau tiga provinsi untuk melihatnya berdampingan pada ${year}. Pilihan Anda tersimpan di alamat halaman, jadi perbandingan ini bisa dibagikan lewat tautan.`)}
  <section class="panel"><div class="compare-controls">${selects}</div>
    <p class="legend">${legend}</p>
  </section>
  <section class="grid-3">
    <article class="panel"><h2>Penduduk</h2>${popChart}</article>
    <article class="panel"><h2>PDB per kapita</h2>${gdpChart}</article>
    <article class="panel"><h2>Pengangguran</h2>${unempChart}</article>
  </section>
  <section class="panel"><h2>Tabel perbandingan, ${year}</h2>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Provinsi</th><th>Penduduk</th><th>Kepadatan</th><th>PDB/kapita</th><th>Pengangguran</th><th>UMP</th><th>Laju tumbuh</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table></div>
    ${sourceNote('UMP adalah upah minimum provinsi per bulan.')}
  </section>`;
}

// ---------------------------------------------------------------- about

export function renderAbout() {
  return `
  ${pageHead('Tentang NusaStat', 'NusaStat adalah situs statistik nasional Indonesia yang dibuat untuk menjawab pertanyaan sehari-hari tentang negeri ini: berapa penduduknya, seberapa besar ekonominya, berapa inflasinya, dan bagaimana kondisi pasar kerjanya.')}
  <section class="panel"><h2>Sumber data</h2>
    <p>Angka-angka di situs ini adalah <strong>data ilustratif berbasis angka publik gaya BPS</strong> (Badan Pusat Statistik): besaran dan trennya mengikuti publikasi BPS seperti Statistik Indonesia, Berita Resmi Statistik, dan Sakernas, tetapi tidak dikutip dari satu tabel resmi tertentu. Angka yang ditampilkan dibulatkan untuk keterbacaan, dan tahun yang tercantum adalah tahun data, bukan tahun publikasi.</p>
    <ul>
      <li><strong>Penduduk:</strong> jumlah penduduk per provinsi dan struktur umur, dengan total nasional sebagai jumlah ke-38 provinsi.</li>
      <li><strong>Ekonomi:</strong> PDB nominal dan riil, pertumbuhan, serta pangsa sektor lapangan usaha.</li>
      <li><strong>Harga:</strong> inflasi umum dan per kelompok pengeluaran dari Indeks Harga Konsumen.</li>
      <li><strong>Tenaga kerja:</strong> tingkat pengangguran terbuka, partisipasi angkatan kerja, dan upah minimum provinsi.</li>
    </ul>
  </section>
  <section class="panel"><h2>Metodologi</h2>
    <p>Semua angka tertanam di dalam situs dan dihitung di peramban Anda, tanpa permintaan jaringan apa pun. Seri tahunan tiap provinsi diturunkan dari nilai 2025 dengan laju tumbuh provinsi itu sendiri, sehingga trennya mulus dan tidak ada lompatan yang tidak dijelaskan. Pengangguran provinsi mengikuti pergerakan nasional dari titik 2025-nya; PDB per kapita provinsi mengikuti PDB nasional dan penduduk. Piramida penduduk dinormalisasi agar jumlah laki-laki dan perempuannya sama dengan total nasional 2025.</p>
    <p>Kurs acuan untuk tombol IDR/USD adalah Rp${fmtNum(USD_RATE, 0)} per dolar AS, kurs tetap yang dipakai situs ini agar angka dolarnya konsisten di semua halaman.</p>
  </section>
  <section class="panel"><h2>Catatan konsistensi</h2>
    <ul>
      <li>Jumlah penduduk ke-38 provinsi sama dengan total nasional yang ditampilkan, setiap tahun 2015&ndash;2025.</li>
      <li>Pangsa ketiga belas sektor ekonomi dijumlahkan tepat 100%.</li>
      <li>Rata-rata pengangguran provinsi yang dibobot penduduk berada dalam 0,1 poin dari angka nasional.</li>
      <li>Rata-rata PDB per kapita provinsi yang dibobot penduduk sama dengan PDB nasional dibagi penduduk.</li>
      <li>Angka tahun 2020 menunjukkan guncangan pandemi di semua seri: kontraksi PDB, lonjakan pengangguran, dan inflasi yang rendah.</li>
    </ul>
    <p>Karena angka di sini ilustratif, jangan pakai situs ini sebagai rujukan resmi untuk keputusan hukum, keuangan, atau kebijakan. Untuk angka resmi, kunjungi publikasi Badan Pusat Statistik.</p>
  </section>`;
}
