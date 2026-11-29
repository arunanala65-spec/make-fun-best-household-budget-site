// Kettle & Coin page templates: seven linked pages, all figures from calc.js.
import { CATEGORIES, CATEGORY_COLORS, HOUSEHOLD, MONTH } from "./data.js";
import {
  money, moneyExact, totals, budgetRows, totalBudget, dailySpend, forecast,
  paceSeries, monthCompare, needsWantsSavings, goalForecast, debtPayoff,
  billsSummary, savingTips,
} from "./calc.js";
import { donutChart, budgetBar, paceChart, splitBar, heatmap } from "./charts.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pacePct = Math.round((MONTH.today / MONTH.days) * 100);

function kpi(label, value, note, cls = "") {
  return `<div class="card"><div class="kpi-label">${label}</div>` +
    `<div class="kpi-value ${cls}">${value}</div><div class="kpi-note">${note}</div></div>`;
}

export function dashboardView(state) {
  const t = totals(state);
  const rows = budgetRows(state);
  const f = forecast(state);
  const bills = billsSummary(state);
  const recent = [...state.transactions].sort((a, b) => b.day - a.day).slice(0, 8);
  const topBars = rows.slice(0, 6).map((r) => `
    <div class="budget-row">
      <div class="budget-head"><span>${r.cat}</span><span><span class="pct">${r.pct}%</span> · ${money(r.used)} of ${money(r.limit)}</span></div>
      ${budgetBar(r.pct, pacePct, r.over)}
    </div>`).join("");
  const legend = rows.filter((r) => r.used > 0).map((r) =>
    `<li><i style="background:${CATEGORY_COLORS[r.cat]}"></i>${r.cat}<b>${money(r.used)}</b></li>`).join("");
  const dueList = bills.due.map((b) =>
    `<tr><td>${esc(b.name)}</td><td>Nov ${b.due}</td><td class="num">${money(b.amount)}</td></tr>`).join("");
  const goalList = state.goals.map((g) => {
    const gf = goalForecast(g);
    return `<div class="budget-row"><div class="budget-head"><span>${esc(g.name)}</span><span>${gf.pct}% · ${money(g.saved)} of ${money(g.target)}</span></div>
      <div class="progress"><div style="width:${gf.pct}%"></div></div></div>`;
  }).join("");
  const recentRows = recent.map((x) =>
    `<tr><td>Nov ${x.day}</td><td>${esc(x.desc)}</td><td>${x.cat}</td><td class="num">${x.kind === "in" ? "+" : "−"}${moneyExact(x.amount)}</td></tr>`).join("");
  return `
  <h1>${HOUSEHOLD} — ${MONTH.name}</h1>
  <p class="lede">Day ${MONTH.today} of ${MONTH.days}. Everything below is computed live from the same records — change a budget, bill or goal and the whole site updates.</p>
  <div class="grid grid-4">
    ${kpi("Money in", money(t.income), "2 salaries + freelance", "good")}
    ${kpi("Money out", money(t.spent), `${state.transactions.filter((x) => x.kind === "out").length} purchases & bills`)}
    ${kpi("Left to spend", money(t.left), `${t.daysLeft} days to go`, t.left >= 0 ? "good" : "bad")}
    ${kpi("Safe to spend / day", money(t.safePerDay), `savings rate ${t.savingsRate}%`)}
  </div>
  <div class="forecast-strip">
    <span>At the current pace (${money(f.perDay)}/day) November ends with</span>
    <strong>${money(Math.abs(f.projectedLeft))} ${f.onTrack ? "spare" : "overspent"}</strong>
    <span>· projected spend ${money(f.projectedSpend)} of ${money(t.income)} in</span>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(rows, money(t.spent))}<ul class="legend">${legend}</ul></div>
    </div>
    <div class="card"><h2>Budgets closest to their limit</h2>${topBars}
      <p class="pace-note">Black tick = even pace for day ${MONTH.today} (${pacePct}% of the month). Full list on the <a href="#/budgets">Budgets page</a>.</p>
    </div>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h2>November day by day</h2>${heatmap(dailySpend(state), MONTH.today, money)}
      <p class="pace-note">Each square is one day; darker means more spent. Rent day (Nov 1) is the darkest.</p>
    </div>
    <div class="card"><h2>Savings goals</h2>${goalList}
      <p class="pace-note">Forecasts and top-ups on the <a href="#/goals">Savings goals page</a>.</p>
    </div>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h2>Still to pay this month</h2>
      <table><tr><th>Bill</th><th>Due</th><th class="num">Amount</th></tr>${dueList}
      <tr><td colspan="2"><strong>Total still due</strong></td><td class="num"><strong>${money(bills.dueAmount)}</strong></td></tr></table>
    </div>
    <div class="card"><h2>Recent activity</h2>
      <table><tr><th>Day</th><th>What</th><th>Category</th><th class="num">Amount</th></tr>${recentRows}</table>
      <p class="pace-note">Full ledger with search and add form on the <a href="#/transactions">Transactions page</a>.</p>
    </div>
  </div>`;
}

export function transactionsView(state, ui) {
  let list = [...state.transactions];
  if (ui.query) {
    const q = ui.query.toLowerCase();
    list = list.filter((x) => x.desc.toLowerCase().includes(q) || x.cat.toLowerCase().includes(q));
  }
  if (ui.cat && ui.cat !== "All") list = list.filter((x) => x.cat === ui.cat);
  if (ui.sort === "amount-desc") list.sort((a, b) => b.amount - a.amount);
  else if (ui.sort === "amount-asc") list.sort((a, b) => a.amount - b.amount);
  else list.sort((a, b) => b.day - a.day);
  const catOptions = ["All", ...CATEGORIES, "Income"].map((c) =>
    `<option ${ui.cat === c ? "selected" : ""}>${c}</option>`).join("");
  const rows = list.map((x) => `
    <tr><td>Nov ${x.day}</td><td>${esc(x.desc)}</td><td>${x.cat}</td>
    <td class="num">${x.kind === "in" ? "+" : "−"}${moneyExact(x.amount)}</td>
    <td><button class="secondary" data-action="delete-tx" data-id="${x.id}">Delete</button></td></tr>`).join("");
  return `
  <h1>Transactions</h1>
  <p class="lede">${list.length} of ${state.transactions.length} records shown. Add, search, filter, sort or delete — every total on the site follows.</p>
  <div class="card">
    <div class="toolbar">
      <input type="search" class="grow" placeholder="Search description or category…" value="${esc(ui.query)}" data-bind="query" aria-label="Search transactions">
      <select data-bind="cat" aria-label="Filter by category">${catOptions}</select>
      <select data-bind="sort" aria-label="Sort transactions">
        <option value="day-desc" ${ui.sort === "day-desc" ? "selected" : ""}>Newest first</option>
        <option value="amount-desc" ${ui.sort === "amount-desc" ? "selected" : ""}>Largest first</option>
        <option value="amount-asc" ${ui.sort === "amount-asc" ? "selected" : ""}>Smallest first</option>
      </select>
    </div>
    <form id="add-tx" class="form-grid">
      <div><label for="tx-desc">Description</label><input id="tx-desc" type="text" required placeholder="e.g. Groceries — market"></div>
      <div><label for="tx-cat">Category</label><select id="tx-cat">${CATEGORIES.map((c) => `<option>${c}</option>`).join("")}</select></div>
      <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" required></div>
      <div><label for="tx-day">Day (1–${MONTH.days})</label><input id="tx-day" type="number" min="1" max="${MONTH.days}" value="${MONTH.today}" required></div>
      <div><button type="submit">Add transaction</button></div>
    </form>
    <table class="mt"><tr><th>Day</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr>${rows}</table>
  </div>`;
}

export function budgetsView(state) {
  const rows = budgetRows(state);
  const t = totals(state);
  const total = totalBudget(state);
  const body = rows.map((r) => `
    <div class="card">
      <div class="budget-head"><span><strong>${r.cat}</strong></span><span><span class="pct">${r.pct}%</span> · ${money(r.used)} spent · ${r.over ? `<span class="delta-up">${money(-r.left)} over</span>` : `${money(r.left)} left`}</span></div>
      ${budgetBar(r.pct, pacePct, r.over)}
      <div class="slider-row">
        <input type="range" min="0" max="2500" step="10" value="${r.limit}" data-action="budget-range" data-cat="${r.cat}" aria-label="${r.cat} budget slider">
        <input type="number" min="0" step="10" value="${r.limit}" data-action="budget-number" data-cat="${r.cat}" aria-label="${r.cat} budget amount">
      </div>
    </div>`).join("");
  return `
  <h1>Budgets</h1>
  <p class="lede">Ten category budgets for November. Drag a slider or type a number — the overview, pace chart and tips recompute instantly.</p>
  <div class="forecast-strip"><span>Total budget</span><strong>${money(total)}</strong>
    <span>against ${money(t.income)} income — ${total <= t.income ? `${money(t.income - total)} unallocated` : `${money(total - t.income)} over income`}</span></div>
  <div class="grid grid-2 mt">${body}</div>`;
}

export function billsView(state) {
  const s = billsSummary(state);
  const rows = [...state.bills].sort((a, b) => a.due - b.due).map((b) => `
    <tr><td>${esc(b.name)} ${b.autopay ? '<span class="pill">autopay</span>' : ""}</td>
    <td>Nov ${b.due}</td><td class="num">${money(b.amount)}</td><td class="num">${money(b.amount * 12)}</td>
    <td><label class="toggle"><input type="checkbox" data-action="bill-paid" data-id="${b.id}" ${b.paid ? "checked" : ""}> ${b.paid ? "Paid" : "Due"}</label></td></tr>`).join("");
  return `
  <h1>Bills</h1>
  <p class="lede">Every regular bill, what it costs a year, and what is still to pay. Tick a bill paid and the overview updates.</p>
  <div class="grid grid-3">
    ${kpi("Bills per month", money(s.monthly), `${s.totalCount} regular bills`)}
    ${kpi("Bills per year", money(s.yearly), "the number nobody adds up")}
    ${kpi("Still due in November", money(s.dueAmount), `${s.paidCount} of ${s.totalCount} paid`, s.dueAmount > 0 ? "" : "good")}
  </div>
  <div class="card mt"><table>
    <tr><th>Bill</th><th>Due</th><th class="num">Monthly</th><th class="num">Yearly</th><th>Status</th></tr>${rows}
  </table></div>`;
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const gf = goalForecast(g);
    return `<div class="card">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="pill">${gf.pct}%</span></div>
      <div class="progress"><div style="width:${gf.pct}%"></div></div>
      <p><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${money(gf.remaining)} to go<br>
      At <strong>${money(g.monthly)}/month</strong> this lands in <strong>${gf.label}</strong> (${gf.months} months).</p>
      <div class="slider-row">
        <input type="range" min="0" max="1000" step="10" value="${g.monthly}" data-action="goal-range" data-id="${g.id}" aria-label="${esc(g.name)} monthly contribution">
        <input type="number" min="0" step="10" value="${g.monthly}" data-action="goal-number" data-id="${g.id}" aria-label="${esc(g.name)} monthly amount">
      </div>
      <div class="toolbar">
        <button class="secondary" data-action="goal-topup" data-id="${g.id}" data-amount="25">+ $25</button>
        <button class="secondary" data-action="goal-topup" data-id="${g.id}" data-amount="50">+ $50</button>
        <button class="secondary" data-action="goal-topup" data-id="${g.id}" data-amount="100">+ $100</button>
      </div>
    </div>`;
  }).join("");
  return `
  <h1>Savings goals</h1>
  <p class="lede">Four pots, each with a finish-date forecast. Move a slider or tap a top-up and the forecast moves with it.</p>
  <div class="grid grid-2">${cards}</div>`;
}

export function plannerView(state) {
  const t = totals(state);
  const nws = needsWantsSavings(state);
  const split = splitBar([
    { label: "Needs", value: nws.needs, color: "#0b4f42" },
    { label: "Wants", value: nws.wants, color: "#e07a3f" },
    { label: "Savings & spare", value: nws.savings, color: "#e0b13f" },
  ]);
  const monthlyEssentials = nws.needs;
  const emergencyTarget = monthlyEssentials * 6;
  const emergency = state.goals.find((g) => g.id === "g01");
  const payoff = debtPayoff(state.debts, state.extraPayment);
  const debtRows = state.debts.map((d) =>
    `<tr><td>${esc(d.name)}</td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${money(d.minimum)}</td></tr>`).join("");
  return `
  <h1>Money planner</h1>
  <p class="lede">Three what-if tools on the household's real figures: the 50/30/20 split, an emergency-fund target, and an avalanche debt-payoff simulator.</p>
  <div class="card"><h2>Where November's income went (50/30/20 check)</h2>${split}
    <p>Needs ${money(nws.needs)} (${nws.needsPct}% — guide 50%) · Wants ${money(nws.wants)} (${nws.wantsPct}% — guide 30%) · Savings &amp; spare ${money(nws.savings)} (${nws.savingsPct}% — guide 20%).</p>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h2>Emergency fund target</h2>
      <p>Essential spending runs about <strong>${money(monthlyEssentials)}/month</strong>. Six months of cover is</p>
      <div class="big-date">${money(emergencyTarget)}</div>
      <p>You hold ${money(emergency.saved)} (${Math.round((emergency.saved / emergencyTarget) * 100)}% of that target) and add ${money(emergency.monthly)}/month — full cover in about ${goalForecast({ ...emergency, target: emergencyTarget }).label}.</p>
    </div>
    <div class="card"><h2>Debt payoff (avalanche)</h2>
      <table><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum</th></tr>${debtRows}</table>
      <div class="slider-row">
        <input type="range" min="0" max="1000" step="10" value="${state.extraPayment}" data-action="extra-range" aria-label="Extra monthly payment">
        <input type="number" min="0" step="10" value="${state.extraPayment}" data-action="extra-number" aria-label="Extra payment amount">
      </div>
      <p>Extra payment: <strong>${money(state.extraPayment)}/month</strong> on top of minimums, aimed at the highest APR first.</p>
      <div class="big-date">Debt-free by ${payoff.debtFreeLabel}</div>
      <p>${payoff.months} months · ${money(payoff.interest)} interest · saves ${money(payoff.interestSaved)} and ${payoff.monthsSaved} months vs minimums only.</p>
    </div>
  </div>`;
}

export function reportView(state) {
  const series = paceSeries(state).filter((p) => p.day <= MONTH.today);
  const cmp = monthCompare(state);
  const nws = needsWantsSavings(state);
  const tips = savingTips(state);
  const rows = cmp.map((r) => `
    <tr><td>${r.cat}</td><td class="num">${money(r.nov)}</td><td class="num">${money(r.oct)}</td>
    <td class="num ${r.delta > 0 ? "delta-up" : "delta-down"}">${r.delta > 0 ? "+" : "−"}${money(Math.abs(r.delta))}</td></tr>`).join("");
  return `
  <h1>Monthly report — ${MONTH.name}</h1>
  <p class="lede">How November is pacing against its budget, how it compares with October, and what to do about it.</p>
  <div class="card"><h2>Spending pace vs even budget pace</h2>
    ${paceChart(series, totalBudget(state))}
    <p class="pace-note">Solid line = actual cumulative spend to Nov ${MONTH.today}; dashed = spending the ${money(totalBudget(state))} budget evenly. Above the dashed line means running hot.</p>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h2>November vs October</h2>
      <table><tr><th>Category</th><th class="num">Nov</th><th class="num">Oct</th><th class="num">Change</th></tr>${rows}</table>
    </div>
    <div class="card"><h2>Needs, wants, savings</h2>
      ${splitBar([
        { label: "Needs", value: nws.needs, color: "#0b4f42" },
        { label: "Wants", value: nws.wants, color: "#e07a3f" },
        { label: "Savings & spare", value: nws.savings, color: "#e0b13f" },
      ])}
      <h2 class="mt">What to do next</h2>
      <ul class="tips">${tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </div>
  </div>`;
}
