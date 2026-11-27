// NusaStat data: all figures embedded locally, nothing fetched.
// Figures are illustrative, modelled on public BPS-style numbers for Indonesia.
// National totals are derived from the province table where noted, so the
// site stays internally consistent (province sums match the national total).

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const USD_RATE = 16300; // Rp per US dollar, reference rate used by the IDR/USD toggle.

// National series, 2015-2025. GDP in Rp trillion (nominal), the rest in percent.
export const NATIONAL = {
  gdpNominal: [11540, 12407, 13588, 14838, 15834, 15434, 16977, 19588, 20892, 21400, 22450],
  gdpGrowth: [4.88, 5.03, 5.07, 5.17, 5.02, -2.07, 3.70, 5.31, 5.05, 5.03, 5.10],
  inflation: [3.35, 3.02, 3.61, 3.13, 2.72, 1.68, 1.87, 5.51, 2.61, 1.57, 2.10],
  unemployment: [6.18, 5.61, 5.50, 5.34, 5.28, 7.07, 6.49, 5.86, 5.32, 4.91, 4.76],
  poverty: [11.13, 10.86, 10.64, 9.82, 9.22, 10.19, 9.71, 9.54, 9.36, 9.03, 8.57],
  lfpr: [65.76, 66.34, 66.67, 67.26, 68.34, 67.77, 68.08, 68.63, 69.48, 70.02, 70.35],
};

// GDP by sector, 2025, share of GDP in percent. Sums to exactly 100.
export const SECTORS = [
  { name: 'Industri Pengolahan', share: 18.9 },
  { name: 'Perdagangan Besar dan Eceran', share: 13.0 },
  { name: 'Pertanian, Kehutanan, dan Perikanan', share: 12.7 },
  { name: 'Konstruksi', share: 10.0 },
  { name: 'Pertambangan dan Penggalian', share: 9.8 },
  { name: 'Informasi dan Komunikasi', share: 4.3 },
  { name: 'Jasa Keuangan dan Asuransi', share: 4.2 },
  { name: 'Transportasi dan Pergudangan', share: 4.1 },
  { name: 'Administrasi Pemerintahan', share: 3.3 },
  { name: 'Pendidikan', share: 3.1 },
  { name: 'Real Estat', share: 2.8 },
  { name: 'Jasa Kesehatan', share: 1.2 },
  { name: 'Jasa Lainnya', share: 12.6 },
];

// Consumer-price inflation by expenditure group, 2015-2025, percent per year.
export const CPI_GROUPS = [
  { name: 'Makanan, Minuman, dan Tembakau', values: [4.2, 3.9, 3.5, 3.0, 2.4, 2.1, 2.3, 6.8, 3.4, 1.9, 2.8] },
  { name: 'Perumahan, Air, Listrik, dan Bahan Bakar', values: [3.1, 2.8, 3.0, 2.9, 2.5, 1.4, 1.6, 4.9, 2.0, 1.2, 1.7] },
  { name: 'Transportasi', values: [2.8, 2.2, 3.4, 3.8, 2.1, 0.9, 1.2, 8.9, 1.1, 0.8, 1.4] },
  { name: 'Kesehatan', values: [3.6, 3.4, 3.2, 3.0, 2.8, 2.4, 2.2, 3.1, 2.6, 2.3, 2.4] },
  { name: 'Pendidikan', values: [2.9, 2.7, 2.8, 2.6, 2.4, 1.9, 1.8, 2.5, 2.2, 2.0, 1.9] },
  { name: 'Pakaian dan Alas Kaki', values: [3.3, 3.0, 2.9, 2.7, 2.3, 1.6, 1.7, 2.8, 2.1, 1.5, 1.6] },
];

// Population pyramid, 2025, millions. Normalised in code so the two sides
// add up to the national population total for 2025.
export const PYRAMID = [
  { group: '0-4', male: 11.4, female: 10.9 },
  { group: '5-9', male: 11.9, female: 11.3 },
  { group: '10-14', male: 12.0, female: 11.4 },
  { group: '15-19', male: 11.8, female: 11.3 },
  { group: '20-24', male: 11.5, female: 11.1 },
  { group: '25-29', male: 11.2, female: 10.9 },
  { group: '30-34', male: 10.9, female: 10.7 },
  { group: '35-39', male: 10.3, female: 10.2 },
  { group: '40-44', male: 9.6, female: 9.5 },
  { group: '45-49', male: 8.7, female: 8.7 },
  { group: '50-54', male: 7.6, female: 7.7 },
  { group: '55-59', male: 6.3, female: 6.5 },
  { group: '60-64', male: 4.9, female: 5.2 },
  { group: '65-69', male: 3.5, female: 3.9 },
  { group: '70-74', male: 2.3, female: 2.7 },
  { group: '75-79', male: 1.3, female: 1.6 },
  { group: '80+', male: 0.9, female: 1.3 },
];

// The 38 provinces. pop2025 in millions, growth in percent per year,
// gdpPerCapita in Rp million per year (2025), unemployment in percent (2025),
// wage = provincial minimum wage (UMP) in Rp per month (2025), area in km2.
// neighbours: slugs of the three nearest provinces, for the detail page.
export const PROVINCES = [
  { slug: 'aceh', name: 'Aceh', island: 'Sumatera', area: 57956, pop2025: 5.55, growth: 1.2, gdpPerCapita: 54, unemployment: 5.9, wage: 3685616, neighbours: ['sumatera-utara'] },
  { slug: 'sumatera-utara', name: 'Sumatera Utara', island: 'Sumatera', area: 72981, pop2025: 16.47, growth: 1.0, gdpPerCapita: 70, unemployment: 5.2, wage: 2992559, neighbours: ['aceh', 'sumatera-barat', 'riau'] },
  { slug: 'sumatera-barat', name: 'Sumatera Barat', island: 'Sumatera', area: 42013, pop2025: 6.06, growth: 1.1, gdpPerCapita: 64, unemployment: 5.4, wage: 2994193, neighbours: ['sumatera-utara', 'riau', 'jambi'] },
  { slug: 'riau', name: 'Riau', island: 'Sumatera', area: 87024, pop2025: 7.05, growth: 1.6, gdpPerCapita: 156, unemployment: 4.0, wage: 3508776, neighbours: ['sumatera-barat', 'jambi', 'kepulauan-riau'] },
  { slug: 'kepulauan-riau', name: 'Kepulauan Riau', island: 'Sumatera', area: 8202, pop2025: 2.20, growth: 1.9, gdpPerCapita: 142, unemployment: 5.6, wage: 3623654, neighbours: ['riau', 'kepulauan-bangka-belitung', 'jambi'] },
  { slug: 'jambi', name: 'Jambi', island: 'Sumatera', area: 50058, pop2025: 3.65, growth: 1.3, gdpPerCapita: 74, unemployment: 4.3, wage: 3234535, neighbours: ['sumatera-barat', 'riau', 'sumatera-selatan'] },
  { slug: 'sumatera-selatan', name: 'Sumatera Selatan', island: 'Sumatera', area: 91592, pop2025: 9.03, growth: 1.0, gdpPerCapita: 68, unemployment: 4.2, wage: 3681571, neighbours: ['jambi', 'lampung', 'bengkulu'] },
  { slug: 'kepulauan-bangka-belitung', name: 'Kepulauan Bangka Belitung', island: 'Sumatera', area: 16424, pop2025: 1.50, growth: 1.4, gdpPerCapita: 76, unemployment: 4.6, wage: 3876000, neighbours: ['kepulauan-riau', 'sumatera-selatan', 'lampung'] },
  { slug: 'bengkulu', name: 'Bengkulu', island: 'Sumatera', area: 19919, pop2025: 2.07, growth: 1.3, gdpPerCapita: 51, unemployment: 3.8, wage: 2670039, neighbours: ['sumatera-selatan', 'lampung', 'jambi'] },
  { slug: 'lampung', name: 'Lampung', island: 'Sumatera', area: 34624, pop2025: 9.42, growth: 0.9, gdpPerCapita: 53, unemployment: 3.9, wage: 2893070, neighbours: ['sumatera-selatan', 'bengkulu', 'banten'] },
  { slug: 'dki-jakarta', name: 'DKI Jakarta', island: 'Jawa', area: 664, pop2025: 11.14, growth: 0.4, gdpPerCapita: 303, unemployment: 5.8, wage: 5396761, neighbours: ['jawa-barat', 'banten', 'jawa-tengah'] },
  { slug: 'jawa-barat', name: 'Jawa Barat', island: 'Jawa', area: 35378, pop2025: 50.02, growth: 1.1, gdpPerCapita: 66, unemployment: 6, wage: 2191238, neighbours: ['dki-jakarta', 'banten', 'jawa-tengah'] },
  { slug: 'banten', name: 'Banten', island: 'Jawa', area: 9663, pop2025: 12.91, growth: 1.7, gdpPerCapita: 74, unemployment: 6.4, wage: 2905119, neighbours: ['dki-jakarta', 'jawa-barat', 'lampung'] },
  { slug: 'jawa-tengah', name: 'Jawa Tengah', island: 'Jawa', area: 32801, pop2025: 38.28, growth: 0.7, gdpPerCapita: 51, unemployment: 4.5, wage: 2169348, neighbours: ['jawa-barat', 'di-yogyakarta', 'jawa-timur'] },
  { slug: 'di-yogyakarta', name: 'DI Yogyakarta', island: 'Jawa', area: 3133, pop2025: 3.80, growth: 0.9, gdpPerCapita: 47, unemployment: 3.9, wage: 2264080, neighbours: ['jawa-tengah', 'jawa-timur', 'jawa-barat'] },
  { slug: 'jawa-timur', name: 'Jawa Timur', island: 'Jawa', area: 47803, pop2025: 41.80, growth: 0.6, gdpPerCapita: 78, unemployment: 3.8, wage: 2305985, neighbours: ['jawa-tengah', 'di-yogyakarta', 'bali'] },
  { slug: 'bali', name: 'Bali', island: 'Bali dan Nusa Tenggara', area: 5780, pop2025: 4.41, growth: 0.9, gdpPerCapita: 68, unemployment: 3.6, wage: 2996561, neighbours: ['jawa-timur', 'nusa-tenggara-barat', 'nusa-tenggara-timur'] },
  { slug: 'nusa-tenggara-barat', name: 'Nusa Tenggara Barat', island: 'Bali dan Nusa Tenggara', area: 18572, pop2025: 5.70, growth: 1.1, gdpPerCapita: 44, unemployment: 3.4, wage: 2602931, neighbours: ['bali', 'nusa-tenggara-timur', 'jawa-timur'] },
  { slug: 'nusa-tenggara-timur', name: 'Nusa Tenggara Timur', island: 'Bali dan Nusa Tenggara', area: 47931, pop2025: 5.66, growth: 1.3, gdpPerCapita: 32, unemployment: 3.1, wage: 2328969, neighbours: ['nusa-tenggara-barat', 'maluku', 'bali'] },
  { slug: 'kalimantan-barat', name: 'Kalimantan Barat', island: 'Kalimantan', area: 147307, pop2025: 5.92, growth: 1.2, gdpPerCapita: 55, unemployment: 4.5, wage: 2878286, neighbours: ['kalimantan-tengah', 'kalimantan-timur', 'kalimantan-selatan'] },
  { slug: 'kalimantan-tengah', name: 'Kalimantan Tengah', island: 'Kalimantan', area: 153564, pop2025: 2.81, growth: 1.6, gdpPerCapita: 72, unemployment: 4.1, wage: 3473621, neighbours: ['kalimantan-barat', 'kalimantan-selatan', 'kalimantan-timur'] },
  { slug: 'kalimantan-selatan', name: 'Kalimantan Selatan', island: 'Kalimantan', area: 38744, pop2025: 4.33, growth: 1.2, gdpPerCapita: 66, unemployment: 4.3, wage: 3496194, neighbours: ['kalimantan-tengah', 'kalimantan-timur', 'kalimantan-barat'] },
  { slug: 'kalimantan-timur', name: 'Kalimantan Timur', island: 'Kalimantan', area: 127347, pop2025: 4.10, growth: 1.9, gdpPerCapita: 264, unemployment: 5.2, wage: 3493479, neighbours: ['kalimantan-selatan', 'kalimantan-tengah', 'kalimantan-utara'] },
  { slug: 'kalimantan-utara', name: 'Kalimantan Utara', island: 'Kalimantan', area: 75467, pop2025: 0.75, growth: 2.1, gdpPerCapita: 127, unemployment: 4.7, wage: 3580405, neighbours: ['kalimantan-timur', 'kalimantan-barat', 'kalimantan-tengah'] },
  { slug: 'sulawesi-utara', name: 'Sulawesi Utara', island: 'Sulawesi', area: 13892, pop2025: 2.75, growth: 0.9, gdpPerCapita: 61, unemployment: 6.0, wage: 3775000, neighbours: ['gorontalo', 'sulawesi-tengah', 'maluku-utara'] },
  { slug: 'gorontalo', name: 'Gorontalo', island: 'Sulawesi', area: 12435, pop2025: 1.26, growth: 1.2, gdpPerCapita: 47, unemployment: 3.7, wage: 3221731, neighbours: ['sulawesi-utara', 'sulawesi-tengah', 'sulawesi-barat'] },
  { slug: 'sulawesi-tengah', name: 'Sulawesi Tengah', island: 'Sulawesi', area: 61841, pop2025: 3.15, growth: 1.5, gdpPerCapita: 76, unemployment: 3.5, wage: 2915000, neighbours: ['gorontalo', 'sulawesi-barat', 'sulawesi-selatan'] },
  { slug: 'sulawesi-selatan', name: 'Sulawesi Selatan', island: 'Sulawesi', area: 46717, pop2025: 9.44, growth: 1.0, gdpPerCapita: 66, unemployment: 4.2, wage: 3657527, neighbours: ['sulawesi-tengah', 'sulawesi-barat', 'sulawesi-tenggara'] },
  { slug: 'sulawesi-barat', name: 'Sulawesi Barat', island: 'Sulawesi', area: 16787, pop2025: 1.60, growth: 1.5, gdpPerCapita: 49, unemployment: 3.2, wage: 3127994, neighbours: ['sulawesi-tengah', 'sulawesi-selatan', 'gorontalo'] },
  { slug: 'sulawesi-tenggara', name: 'Sulawesi Tenggara', island: 'Sulawesi', area: 38068, pop2025: 2.80, growth: 1.6, gdpPerCapita: 61, unemployment: 3.9, wage: 3073551, neighbours: ['sulawesi-selatan', 'sulawesi-tengah', 'maluku'] },
  { slug: 'maluku', name: 'Maluku', island: 'Maluku dan Papua', area: 46914, pop2025: 2.00, growth: 1.3, gdpPerCapita: 41, unemployment: 6.8, wage: 3141700, neighbours: ['sulawesi-tenggara', 'maluku-utara', 'papua-barat-daya'] },
  { slug: 'maluku-utara', name: 'Maluku Utara', island: 'Maluku dan Papua', area: 31983, pop2025: 1.44, growth: 1.8, gdpPerCapita: 57, unemployment: 5.1, wage: 3408000, neighbours: ['maluku', 'sulawesi-utara', 'papua-barat-daya'] },
  { slug: 'papua', name: 'Papua', island: 'Maluku dan Papua', area: 82680, pop2025: 1.13, growth: 1.9, gdpPerCapita: 64, unemployment: 4.2, wage: 4285850, neighbours: ['papua-tengah', 'papua-pegunungan', 'papua-selatan'] },
  { slug: 'papua-barat', name: 'Papua Barat', island: 'Maluku dan Papua', area: 60275, pop2025: 0.62, growth: 1.7, gdpPerCapita: 93, unemployment: 5.8, wage: 3615000, neighbours: ['papua-barat-daya', 'papua-tengah', 'maluku'] },
  { slug: 'papua-selatan', name: 'Papua Selatan', island: 'Maluku dan Papua', area: 117849, pop2025: 0.55, growth: 2.0, gdpPerCapita: 55, unemployment: 4.0, wage: 4285850, neighbours: ['papua', 'papua-tengah', 'papua-pegunungan'] },
  { slug: 'papua-tengah', name: 'Papua Tengah', island: 'Maluku dan Papua', area: 61073, pop2025: 1.40, growth: 1.9, gdpPerCapita: 51, unemployment: 4.5, wage: 4285850, neighbours: ['papua', 'papua-selatan', 'papua-barat'] },
  { slug: 'papua-pegunungan', name: 'Papua Pegunungan', island: 'Maluku dan Papua', area: 51213, pop2025: 1.47, growth: 2.2, gdpPerCapita: 29, unemployment: 3.3, wage: 4285850, neighbours: ['papua', 'papua-tengah', 'papua-selatan'] },
  { slug: 'papua-barat-daya', name: 'Papua Barat Daya', island: 'Maluku dan Papua', area: 39167, pop2025: 0.65, growth: 1.8, gdpPerCapita: 88, unemployment: 6.4, wage: 3615000, neighbours: ['papua-barat', 'maluku', 'maluku-utara'] },
];

// ---- Derived series (computed once, deterministically, from the table) ----

const yearIndex = (year) => YEARS.indexOf(year);

/** A province's population in a given year, in millions, back-projected from 2025 at its own growth rate. */
export function provincePop(province, year) {
  const steps = 2025 - year;
  return province.pop2025 / Math.pow(1 + province.growth / 100, steps);
}

/** National population per year, in millions: the sum of the provinces, so the parts always add to the whole. */
export const POPULATION = YEARS.map((year) => PROVINCES.reduce((sum, p) => sum + provincePop(p, year), 0));

/** National population in one year, in millions. */
export function nationalPop(year) {
  return POPULATION[yearIndex(year)];
}

/** A province's unemployment in a given year: its 2025 rate shifted by the national movement since 2025. */
export function provinceUnemployment(province, year) {
  const shift = NATIONAL.unemployment[yearIndex(year)] - NATIONAL.unemployment[yearIndex(2025)];
  return Math.min(9.5, Math.max(2.5, province.unemployment + shift));
}

/** A province's GDP per capita in a given year, in Rp million, scaled by national GDP growth since 2025. */
export function provinceGdpPerCapita(province, year) {
  const ratio = NATIONAL.gdpNominal[yearIndex(year)] / NATIONAL.gdpNominal[yearIndex(2025)];
  const popRatio = nationalPop(2025) / nationalPop(year);
  return province.gdpPerCapita * ratio * popRatio;
}

/** National GDP per capita in a year, in Rp million. */
export function nationalGdpPerCapita(year) {
  return (NATIONAL.gdpNominal[yearIndex(year)] * 1e6) / (nationalPop(year) * 1e6);
}

/** A province's density in a year, people per km2. */
export function provinceDensity(province, year) {
  return (provincePop(province, year) * 1e6) / province.area;
}

/** The pyramid normalised so male + female equals the national 2025 population. */
export function normalisedPyramid() {
  const raw = PYRAMID.reduce((s, r) => s + r.male + r.female, 0);
  const factor = nationalPop(2025) / raw;
  return PYRAMID.map((r) => ({ group: r.group, male: r.male * factor, female: r.female * factor }));
}

export function provinceBySlug(slug) {
  return PROVINCES.find((p) => p.slug === slug) || null;
}

export function islandGroups() {
  const order = ['Sumatera', 'Jawa', 'Bali dan Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku dan Papua'];
  return order.map((island) => ({ island, provinces: PROVINCES.filter((p) => p.island === island) }));
}
