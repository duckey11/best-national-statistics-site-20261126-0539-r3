// NusaStat shell: hash routing, global year + currency state, global search,
// sortable and filterable tables, compare controls, and chart tooltips.
import { YEARS, PROVINCES, provinceBySlug } from './data.js';
import { esc } from './format.js';
import { renderDashboard, renderPopulation, renderEconomy, renderPrices, renderLabour, renderRegions, renderProvince, renderCompare, renderAbout } from './views.js';

const state = { year: 2025, currency: 'IDR' };
const app = document.getElementById('app');
const yearSelect = document.getElementById('year-select');
const searchInput = document.getElementById('global-search');
const searchResults = document.getElementById('search-results');
const tooltip = document.getElementById('tooltip');

const PAGES = [
  { route: '', label: 'Dashboard', hint: 'angka kunci nasional' },
  { route: 'population', label: 'Penduduk', hint: 'piramida dan 38 provinsi' },
  { route: 'economy', label: 'Ekonomi', hint: 'PDB dan sektor' },
  { route: 'prices', label: 'Harga', hint: 'inflasi dan IHK' },
  { route: 'labour', label: 'Tenaga Kerja', hint: 'pengangguran dan upah' },
  { route: 'regions', label: 'Provinsi', hint: '38 provinsi per pulau' },
  { route: 'compare', label: 'Bandingkan', hint: 'provinsi berdampingan' },
  { route: 'about', label: 'Tentang', hint: 'sumber dan metodologi' },
];

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  return { segments, params: new URLSearchParams(queryPart || '') };
}

function render() {
  tooltip.hidden = true;
  const { segments, params } = parseHash();
  const [page, arg] = segments;
  let html;
  if (!page) html = renderDashboard(state);
  else if (page === 'population') html = renderPopulation(state);
  else if (page === 'economy') html = renderEconomy(state);
  else if (page === 'prices') html = renderPrices(state);
  else if (page === 'labour') html = renderLabour(state);
  else if (page === 'regions') html = renderRegions(state);
  else if (page === 'province') html = renderProvince(state, arg || '');
  else if (page === 'compare') html = renderCompare(state, params);
  else if (page === 'about') html = renderAbout(state);
  else html = `<section class="panel"><h1>Halaman tidak ditemukan</h1><p>Alamat itu tidak ada di NusaStat. <a href="#/">Kembali ke Dashboard</a>.</p></section>`;
  app.innerHTML = html;
  document.querySelectorAll('.nav-link').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '').split('?')[0];
    a.classList.toggle('active', (target === '' && !page) || target === page || (page === 'province' && target === 'regions'));
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);

// ---- Global year picker and currency toggle ----
yearSelect.addEventListener('change', () => {
  const y = Number(yearSelect.value);
  if (YEARS.includes(y)) {
    state.year = y;
    render();
  }
});

document.querySelectorAll('[data-currency]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.currency = btn.dataset.currency;
    document.querySelectorAll('[data-currency]').forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });
});

// ---- Global search: provinces and pages ----
function searchMatches(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  for (const p of PROVINCES) {
    if (p.name.toLowerCase().includes(q) || p.island.toLowerCase().includes(q)) {
      out.push({ label: p.name, sub: `${p.island} &middot; provinsi`, href: `#/province/${p.slug}` });
    }
  }
  for (const pg of PAGES) {
    if (pg.label.toLowerCase().includes(q) || pg.hint.toLowerCase().includes(q)) {
      out.push({ label: pg.label, sub: `${pg.hint} &middot; halaman`, href: `#/${pg.route}` });
    }
  }
  return out.slice(0, 8);
}

searchInput.addEventListener('input', () => {
  const matches = searchMatches(searchInput.value);
  if (matches.length === 0) {
    searchResults.innerHTML = '';
    searchResults.hidden = true;
    return;
  }
  searchResults.innerHTML = matches.map((m) => `<a href="${m.href}" class="search-hit"><span>${esc(m.label)}</span><small>${m.sub}</small></a>`).join('');
  searchResults.hidden = false;
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    searchResults.hidden = true;
    searchInput.blur();
  }
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.search-box')) searchResults.hidden = true;
});

searchResults.addEventListener('click', () => {
  searchResults.hidden = true;
  searchInput.value = '';
});

// ---- Sortable tables: click a header to sort its tbody in place ----
document.addEventListener('click', (event) => {
  const th = event.target.closest('th[data-sort]');
  if (!th) return;
  const table = th.closest('table');
  const tbody = table.querySelector('tbody');
  const index = [...th.parentElement.children].indexOf(th);
  const type = th.dataset.sort;
  const rows = [...tbody.querySelectorAll('tr')];
  const ascending = th.dataset.dir !== 'asc';
  rows.sort((ra, rb) => {
    const ca = ra.children[index];
    const cb = rb.children[index];
    if (type === 'num') {
      const va = Number(ca?.dataset.sortValue ?? ca?.textContent.replace(/[^\d.,-]/g, '').replace(',', '.') ?? 0);
      const vb = Number(cb?.dataset.sortValue ?? cb?.textContent.replace(/[^\d.,-]/g, '').replace(',', '.') ?? 0);
      return ascending ? va - vb : vb - va;
    }
    const ta = (ca?.textContent || '').trim().toLowerCase();
    const tb = (cb?.textContent || '').trim().toLowerCase();
    return ascending ? ta.localeCompare(tb, 'id') : tb.localeCompare(ta, 'id');
  });
  table.querySelectorAll('th[data-sort]').forEach((h) => { delete h.dataset.dir; h.classList.remove('sorted'); });
  th.dataset.dir = ascending ? 'asc' : 'desc';
  th.classList.add('sorted');
  tbody.append(...rows);
});

// ---- Table search boxes: filter rows by text ----
document.addEventListener('input', (event) => {
  const box = event.target.closest('[data-table-filter]');
  if (!box) return;
  const panel = box.closest('section, article');
  const table = panel ? panel.querySelector('table') : null;
  if (!table) return;
  const q = box.value.trim().toLowerCase();
  table.querySelectorAll('tbody tr').forEach((tr) => {
    tr.style.display = q === '' || tr.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});

// ---- Compare controls: update the hash so the comparison is shareable ----
document.addEventListener('change', (event) => {
  const sel = event.target.closest('select[data-compare]');
  if (!sel) return;
  const params = new URLSearchParams();
  document.querySelectorAll('select[data-compare]').forEach((s) => {
    if (s.value) params.set(s.dataset.compare, s.value);
  });
  location.hash = `#/compare?${params.toString()}`;
});

// ---- Chart tooltips ----
document.addEventListener('mouseover', (event) => {
  const el = event.target.closest('[data-tip]');
  if (!el) return;
  tooltip.textContent = el.dataset.tip;
  tooltip.hidden = false;
});

document.addEventListener('mousemove', (event) => {
  if (tooltip.hidden) return;
  const pad = 12;
  const x = Math.min(event.clientX + pad, window.innerWidth - tooltip.offsetWidth - 8);
  const y = Math.min(event.clientY + pad, window.innerHeight - tooltip.offsetHeight - 8);
  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
});

document.addEventListener('mouseout', (event) => {
  if (event.target.closest && event.target.closest('[data-tip]')) tooltip.hidden = true;
});

// Mobile nav toggle
document.getElementById('nav-toggle').addEventListener('click', () => {
  document.getElementById('main-nav').classList.toggle('open');
});
document.getElementById('main-nav').addEventListener('click', (event) => {
  if (event.target.closest('a')) document.getElementById('main-nav').classList.remove('open');
});

render();
