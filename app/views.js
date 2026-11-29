// Kettle & Coin — the seven ledger pages. All figures come from calc.js.
import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, BILLS, GOALS, DEBTS, ACCOUNTS, SAMPLE_CSV, monthTransactions, accountOf } from "./data.js";
import * as C from "./calc.js";
import { donut, paceChart, trendChart, compareBars, sankey, netWorthChart } from "./charts.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const catLabel = (id) => (id === "income" ? "Income" : id === "savings" ? "To savings" : CATEGORIES.find((c) => c.id === id)?.label || id);
const catColor = (id) => (id === "income" ? "#0f4c4c" : CATEGORIES.find((c) => c.id === id)?.color || "#999");

function heatmap() {
  const daily = C.dailySpend();
  const max = Math.max(...daily, 1);
  const dueDays = new Set(BILLS.map((b) => b.due));
  let cells = "";
  for (let d = 1; d <= HOUSEHOLD.daysInMonth; d++) {
    const v = daily[d - 1];
    const future = d > HOUSEHOLD.today;
    const shade = future ? "future" : v === 0 ? "zero" : v / max > 0.66 ? "hot" : v / max > 0.33 ? "warm" : "cool";
    const bill = dueDays.has(d) ? `<i class="hm-bill" title="bill due"></i>` : "";
    cells += `<div class="hm-cell ${shade}${d === HOUSEHOLD.today ? " today" : ""}" title="Nov ${d}: ${future ? "still to come" : C.fmt(v)}${dueDays.has(d) ? " · bill due" : ""}"><span>${d}${bill}</span>${!future && v > 0 ? `<b>${C.fmt(v)}</b>` : ""}</div>`;
  }
  return `<div class="hm-grid">${cells}</div><p class="hm-key"><span class="k cool"></span> light <span class="k warm"></span> medium <span class="k hot"></span> heavy · <i class="hm-bill"></i> bill due · outlined = today</p>`;
}

function budgetBars(limit = 8, cats = null, showPace = true) {
  const pace = (HOUSEHOLD.today / HOUSEHOLD.daysInMonth) * 100;
  return (cats || C.byCategory()).slice(0, limit).map((c) => {
    const pct = Math.min(100, (c.spent / c.budget) * 100);
    const over = c.spent > c.budget;
    return `<div class="bbar"><div class="bbar-top"><span class="sw" style="background:${c.color}"></span><span class="bbar-name">${c.label}</span><span class="bbar-fig">${C.fmt(c.spent)} of ${C.fmt(c.budget)} · ${Math.round((c.spent / c.budget) * 100)}%</span></div><div class="track"><div class="fill${over ? " over" : ""}" style="width:${pct.toFixed(1)}%;background:${c.color}"></div>${showPace ? `<div class="pace-tick" style="left:${pace.toFixed(1)}%"></div>` : ""}</div></div>`;
  }).join("");
}

const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const MONTH_NAMES = { Dec: "December 2025", Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June", Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November" };

export function viewOverview(state) {
  const month = state.month || "Nov";
  const md = C.monthData(month, state.txs);
  const t = C.totals(state.txs);
  const bills = C.billsSummary();
  const sr = C.savingsRate();
  const recent = state.txs.slice(-5).reverse();
  const goalsMini = GOALS.slice(0, 3).map((g) => {
    const f = C.goalForecast(g);
    return `<div class="mini-goal"><span>${esc(g.name)}</span><div class="track thin"><div class="fill" style="width:${f.pct.toFixed(0)}%;background:${g.color}"></div></div><b>${C.fmt(g.saved)} / ${C.fmt(g.target)}</b></div>`;
  }).join("");
  const pills = MONTHS.map((m) => `<button class="mpill${m === month ? " active" : ""}" data-month="${m}">${m}</button>`).join("");
  const forecastStrip = md.live
    ? `<section class="forecast ${t.spare >= 0 ? "good" : "bad"}">
    <span class="fc-stamp">${t.spare >= 0 ? "ON TRACK" : "OVER PACE"}</span>
    <p>At today's pace the month ends at <b>${C.fmt(t.projected)}</b> spent — <b>${C.fmt(Math.abs(t.spare))} ${t.spare >= 0 ? "spare" : "over"}</b>. Savings rate: <b>${sr.rate.toFixed(0)}%</b> of income (${C.fmt(sr.monthly)}/mo to goals).</p>
  </section>`
    : `<section class="forecast good">
    <span class="fc-stamp">CLOSED</span>
    <p>${MONTH_NAMES[month]} 2026 finished with <b>${C.fmt(md.left)} saved</b> — ${C.fmt(md.income)} in, ${C.fmt(md.spent)} out. Pick another month above to compare.</p>
  </section>`;
  const accountsStrip = `<section class="accounts">${ACCOUNTS.map((a) => `<button class="acct" data-acct="${a.id}" title="Show ${esc(a.name)} entries"><span>${esc(a.name)}</span><b class="${a.balance < 0 ? "neg" : ""}">${C.fmtSigned(a.balance)}</b><small>${esc(a.note)} · tap to filter</small></button>`).join("")}<div class="acct total"><span>Net worth</span><b>${C.fmt(ACCOUNTS.reduce((s, a) => s + a.balance, 0))}</b><small>all accounts together</small></div></section>`;
  return `
  <section class="monthbar"><span>Viewing</span>${pills}<span class="monthbar-note">${MONTH_NAMES[month]} 2026${md.live ? ` · live, day ${HOUSEHOLD.today} of ${HOUSEHOLD.daysInMonth}` : " · closed month"}</span></section>
  ${accountsStrip}
  <section class="kpis">
    <div class="kpi in"><span>Money in · ${month}</span><b>${C.fmt(md.income)}</b><small>${md.live ? "3 paychecks" : "closed month"}</small></div>
    <div class="kpi out"><span>Money out${md.live ? " · so far" : ""}</span><b>${C.fmt(md.spent)}</b><small>${md.live ? `day ${HOUSEHOLD.today} of ${HOUSEHOLD.daysInMonth}` : "full month"}</small></div>
    <div class="kpi left"><span>${md.live ? "Left in the kettle" : "Saved"}</span><b>${C.fmt(md.left)}</b><small>${md.live ? `${t.daysLeft} days to go` : "kept, not spent"}</small></div>
    <div class="kpi perday"><span>${md.live ? "Left per remaining day" : "Saved per day"}</span><b>${C.fmt(md.live ? t.perDay : md.left / 30)}</b><small>${md.live ? "stay under this, stay ahead" : "average across the month"}</small></div>
  </section>
  ${forecastStrip}
  <section class="grid3">
    <div class="card"><h3>Where it went · ${month}</h3><div class="donut-row">${donut(md.cats, 118)}<ul class="legend">${md.cats.slice(0, 6).map((c) => `<li><span class="sw" style="background:${c.color}"></span>${c.label} <b>${C.fmt(c.spent)}</b></li>`).join("")}</ul></div></div>
    <div class="card"><h3>Budgets${md.live ? ` vs pace <small>(tick = day ${HOUSEHOLD.today} even pace)</small>` : ` · ${month} final`}</h3>${budgetBars(6, md.cats, md.live)}</div>
    <div class="card"><h3>November, day by day</h3>${heatmap()}</div>
  </section>
  <section class="grid3">
    <div class="card"><h3>Twelve months: in vs out</h3>${trendChart(C.history(), 360, 100)}<p class="note">* November is month-to-date (day ${HOUSEHOLD.today}). Teal = in, rust = out. Click a month above to open it.</p></div>
    <div class="card"><h3>Still to pay</h3><ul class="rows">${bills.next.map((b) => `<li><span>${esc(b.name)} <small>· Nov ${b.due}</small></span><b>${C.fmt(b.amount)}</b></li>`).join("")}</ul><p class="note">Total still due: <b>${C.fmt(bills.dueTotal)}</b> · all bills ${C.fmt(bills.yearly)}/year</p><h3 class="sub">Savings goals</h3>${goalsMini}</div>
    <div class="card"><h3>Latest activity</h3><ul class="rows">${recent.map(([d, label, cat, amt]) => `<li><span><span class="sw" style="background:${catColor(cat)}"></span>${esc(label)} <small>· Nov ${d}</small></span><b class="${amt < 0 ? "neg" : "pos"}">${C.fmtSigned(amt)}</b></li>`).join("")}</ul><p class="note">Full ledger on the Transactions page — search, filter, add your own.</p></div>
  </section>`;
}

export function viewTransactions(state) {
  const month = state.month || "Nov";
  const live = month === "Nov";
  const monthTxs = live ? state.txs : monthTransactions(month);
  const q = (state.q || "").toLowerCase();
  const cat = state.cat || "all";
  const sort = state.sort || "date-desc";
  const acct = state.acct || "all";
  let rows = monthTxs.filter(([, label, c]) => (cat === "all" || c === cat) && (acct === "all" || accountOf(c) === acct) && label.toLowerCase().includes(q));
  if (sort === "date-desc") rows = rows.slice().reverse();
  if (sort === "amount-desc") rows = rows.slice().sort((a, b) => Math.abs(b[3]) - Math.abs(a[3]));
  if (sort === "amount-asc") rows = rows.slice().sort((a, b) => Math.abs(a[3]) - Math.abs(b[3]));
  const shown = rows.reduce((s, r) => s + r[3], 0);
  const recurring = C.recurringLabels(monthTxs);
  const pills = MONTHS.map((m) => `<button class="mpill${m === month ? " active" : ""}" data-month="${m}">${m}</button>`).join("");
  return `
  <section class="card">
    <h3>Import a CSV</h3>
    <p class="note">Paste rows as <code>day,label,category,amount</code> — or pick a .csv file. Imported rows join the ledger and every total updates.</p>
    <textarea id="csv-text" rows="4" class="csv-box">${esc(SAMPLE_CSV)}</textarea>
    <div class="controls"><button id="csv-import" class="primary">Import these rows</button><label class="file-label">or choose a file <input id="csv-file" type="file" accept=".csv,text/csv"></label><span id="csv-msg" class="note"></span></div>
  </section>
  <section class="card">
    <h2>Transactions <small>· ${MONTH_NAMES[month]} 2026 · ${monthTxs.length} entries${live ? "" : " · closed month, read-only"}</small></h2>
    <div class="monthbar" style="margin-bottom:10px"><span>Month</span>${pills}</div>
    <div class="controls">
      <input id="tx-q" type="search" placeholder="Search the ledger…" value="${esc(state.q || "")}">
      <select id="tx-cat"><option value="all">All categories</option><option value="income">Income</option>${CATEGORIES.map((c) => `<option value="${c.id}"${cat === c.id ? " selected" : ""}>${c.label}</option>`).join("")}</select>
      <select id="tx-acct"><option value="all">All accounts</option>${ACCOUNTS.map((a) => `<option value="${a.id}"${acct === a.id ? " selected" : ""}>${a.name}</option>`).join("")}</select>
      <select id="tx-sort">
        <option value="date-desc"${sort === "date-desc" ? " selected" : ""}>Newest first</option>
        <option value="date-asc"${sort === "date-asc" ? " selected" : ""}>Oldest first</option>
        <option value="amount-desc"${sort === "amount-desc" ? " selected" : ""}>Largest first</option>
        <option value="amount-asc"${sort === "amount-asc" ? " selected" : ""}>Smallest first</option>
      </select>
    </div>
    <p class="note">Showing ${rows.length} entries · net ${C.fmtSigned(shown)} · ↻ marks charges that repeat every month</p>
    <table class="ledger"><thead><tr><th>Day</th><th>Entry</th><th>Category</th><th>Account</th><th class="r">Amount</th><th></th></tr></thead>
    <tbody>${rows.map(([d, label, c, amt]) => `<tr><td>${month} ${d}</td><td>${esc(label)}${recurring.has(label) ? ` <span class="rec-badge">↻ recurring</span>` : ""}</td><td><span class="sw" style="background:${catColor(c)}"></span>${catLabel(c)}</td><td>${ACCOUNTS.find((a) => a.id === accountOf(c)).name}</td><td class="r ${amt < 0 ? "neg" : "pos"}">${C.fmtSigned(amt)}</td><td>${live ? `<button class="del" data-del="${esc(label)}|${d}|${amt}" title="Remove entry">×</button>` : ""}</td></tr>`).join("")}</tbody></table>
  </section>
  <section class="card">
    <h3>Add an entry</h3>
    <div class="controls add">
      <input id="add-label" type="text" placeholder="What was it?">
      <select id="add-cat"><option value="income">Income</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select>
      <input id="add-amt" type="number" min="1" step="1" placeholder="Amount $">
      <input id="add-day" type="number" min="1" max="30" value="${HOUSEHOLD.today}">
      <button id="add-btn" class="primary">Add to ledger</button>
    </div>
    <p class="note">Every total, chart and forecast on the site updates the moment you add or remove an entry.</p>
  </section>`;
}

export function viewBudgets(state) {
  const cats = C.byCategory(state.txs);
  const totalBudget = cats.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const totalSpent = cats.reduce((s, c) => s + c.spent, 0);
  return `
  <section class="card">
    <h2>Budgets <small>· drag a slider, every page follows</small></h2>
    <p class="big-line">Planned <b>${C.fmt(totalBudget)}</b> · spent <b>${C.fmt(totalSpent)}</b> · <b>${C.fmt(totalBudget - totalSpent)}</b> of headroom on day ${HOUSEHOLD.today}.</p>
    ${cats.map((c) => {
      const b = state.budgets[c.id] ?? c.budget;
      const pct = Math.min(100, (c.spent / b) * 100);
      const pace = (HOUSEHOLD.today / HOUSEHOLD.daysInMonth) * 100;
      return `<div class="budget-row">
        <div class="bbar-top"><span class="sw" style="background:${c.color}"></span><span class="bbar-name">${c.label}</span>
        <span class="bbar-fig">${C.fmt(c.spent)} spent · ${C.fmt(Math.max(0, b - c.spent))} left · ${Math.round((c.spent / b) * 100)}%</span></div>
        <div class="track"><div class="fill${c.spent > b ? " over" : ""}" style="width:${pct.toFixed(1)}%;background:${c.color}"></div><div class="pace-tick" style="left:${pace.toFixed(1)}%"></div></div>
        <div class="budget-ctl"><input type="range" min="50" max="2000" step="10" value="${b}" data-budget="${c.id}">
        <label>Budget $<input type="number" min="0" step="10" value="${b}" data-budget-num="${c.id}"></label></div>
      </div>`;
    }).join("")}
  </section>`;
}

export function viewBills(state) {
  const s = C.billsSummary();
  const rows = BILLS.slice().sort((a, b) => a.due - b.due).map((b, i) => `
    <tr class="${state.paid[i] ? "is-paid" : ""}"><td>Nov ${b.due}</td><td>${esc(b.name)}</td><td class="r">${C.fmt(b.amount)}</td><td class="r">${C.fmt(b.amount * 12)}</td>
    <td><button class="toggle" data-bill="${i}">${state.paid[i] ? "Paid ✓" : "Mark paid"}</button></td></tr>`).join("");
  const timeline = BILLS.map((b) => `<span class="tl-dot${b.paid ? " paid" : ""}" style="left:${((b.due - 1) / 29 * 100).toFixed(1)}%" title="${esc(b.name)} — Nov ${b.due}, ${C.fmt(b.amount)}"></span>`).join("");
  return `
  <section class="card">
    <h2>Bills <small>· ${BILLS.length} recurring payments</small></h2>
    <p class="big-line">Paid so far <b>${C.fmt(s.paidTotal)}</b> · still due <b>${C.fmt(s.dueTotal)}</b> · every bill together costs <b>${C.fmt(s.yearly)} a year</b>.</p>
    <div class="timeline"><span class="tl-today" style="left:${((HOUSEHOLD.today - 1) / 29 * 100).toFixed(1)}%"></span>${timeline}</div>
    <p class="note">November due-date timeline — line marks today (Nov ${HOUSEHOLD.today}); teal dots are paid, rust dots still due.</p>
    <table class="ledger"><thead><tr><th>Due</th><th>Bill</th><th class="r">Monthly</th><th class="r">Yearly</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

export function viewGoals(state) {
  return `
  <section class="card">
    <h2>Savings goals <small>· ${C.fmt(GOALS.reduce((s, g) => s + g.monthly, 0))} a month across ${GOALS.length} goals</small></h2>
    <div class="goal-grid">${GOALS.map((g, i) => {
      const saved = g.saved + (state.topups[i] || 0);
      const f = C.goalForecast({ ...g, saved });
      return `<div class="goal">
        <h3><span class="sw" style="background:${g.color}"></span>${esc(g.name)}</h3>
        <p class="goal-num">${C.fmt(saved)} <small>of ${C.fmt(g.target)}</small></p>
        <div class="track"><div class="fill" style="width:${f.pct.toFixed(0)}%;background:${g.color}"></div></div>
        <p>${f.pct.toFixed(0)}% there · ${C.fmt(f.remaining)} to go · at ${C.fmt(g.monthly)}/mo it lands <b>${f.label}</b> (${f.months} months).</p>
        <div class="goal-ctl"><button data-topup="${i}|25">+$25</button><button data-topup="${i}|50">+$50</button><button data-topup="${i}|100">+$100</button>${state.topups[i] ? `<span class="note">added ${C.fmt(state.topups[i])} this visit</span>` : ""}</div>
      </div>`;
    }).join("")}</div>
  </section>`;
}

export function viewPlanner(state) {
  const t = C.totals(state.txs);
  const pay = state.pay;
  const split = { needs: pay * 0.5, wants: pay * 0.3, save: pay * 0.2 };
  const em = C.emergencyTarget(state.emMonths);
  const base = C.avalanche(0);
  const plan = C.avalanche(state.extra);
  const savedInterest = Math.max(0, base.interest - plan.interest);
  return `
  <section class="card hero">
    <h2>Money planner</h2>
    <p class="hero-line">Debt-free by <b>${plan.label}</b></p>
    <p class="hero-sub">Avalanche plan with <b>${C.fmt(state.extra)}/mo</b> extra saves <b>${C.fmt(savedInterest)}</b> in interest and finishes <b>${base.months - plan.months} months</b> sooner than minimums alone.</p>
    ${compareBars({ label: "Interest · minimums only", value: base.interest }, { label: "Interest · avalanche plan", value: plan.interest })}
    <div class="controls"><label>Extra per month <input type="range" id="extra" min="0" max="600" step="25" value="${state.extra}"> <b>${C.fmt(state.extra)}</b></label>
    <label>Paycheck to split <input type="number" id="pay" min="0" step="50" value="${pay}"></label></div>
  </section>
  <section class="grid2">
    <div class="card"><h3>50 / 30 / 20 split of ${C.fmt(pay)}</h3>
      <ul class="rows">
        <li><span>Needs (50%) — housing, food, bills</span><b>${C.fmt(split.needs)}</b></li>
        <li><span>Wants (30%) — dining, fun</span><b>${C.fmt(split.wants)}</b></li>
        <li><span>Saving & debt (20%)</span><b>${C.fmt(split.save)}</b></li>
      </ul>
      <p class="note">This household actually saves ${C.fmt(C.savingsRate().monthly)}/mo (${C.savingsRate().rate.toFixed(0)}% of ${C.fmt(t.income)} income) — close to the 20% rule.</p>
    </div>
    <div class="card"><h3>Emergency fund target</h3>
      <p class="goal-num">${C.fmt(em.target)} <small>for ${state.emMonths} months of essentials</small></p>
      <div class="controls"><label>Months of cover <input type="range" id="em-months" min="1" max="12" step="1" value="${state.emMonths}"> <b>${state.emMonths}</b></label></div>
      <p>Essentials run <b>${C.fmt(em.essentials)}/mo</b>. Saved so far <b>${C.fmt(em.have)}</b> — gap <b>${C.fmt(em.gap)}</b>, closed in about <b>${em.atCurrent} months</b> at ${C.fmt(GOALS[0].monthly)}/mo.</p>
    </div>
  </section>
  <section class="card"><h3>The debts, highest interest first</h3>
    <table class="ledger"><thead><tr><th>Debt</th><th class="r">Balance</th><th class="r">APR</th><th class="r">Minimum</th></tr></thead>
    <tbody>${DEBTS.slice().sort((a, b) => b.apr - a.apr).map((d) => `<tr><td>${esc(d.name)}</td><td class="r">${C.fmt(d.balance)}</td><td class="r">${d.apr}%</td><td class="r">${C.fmt(d.min)}</td></tr>`).join("")}</tbody></table>
    <p class="note">Avalanche order: minimums on everything, every spare dollar at the highest APR first.</p>
  </section>`;
}

export function viewReport(state) {
  const t = C.totals(state.txs);
  const cats = C.byCategory(state.txs);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const oct = C.monthData("Oct", state.txs).cats;
  const octMap = Object.fromEntries(oct.map((c) => [c.id, c.spent]));
  return `
  <section class="card">
    <h2>November report <small>· day ${HOUSEHOLD.today} of ${HOUSEHOLD.daysInMonth}</small></h2>
    <p class="big-line">Spent <b>${C.fmt(t.spent)}</b> of <b>${C.fmt(budgetTotal)}</b> planned · forecast <b>${C.fmt(t.projected)}</b> · <b>${C.fmt(Math.abs(t.spare))} ${t.spare >= 0 ? "spare" : "over"}</b> at month end.</p>
    <div class="grid2">
      <div><h3>Spending pace</h3>${paceChart(C.cumulative(state.txs), budgetTotal, HOUSEHOLD.today, HOUSEHOLD.daysInMonth, 520, 155)}<h3 class="sub">Net worth · 12 months</h3>${netWorthChart(C.netWorth(), 520, 120)}</div>
      <div><h3>The money river · paychecks → where it went</h3>${sankey(C.incomeSources(state.txs), cats, t.left, 560, 305)}</div>
    </div>
  </section>
  <section class="grid2">
    <div class="card"><h3>Twelve months: in vs out</h3>${trendChart(C.history(), 460, 150)}<p class="note">* November month-to-date. The household saved money in ${C.history().filter(([, i, s]) => i > s).length} of the last 12 months — net worth up from ${C.fmt(C.netWorth()[0][1])} to ${C.fmt(C.netWorth().at(-1)[1])}.</p></div>
    <div class="card"><h3>November vs October, by category</h3>
      <table class="ledger"><thead><tr><th>Category</th><th class="r">Nov</th><th class="r">Oct</th><th class="r">Change</th></tr></thead>
      <tbody>${cats.map((c) => { const o = octMap[c.id] || 0; const d = c.spent - o; return `<tr><td><span class="sw" style="background:${c.color}"></span>${c.label}</td><td class="r">${C.fmt(c.spent)}</td><td class="r">${C.fmt(o)}</td><td class="r ${d <= 0 ? "pos" : "neg"}">${d <= 0 ? "−" : "+"}${C.fmt(Math.abs(d))}</td></tr>`; }).join("")}</tbody></table>
    </div>
  </section>
  <section class="card"><h3>Ways to keep more of it</h3><ul class="tips">${C.tips().map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`;
}
