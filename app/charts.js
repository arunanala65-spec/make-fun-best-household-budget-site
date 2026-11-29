// Kettle & Coin charts: small inline-SVG builders. Each takes plain
// numbers and returns an SVG string; no library, no network, no canvas.
import { CATEGORY_COLORS } from "./data.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Donut of spending by category with a centre total.
export function donutChart(rows, centreLabel) {
  const total = rows.reduce((s, r) => s + r.used, 0) || 1;
  const R = 70, C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = rows.filter((r) => r.used > 0).map((r) => {
    const frac = r.used / total;
    const seg = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${CATEGORY_COLORS[r.cat]}" stroke-width="26" stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}" transform="rotate(-90 90 90)"/>`;
    offset += frac;
    return seg;
  }).join("");
  return `<svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Spending by category">${arcs}` +
    `<text x="90" y="86" text-anchor="middle" class="donut-centre">${esc(centreLabel)}</text>` +
    `<text x="90" y="106" text-anchor="middle" class="donut-sub">spent so far</text></svg>`;
}

// One budget bar: fill = share used, tick = where an even pace would be.
export function budgetBar(pct, pacePct, over) {
  const w = Math.min(pct, 100);
  const cls = over ? "bar-fill over" : pct >= 85 ? "bar-fill warn" : "bar-fill";
  return `<div class="bar" role="img" aria-label="${pct}% of budget used">` +
    `<div class="${cls}" style="width:${w}%"></div>` +
    `<div class="bar-tick" style="left:${Math.min(pacePct, 100)}%" title="Even pace for today"></div></div>`;
}

// Cumulative spend vs even budget pace, for the monthly report.
export function paceChart(series, budgetTotal) {
  const W = 640, H = 240, pad = 34;
  const maxY = Math.max(budgetTotal, ...series.map((p) => p.actual)) * 1.05;
  const x = (day) => pad + ((day - 1) / 29) * (W - pad * 2);
  const y = (v) => H - pad - (v / maxY) * (H - pad * 2);
  const line = (key) => series.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  const today = series[series.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" class="pace" role="img" aria-label="Cumulative spending pace">` +
    `<line x1="${pad}" y1="${y(0)}" x2="${W - pad}" y2="${y(0)}" class="axis"/>` +
    `<path d="${line("even")}" class="pace-even" fill="none"/>` +
    `<path d="${line("actual")}" class="pace-actual" fill="none"/>` +
    `<circle cx="${x(today.day)}" cy="${y(today.actual)}" r="5" class="pace-dot"/>` +
    `<text x="${pad}" y="${H - 8}" class="chart-label">Nov 1</text>` +
    `<text x="${W - pad}" y="${H - 8}" text-anchor="end" class="chart-label">Nov 30</text>` +
    `<text x="${W - pad}" y="${pad - 10}" text-anchor="end" class="chart-label">Budget $${Math.round(budgetTotal).toLocaleString("en-US")}</text></svg>`;
}

// Horizontal 50/30/20-style split bar with labelled segments.
export function splitBar(parts) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const segs = parts.map((p) =>
    `<div class="split-seg" style="width:${((p.value / total) * 100).toFixed(1)}%;background:${p.color}" title="${esc(p.label)}"></div>`).join("");
  const legend = parts.map((p) =>
    `<span class="split-key"><i style="background:${p.color}"></i>${esc(p.label)} ${Math.round((p.value / total) * 100)}%</span>`).join("");
  return `<div class="split-bar">${segs}</div><div class="split-legend">${legend}</div>`;
}

// November spending heatmap: one cell per day, darker = more spent.
export function heatmap(days, today, fmt) {
  const max = Math.max(...days, 1);
  const cells = days.map((v, i) => {
    const day = i + 1;
    const level = v === 0 ? 0 : Math.min(4, 1 + Math.floor((v / max) * 3.999));
    const future = day > today ? " future" : "";
    const title = day > today ? `Nov ${day} — still to come` : `Nov ${day} — ${fmt(v)} spent`;
    return `<div class="heat heat-${level}${future}" title="${title}"><span>${day}</span></div>`;
  }).join("");
  return `<div class="heatmap">${cells}</div>` +
    `<div class="heat-legend"><span>Less</span><i class="heat heat-0"></i><i class="heat heat-1"></i><i class="heat heat-2"></i><i class="heat heat-3"></i><i class="heat heat-4"></i><span>More</span></div>`;
}
