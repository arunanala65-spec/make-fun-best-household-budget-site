// Kettle & Coin — inline SVG charts, computed from the ledger records.
import { fmt } from "./calc.js";

export function donut(parts, size = 170) {
  const total = parts.reduce((s, p) => s + p.spent, 0) || 1;
  const r = size / 2 - 14, cx = size / 2, cy = size / 2;
  let a = -Math.PI / 2, paths = "";
  for (const p of parts) {
    if (p.spent <= 0) continue;
    const frac = p.spent / total, a2 = a + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    paths += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${p.color}"/>`;
    a = a2;
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category">${paths}<circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="#fffdf6"/><text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-num">${fmt(total)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-lab">spent</text></svg>`;
}

export function paceChart(cum, budgetTotal, today, daysInMonth, w = 560, h = 220) {
  const pad = 34, iw = w - pad * 2, ih = h - pad * 2;
  const max = Math.max(budgetTotal, ...cum) * 1.05;
  const X = (d) => pad + (d / daysInMonth) * iw;
  const Y = (v) => pad + ih - (v / max) * ih;
  const pts = cum.slice(0, today).map((v, i) => `${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const ideal = `${X(0)},${Y(0)} ${X(daysInMonth)},${Y(budgetTotal)}`;
  return `<svg viewBox="0 0 ${w} ${h}" class="pace" role="img" aria-label="Cumulative spending pace">
    <line x1="${pad}" y1="${Y(0)}" x2="${w - pad}" y2="${Y(0)}" class="axis"/>
    <polyline points="${ideal}" class="ideal"/>
    <polyline points="${pts}" class="actual"/>
    <circle cx="${X(today)}" cy="${Y(cum[today - 1])}" r="5" class="dot"/>
    <text x="${X(today)}" y="${Y(cum[today - 1]) - 12}" text-anchor="middle" class="chart-num">${fmt(cum[today - 1])}</text>
    <text x="${w - pad}" y="${Y(budgetTotal) - 8}" text-anchor="end" class="chart-lab">even pace to ${fmt(budgetTotal)}</text>
    <text x="${pad}" y="${h - 8}" class="chart-lab">Nov 1</text>
    <text x="${w - pad}" y="${h - 8}" text-anchor="end" class="chart-lab">Nov ${daysInMonth}</text>
  </svg>`;
}

export function trendChart(rows, w = 520, h = 200) {
  const pad = 30, iw = w - pad * 2, ih = h - pad * 2;
  const max = Math.max(...rows.flatMap((r) => [r[1], r[2]])) * 1.08;
  const slot = iw / rows.length, bw = slot * 0.32;
  const Y = (v) => pad + ih - (v / max) * ih;
  let bars = "";
  rows.forEach(([m, inc, sp], i) => {
    const x = pad + i * slot + slot / 2;
    bars += `<rect x="${(x - bw - 2).toFixed(1)}" y="${Y(inc).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(inc)).toFixed(1)}" class="bar-in"/>`;
    bars += `<rect x="${(x + 2).toFixed(1)}" y="${Y(sp).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(sp)).toFixed(1)}" class="${m === "Nov" ? "bar-out partial" : "bar-out"}"/>`;
    bars += `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" class="chart-lab">${m}${m === "Nov" ? " *" : ""}</text>`;
    bars += `<text x="${(x - bw / 2 - 2).toFixed(1)}" y="${(Y(inc) - 5).toFixed(1)}" text-anchor="middle" class="chart-mini">${fmt(inc)}</text>`;
    bars += `<text x="${(x + bw / 2 + 2).toFixed(1)}" y="${(Y(sp) - 5).toFixed(1)}" text-anchor="middle" class="chart-mini">${fmt(sp)}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" class="trend" role="img" aria-label="Six month income versus spending">${bars}<line x1="${pad}" y1="${Y(0)}" x2="${w - pad}" y2="${Y(0)}" class="axis"/></svg>`;
}

export function compareBars(a, b, w = 520, h = 130) {
  const max = Math.max(a.value, b.value) * 1.05;
  const bw = (v) => ((v / max) * (w - 240)).toFixed(1);
  return `<svg viewBox="0 0 ${w} ${h}" class="compare" role="img" aria-label="Payoff comparison">
    <text x="0" y="30" class="cmp-lab">${a.label}</text>
    <rect x="160" y="14" width="${bw(a.value)}" height="26" class="cmp-a"/>
    <text x="${168 + Number(bw(a.value))}" y="32" class="chart-num">${fmt(a.value)}</text>
    <text x="0" y="86" class="cmp-lab">${b.label}</text>
    <rect x="160" y="70" width="${bw(b.value)}" height="26" class="cmp-b"/>
    <text x="${168 + Number(bw(b.value))}" y="88" class="chart-num">${fmt(b.value)}</text>
  </svg>`;
}

// Money river: paychecks flow in on the left, categories (and what's
// left in the kettle) flow out on the right. Ribbon width = dollars.
export function sankey(sources, cats, left, w = 560, h = 300) {
  const pad = 8, colW = 14, labelW = 150;
  const xL = labelW, xR = w - labelW - colW;
  const totalIn = sources.reduce((s, x) => s + x.amount, 0) || 1;
  const outs = [...cats.filter((c) => c.spent > 0), { label: "Left in the kettle", spent: Math.max(0, left), color: "#d9a441" }];
  const totalOut = outs.reduce((s, x) => s + x.spent, 0) || 1;
  const scaleL = (h - pad * 2 - (sources.length - 1) * 8) / totalIn;
  const scaleR = (h - pad * 2 - (outs.length - 1) * 6) / totalOut;
  let yL = pad, yR = pad, ribbons = "", labels = "";
  const leftNodes = sources.map((s) => {
    const hh = s.amount * scaleL;
    const node = { ...s, y: yL, h: hh };
    yL += hh + 8;
    return node;
  });
  const rightNodes = outs.map((c) => {
    const hh = c.spent * scaleR;
    const node = { ...c, y: yR, h: hh };
    yR += hh + 6;
    return node;
  });
  // Each source's money is spread across outputs in proportion.
  const srcCursor = leftNodes.map((n) => n.y);
  for (const rn of rightNodes) {
    let need = rn.spent;
    leftNodes.forEach((ln, i) => {
      if (need <= 0) return;
      const share = Math.min(need, (ln.amount / totalIn) * rn.spent + 0.0001);
      const hL = share * scaleL, hR = share * scaleR;
      const y0 = srcCursor[i], y1 = rn.y + (rn.spent - need) * scaleR;
      const mx = (xL + colW + xR) / 2;
      ribbons += `<path d="M ${xL + colW} ${y0.toFixed(1)} C ${mx} ${y0.toFixed(1)}, ${mx} ${y1.toFixed(1)}, ${xR} ${y1.toFixed(1)} L ${xR} ${(y1 + hR).toFixed(1)} C ${mx} ${(y1 + hR).toFixed(1)}, ${mx} ${(y0 + hL).toFixed(1)}, ${xL + colW} ${(y0 + hL).toFixed(1)} Z" fill="${rn.color}" opacity="0.45"/>`;
      srcCursor[i] += hL;
      need -= share;
    });
  }
  for (const ln of leftNodes) {
    labels += `<rect x="${xL}" y="${ln.y.toFixed(1)}" width="${colW}" height="${ln.h.toFixed(1)}" fill="#0f4c4c"/>`;
    labels += `<text x="${xL - 8}" y="${(ln.y + ln.h / 2 + 4).toFixed(1)}" text-anchor="end" class="sk-lab">${ln.name}</text>`;
    labels += `<text x="${xL - 8}" y="${(ln.y + ln.h / 2 + 19).toFixed(1)}" text-anchor="end" class="sk-num">${fmt(ln.amount)}</text>`;
  }
  let lastLabelY = -100;
  for (const rn of rightNodes) {
    labels += `<rect x="${xR}" y="${rn.y.toFixed(1)}" width="${colW}" height="${rn.h.toFixed(1)}" fill="${rn.color}"/>`;
    const ly = Math.max(rn.y + rn.h / 2, lastLabelY + 27);
    lastLabelY = ly;
    labels += `<text x="${xR + colW + 8}" y="${(ly + 1).toFixed(1)}" class="sk-lab">${rn.label}</text>`;
    labels += `<text x="${xR + colW + 8}" y="${(ly + 14).toFixed(1)}" class="sk-num">${fmt(rn.spent)}</text>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" class="sankey" role="img" aria-label="Money flow from paychecks to categories">${ribbons}${labels}</svg>`;
}

// Net-worth line: one point per month, area filled to the axis.
export function netWorthChart(series, w = 460, h = 150) {
  const pad = 30, iw = w - pad * 2, ih = h - pad * 2;
  const vals = series.map((s) => s[1]);
  const min = Math.min(...vals) * 0.97, max = Math.max(...vals) * 1.02;
  const X = (i) => pad + (i / (series.length - 1)) * iw;
  const Y = (v) => pad + ih - ((v - min) / (max - min)) * ih;
  const pts = series.map(([, v], i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area = `${pad},${Y(min)} ${pts} ${X(series.length - 1)},${Y(min)}`;
  const last = series[series.length - 1];
  const labels = series.map(([m], i) => i % 2 === 0 || i === series.length - 1
    ? `<text x="${X(i).toFixed(1)}" y="${h - 8}" text-anchor="middle" class="chart-lab">${m}</text>` : "").join("");
  return `<svg viewBox="0 0 ${w} ${h}" class="networth" role="img" aria-label="Net worth over twelve months">
    <polygon points="${area}" class="nw-area"/><polyline points="${pts}" class="nw-line"/>
    <circle cx="${X(series.length - 1)}" cy="${Y(last[1])}" r="4.5" class="dot"/>
    <text x="${X(series.length - 1)}" y="${Y(last[1]) - 10}" text-anchor="end" class="chart-num">${fmt(last[1])}</text>${labels}</svg>`;
}
