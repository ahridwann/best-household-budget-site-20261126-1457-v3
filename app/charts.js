// Rupiah Ledger — charts.js
// Hand-drawn inline SVG charts: a spending donut and horizontal/vertical bars.
// No library, no canvas, no network — pure SVG strings the views drop into the page.

import { formatNumber, formatPercent, formatRupiah, formatShort } from './format.js';

function polar(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function arcPath(cx, cy, outer, inner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, outer, startAngle);
  const [x2, y2] = polar(cx, cy, outer, endAngle);
  const [x3, y3] = polar(cx, cy, inner, endAngle);
  const [x4, y4] = polar(cx, cy, inner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    'M', x1.toFixed(2), y1.toFixed(2),
    'A', outer, outer, 0, large, 1, x2.toFixed(2), y2.toFixed(2),
    'L', x3.toFixed(2), y3.toFixed(2),
    'A', inner, inner, 0, large, 0, x4.toFixed(2), y4.toFixed(2),
    'Z',
  ].join(' ');
}

export function donutChart(segments, size = 200) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 4;
  const inner = outer - 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="No spending yet">`
      + `<circle cx="${cx}" cy="${cy}" r="${(outer + inner) / 2}" fill="none" stroke="#E3E6EC" stroke-width="30"/>`
      + `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-centre-top">Rp 0</text>`
      + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-centre-sub">spent</text></svg>`;
  }
  let angle = 0;
  const parts = segments.map((seg) => {
    const sweep = (seg.value / total) * 360;
    const start = angle;
    angle += sweep;
    const end = angle;
    const label = sweep >= 24 ? segmentLabel(cx, cy, (outer + inner) / 2, start, end, formatPercent(seg.value, total)) : '';
    return `<path d="${arcPath(cx, cy, outer, inner, start, end)}" fill="${seg.color}"><title>${seg.name}: ${formatNumber(seg.value)}</title></path>${label}`;
  });
  const centre = `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-centre-top">${formatShort(total)}</text>`
    + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-centre-sub">spent in Nov</text>`;
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category">${parts.join('')}${centre}</svg>`;
}

function segmentLabel(cx, cy, radius, startAngle, endAngle, text) {
  const mid = (startAngle + endAngle) / 2;
  const [x, y] = polar(cx, cy, radius, mid);
  return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" class="donut-label">${text}</text>`;
}

export function spentVsPlannedBars(rows) {
  const max = Math.max(1, ...rows.map((row) => Math.max(row.planned, row.spent)));
  return rows.map((row) => {
    const plannedPct = Math.max(0, Math.min(100, (row.planned / max) * 100));
    const spentPct = Math.max(0, Math.min(100, (row.spent / max) * 100));
    const over = row.spent > row.planned;
    return `<div class="bar-row">
      <div class="bar-row-head"><span class="bar-row-name"><span class="dot" style="background:${row.color}"></span>${row.name}</span>`
      + `<span class="bar-row-amount">${formatRupiah(row.spent)} <span class="bar-row-of">of ${formatRupiah(row.planned)} · ${formatPercent(row.spent, row.planned)}</span></span></div>
      <div class="bar-track"><div class="bar-planned" style="width:${plannedPct.toFixed(1)}%"></div>`
      + `<div class="bar-spent${over ? ' over' : ''}" style="width:${spentPct.toFixed(1)}%"></div></div>
    </div>`;
  }).join('');
}

export function monthBars(months, onEdit) {
  const max = Math.max(1, ...months.map((month) => month.amount));
  const bars = months.map((month, index) => {
    const height = Math.max(4, Math.round((month.amount / max) * 100));
    return `<button type="button" class="month-bar" data-month-index="${index}" title="Edit ${month.label} on the Trends page" aria-label="Edit ${month.label} spending">`
      + `<span class="month-bar-value">${formatShort(month.amount)}</span>`
      + `<span class="month-bar-track"><span class="month-bar-column" style="height:${height}%"></span></span>`
      + `<span class="month-bar-label">${month.label}</span></button>`;
  }).join('');
  return `<div class="month-bars" role="group" aria-label="Monthly spending, tap a bar to edit">${bars}</div>`;
}
