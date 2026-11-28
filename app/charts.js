// Inline SVG charts for Kettle & Coin. No chart library: each function takes
// plain numbers and returns an SVG string, so the first load stays tiny.

import { money } from "./calc.js";

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

// Donut of spending by category. segments: [{label, value, color}]
export function donutChart(segments, centerLabel, centerValue) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (!total) return "<p class=\"muted\">No spending recorded yet.</p>";
  const size = 210;
  const c = size / 2;
  let angle = 0;
  const parts = [];
  for (const seg of segments) {
    const sweep = (seg.value / total) * 360;
    if (sweep <= 0) continue;
    const end = Math.min(angle + sweep, angle + 359.9);
    parts.push(`<path d="${arcPath(c, c, 92, 58, angle, end)}" fill="${seg.color}"><title>${seg.label}: ${money(seg.value)}</title></path>`);
    angle += sweep;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, total ${money(total)}">
  ${parts.join("\n  ")}
  <text x="${c}" y="${c - 6}" text-anchor="middle" font-size="13" fill="#52645c">${centerLabel}</text>
  <text x="${c}" y="${c + 18}" text-anchor="middle" font-size="21" font-weight="700" fill="#22312b">${centerValue}</text>
</svg>`;
}

// Cumulative spending against an even budget pace, day by day.
// dailySpend: array of per-day spend (index 0 = day 1). budget: month budget.
export function paceChart(dailySpend, budget, daysInMonth, today) {
  const w = 560;
  const h = 240;
  const padL = 52;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxY = Math.max(budget, dailySpend.reduce((a, b) => a + b, 0)) * 1.08;
  const x = (day) => padL + (day / daysInMonth) * plotW;
  const y = (val) => padT + plotH - (val / maxY) * plotH;

  let cumulative = 0;
  const points = [`${x(0).toFixed(1)},${y(0).toFixed(1)}`];
  for (let d = 1; d <= today; d += 1) {
    cumulative += dailySpend[d - 1] ?? 0;
    points.push(`${x(d).toFixed(1)},${y(cumulative).toFixed(1)}`);
  }
  const paceLine = `${x(0).toFixed(1)},${y(0).toFixed(1)} ${x(daysInMonth).toFixed(1)},${y(budget).toFixed(1)}`;
  const gridVals = [0, 0.25, 0.5, 0.75, 1].map((f) => budget * f);
  const grid = gridVals.map((v) => `
  <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${w - padR}" y2="${y(v).toFixed(1)}" stroke="#e3dac7" stroke-width="1"/>
  <text x="${padL - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#52645c">${money(v)}</text>`).join("");
  const todayX = x(today).toFixed(1);

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Cumulative spending versus even budget pace" style="max-width:${w}px">
  ${grid}
  <polyline points="${paceLine}" fill="none" stroke="#c9bfa3" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="${(w - padR).toFixed(1)}" y="${(y(budget) - 8).toFixed(1)}" text-anchor="end" font-size="11" fill="#8a7c55">even pace to ${money(budget)}</text>
  <polyline points="${points.join(" ")}" fill="none" stroke="#0e4f45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <line x1="${todayX}" y1="${padT}" x2="${todayX}" y2="${padT + plotH}" stroke="#e09a2b" stroke-width="2"/>
  <circle cx="${todayX}" cy="${y(cumulative).toFixed(1)}" r="5" fill="#e09a2b" stroke="#fff" stroke-width="2"/>
  <text x="${todayX}" y="${padT + plotH + 18}" text-anchor="middle" font-size="11" fill="#52645c">today · day ${today}</text>
  <text x="${padL}" y="${padT + plotH + 18}" font-size="11" fill="#52645c">Nov 1</text>
  <text x="${w - padR}" y="${padT + plotH + 18}" text-anchor="end" font-size="11" fill="#52645c">Nov ${daysInMonth}</text>
</svg>`;
}

// Small horizontal split bar for the 50/30/20 check.
export function splitBar(parts) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cells = parts.map((p) => {
    const pct = Math.max(0, (p.value / total) * 100);
    return `<div style="flex:${pct} 1 0;background:${p.color};min-width:${pct > 0 ? 2 : 0}px" title="${p.label}: ${money(p.value)}"></div>`;
  }).join("");
  return `<div style="display:flex;height:1.4rem;border-radius:999px;overflow:hidden;background:#eee5cf" role="img" aria-label="Needs, wants and savings split">${cells}</div>`;
}
