// Hand-rolled SVG charts for NusaStat. No libraries, no external files.
// Every chart is a string of SVG; hover tooltips are wired by main.js
// through data-tip attributes on the interactive shapes.

function svgOpen(w, h, label) {
  // Inline SVG needs no xmlns attribute; leaving it out also keeps the
  // source free of absolute URLs, so the site loads nothing from outside.
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}">`;
}

/** Nice round step for an axis: 1, 2, 2.5, 5 or 10 times a power of ten. */
function niceStep(range, targetSteps) {
  const raw = range / targetSteps;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return step * mag;
}

function axisTicks(min, max, targetSteps = 4) {
  const step = niceStep(max - min, targetSteps);
  const start = Math.ceil(min / step) * step;
  const ticks = [];
  for (let v = start; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

function axisLabels(ticks, format) {
  return ticks.map((t) => format(t)).join(', ');
}

/** A small line sparkline, no axes. values: numbers. */
export function sparkline(values, color = '#0e4f4a', w = 160, h = 44) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const px = (i) => (i / (values.length - 1)) * (w - 6) + 3;
  const py = (v) => h - 4 - ((v - min) / span) * (h - 8);
  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
  const area = `${line} L${px(values.length - 1).toFixed(1)},${h - 2} L${px(0).toFixed(1)},${h - 2} Z`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">`
    + `<path d="${area}" fill="${color}" fill-opacity="0.10"/>`
    + `<path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<circle cx="${px(values.length - 1)}" cy="${py(values[values.length - 1])}" r="3" fill="${color}"/>`
    + `</svg>`;
}

/**
 * Multi-series line chart with axes, gridlines and hover dots.
 * series: [{ name, values, color }], labels: x labels.
 */
export function lineChart({ labels, series, width = 760, height = 300, formatY = (v) => String(v), yMin = null, yMax = null, unit = '' }) {
  const padL = 56, padR = 14, padT = 14, padB = 30;
  const all = series.flatMap((s) => s.values);
  let min = yMin !== null ? yMin : Math.min(...all);
  let max = yMax !== null ? yMax : Math.max(...all);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.08;
  min -= pad; max += pad;
  const iw = width - padL - padR, ih = height - padT - padB;
  const px = (i) => padL + (i / (labels.length - 1)) * iw;
  const py = (v) => padT + (1 - (v - min) / (max - min)) * ih;
  const ticks = axisTicks(min, max, 4);
  let out = svgOpen(width, height, 'Line chart');
  out += ticks.map((t) => {
    const y = py(t);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e3ddd2" stroke-width="1"/>`
      + `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7280">${formatY(t)}</text>`;
  }).join('');
  out += labels.map((lab, i) => `<text x="${px(i).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${lab}</text>`).join('');
  for (const s of series) {
    const d = s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    out += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    out += s.values.map((v, i) => `<circle class="chart-dot" cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="8" fill="transparent" data-tip="${s.name} ${labels[i]}: ${formatY(v)}${unit}"/>`
      + `<circle cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="3.5" fill="#fff" stroke="${s.color}" stroke-width="2"/>`).join('');
  }
  return out + '</svg>';
}

/** Vertical bar chart with value labels on hover. */
export function barChart({ labels, values, width = 760, height = 300, color = '#0e4f4a', formatY = (v) => String(v), formatTip = null, highlight = -1 }) {
  const padL = 56, padR = 10, padT = 14, padB = 30;
  const min = Math.min(0, ...values);
  const max = Math.max(...values);
  const iw = width - padL - padR, ih = height - padT - padB;
  const py = (v) => padT + (1 - (v - min) / (max - min || 1)) * ih;
  const slot = iw / values.length;
  const bw = Math.min(46, slot * 0.62);
  const ticks = axisTicks(min, max, 4);
  let out = svgOpen(width, height, 'Bar chart');
  out += ticks.map((t) => `<line x1="${padL}" y1="${py(t).toFixed(1)}" x2="${width - padR}" y2="${py(t).toFixed(1)}" stroke="#e3ddd2" stroke-width="1"/>`
    + `<text x="${padL - 8}" y="${(py(t) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7280">${formatY(t)}</text>`).join('');
  out += values.map((v, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const y = py(Math.max(v, 0));
    const base = py(0);
    const tip = formatTip ? formatTip(labels[i], v) : `${labels[i]}: ${formatY(v)}`;
    const fill = i === highlight ? '#c97a1e' : color;
    return `<rect class="chart-bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, base - y).toFixed(1)}" rx="3" fill="${fill}" data-tip="${tip}"/>`
      + `<text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${labels[i]}</text>`;
  }).join('');
  return out + '</svg>';
}

/** Horizontal bar chart, good for ranked lists. items: [{ label, value, color? }]. */
export function hbarChart({ items, width = 760, formatValue = (v) => String(v), maxValue = null, barColor = '#0e4f4a', rowH = 34, labelW = 150 }) {
  const max = maxValue || Math.max(...items.map((d) => d.value));
  const height = items.length * rowH + 8;
  const bw = width - labelW - 90;
  let out = svgOpen(width, height, 'Ranked bar chart');
  out += items.map((d, i) => {
    const y = 6 + i * rowH;
    const w = Math.max(2, (d.value / max) * bw);
    return `<text x="0" y="${y + 15}" font-size="12" fill="#1c2b2a">${d.label}</text>`
      + `<rect class="chart-bar" x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="20" rx="4" fill="${d.color || barColor}" data-tip="${d.label}: ${formatValue(d.value)}"/>`
      + `<text x="${labelW + w + 8}" y="${y + 15}" font-size="12" font-weight="600" fill="#1c2b2a">${formatValue(d.value)}</text>`;
  }).join('');
  return out + '</svg>';
}

/** One horizontal stacked bar for sector shares, with a legend table below it. */
export function stackedBar({ items, width = 760, height = 34 }) {
  const palette = ['#0e4f4a', '#12756a', '#1d8a7a', '#3a9e8c', '#c97a1e', '#e8a33d', '#f2c063', '#7a5c2e', '#4a6b8a', '#6b8e7a', '#9c7a4a', '#b3543f', '#8a7ba8'];
  const total = items.reduce((s, d) => s + d.share, 0);
  let x = 0;
  let out = svgOpen(width, height, 'Stacked bar of GDP by sector');
  out += items.map((d, i) => {
    const w = (d.share / total) * width;
    const rect = `<rect class="chart-bar" x="${x.toFixed(1)}" y="0" width="${Math.max(0, w - 1).toFixed(1)}" height="${height}" rx="4" fill="${palette[i % palette.length]}" data-tip="${d.name}: ${d.share.toFixed(1)}% of GDP"/>`;
    x += w;
    return rect;
  }).join('');
  return out + '</svg>';
}

/** Population pyramid: male bars left, female bars right, age groups down the middle. */
export function pyramid({ rows, width = 760, rowH = 24 }) {
  const max = Math.max(...rows.flatMap((r) => [r.male, r.female]));
  const mid = width / 2;
  const half = mid - 52;
  const height = rows.length * rowH + 30;
  let out = svgOpen(width, height, 'Population pyramid 2025');
  out += `<text x="${mid - half - 4}" y="16" text-anchor="end" font-size="12" font-weight="700" fill="#0e4f4a">Laki-laki</text>`
    + `<text x="${mid + half + 4}" y="16" font-size="12" font-weight="700" fill="#c97a1e">Perempuan</text>`;
  out += rows.map((r, i) => {
    const y = 24 + i * rowH;
    const mw = (r.male / max) * half;
    const fw = (r.female / max) * half;
    return `<rect class="chart-bar" x="${(mid - mw).toFixed(1)}" y="${y}" width="${mw.toFixed(1)}" height="${rowH - 4}" rx="2" fill="#0e4f4a" data-tip="Laki-laki ${r.group}: ${r.male.toFixed(1)} jt"/>`
      + `<rect class="chart-bar" x="${mid}" y="${y}" width="${fw.toFixed(1)}" height="${rowH - 4}" rx="2" fill="#e8a33d" data-tip="Perempuan ${r.group}: ${r.female.toFixed(1)} jt"/>`
      + `<text x="${mid}" y="${y + 14}" text-anchor="middle" font-size="11" fill="#1c2b2a">${r.group}</text>`;
  }).join('');
  return out + '</svg>';
}

/** Grouped bars for comparing provinces side by side. */
export function groupedBar({ labels, series, width = 760, height = 300, formatY = (v) => String(v), formatTip = null }) {
  const padL = 56, padR = 10, padT = 14, padB = 30;
  const max = Math.max(...series.flatMap((s) => s.values), 0);
  const iw = width - padL - padR, ih = height - padT - padB;
  const py = (v) => padT + (1 - v / (max || 1)) * ih;
  const slot = iw / labels.length;
  const bw = Math.min(34, (slot / series.length) * 0.62);
  const ticks = axisTicks(0, max, 4);
  let out = svgOpen(width, height, 'Grouped bar chart');
  out += ticks.map((t) => `<line x1="${padL}" y1="${py(t).toFixed(1)}" x2="${width - padR}" y2="${py(t).toFixed(1)}" stroke="#e3ddd2" stroke-width="1"/>`
    + `<text x="${padL - 8}" y="${(py(t) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7280">${formatY(t)}</text>`).join('');
  out += labels.map((lab, i) => {
    const groupX = padL + i * slot;
    const bars = series.map((s, j) => {
      const x = groupX + (slot - bw * series.length) / 2 + j * bw;
      const tip = formatTip ? formatTip(lab, s.name, s.values[i]) : `${s.name}, ${lab}: ${formatY(s.values[i])}`;
      return `<rect class="chart-bar" x="${x.toFixed(1)}" y="${py(s.values[i]).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, py(0) - py(s.values[i])).toFixed(1)}" rx="3" fill="${s.color}" data-tip="${tip}"/>`;
    }).join('');
    return bars + `<text x="${(groupX + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${lab}</text>`;
  }).join('');
  return out + '</svg>';
}

export { axisLabels };
