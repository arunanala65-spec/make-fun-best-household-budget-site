// Page templates for Kettle & Coin. Each view returns an HTML string built
// from the live state; main.js wires the controls after every render.

import { HOUSEHOLD, categoryName } from "./data.js";
import {
  money, moneySigned, percent, spentByCategory, totals, pace, kindSplit,
  goalForecast, debtPayoff, essentialsTotal, monthComparison, insights,
  billsDueSoon, formatDate,
} from "./calc.js";
import { donutChart, paceChart, splitBar } from "./charts.js";

function barRow(name, spent, budget, color) {
  const pct = budget ? Math.min(100, (spent / budget) * 100) : 0;
  const cls = spent > budget ? "over" : pct > 85 ? "near" : "";
  const left = budget - spent;
  return `<div class="bar-row">
    <div class="bar-top"><span class="name"><span class="swatch" style="display:inline-block;width:.7rem;height:.7rem;border-radius:3px;background:${color};margin-right:.4rem"></span>${name}</span>
    <span class="nums">${money(spent)} of ${money(budget)} · ${left >= 0 ? `${money(left)} left` : `<span class="neg">${money(-left)} over</span>`}</span></div>
    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct.toFixed(1)}%"></div></div>
  </div>`;
}

function pageHead(title, blurb) {
  return `<div class="page-head"><h1>${title}</h1><p>${blurb}</p></div>`;
}

/* ---------------- Overview ---------------- */

export function dashboardView(state) {
  const t = totals(state);
  const p = pace(state);
  const spent = spentByCategory(state);
  const segments = state.categories
    .map((c) => ({ label: c.name, value: spent[c.id] ?? 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const legend = segments.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<span class="amt">${money(s.value)} · ${percent(s.value, t.spent)}%</span></li>`).join("");
  const bars = state.categories
    .map((c) => ({ c, s: spent[c.id] ?? 0 }))
    .sort((a, b) => b.s / b.c.budget - a.s / a.c.budget)
    .slice(0, 6)
    .map(({ c, s }) => barRow(c.name, s, c.budget, c.color))
    .join("");
  const due = billsDueSoon(state).slice(0, 4)
    .map((b) => `<li><span>${b.name}<br><span class="when">due Nov ${b.dueDay}${b.autopay ? " · autopay" : " · pay manually"}</span></span><strong>${money(b.amount, { cents: true })}</strong></li>`)
    .join("");
  const goals = state.goals.slice(0, 3).map((g) => {
    const f = goalForecast(g);
    return `<div class="bar-row"><div class="bar-top"><span class="name">${g.name}</span><span class="nums">${money(g.saved)} of ${money(g.target)} · ${f.pct}%</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${f.pct}%"></div></div></div>`;
  }).join("");
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
    .map((tx) => `<tr><td>${formatDate(tx.date)}</td><td>${tx.label}</td><td class="hide-phone">${categoryName(tx.category)}</td><td class="num ${tx.amount > 0 ? "pos" : ""}">${moneySigned(tx.amount)}</td></tr>`)
    .join("");
  const paceNote = p.ahead >= 0
    ? `<span class="pill good">${money(p.ahead)} under pace</span> Spending is below the even-pace line for day ${HOUSEHOLD.dayOfMonth}.`
    : `<span class="pill bad">${money(-p.ahead)} over pace</span> Spending is ahead of the even-pace line for day ${HOUSEHOLD.dayOfMonth}.`;

  return `${pageHead("November at a glance", `${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Day ${HOUSEHOLD.dayOfMonth} of ${HOUSEHOLD.daysInMonth}, with ${p.daysLeft} days left in the month.`)}
  <div class="grid grid-4">
    <div class="card kpi"><div class="label">Money in</div><div class="value">${money(t.income)}</div><div class="note">Monthly paychecks, freelance work and child benefit.</div></div>
    <div class="card kpi"><div class="label">Money out</div><div class="value">${money(t.spent)}</div><div class="note">Including ${money(t.savedOut)} moved into savings.</div></div>
    <div class="card kpi ${t.left >= 0 ? "good" : "warn"}"><div class="label">Left this month</div><div class="value">${money(t.left)}</div><div class="note">Savings rate ${percent(t.savingsRate * t.income, t.income)}% of income.</div></div>
    <div class="card kpi"><div class="label">Safe to spend / day</div><div class="value">${money(p.perDayLeft)}</div><div class="note">Budget left spread over the remaining ${p.daysLeft} days.</div></div>
  </div>
  <div class="grid grid-main" style="margin-top:1rem">
    <div class="card">
      <h2>Where the money went</h2>
      <p class="sub">Every dollar out in November, by category. ${paceNote}</p>
      <div class="chart-wrap">${donutChart(segments, "Spent so far", money(t.spent))}<ul class="legend">${legend}</ul></div>
    </div>
    <div class="card">
      <h2>Budgets needing attention</h2>
      <p class="sub">The six categories closest to (or past) their limit. Retune them on the <a href="#/budgets">Budgets page</a>.</p>
      ${bars}
    </div>
  </div>
  <div class="grid grid-3" style="margin-top:1rem">
    <div class="card"><h2>Bills still to pay</h2><p class="sub">Due before November ends.</p><ul class="plain-list">${due || "<li>All bills paid — nice work.</li>"}</ul><p class="small" style="margin-top:.6rem"><a href="#/bills">See all bills →</a></p></div>
    <div class="card"><h2>Savings goals</h2><p class="sub">Progress toward each pot.</p>${goals}<p class="small" style="margin-top:.6rem"><a href="#/goals">Top up a goal →</a></p></div>
    <div class="card"><h2>Recent activity</h2><p class="sub">The latest entries in the ledger.</p><table><tbody>${recent}</tbody></table><p class="small" style="margin-top:.6rem"><a href="#/transactions">Open the full ledger →</a></p></div>
  </div>`;
}

/* ---------------- Transactions ---------------- */

export function transactionsView(state, ui) {
  const q = (ui.query ?? "").toLowerCase();
  let rows = state.transactions.filter((t) =>
    (!ui.category || t.category === ui.category) &&
    (!q || t.label.toLowerCase().includes(q) || categoryName(t.category).toLowerCase().includes(q)));
  if (ui.sort === "amount-desc") rows = [...rows].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  else if (ui.sort === "amount-asc") rows = [...rows].sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
  else rows = [...rows].sort((a, b) => b.date.localeCompare(a.date));
  const shownIn = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const shownOut = rows.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const catOptions = [`<option value="">All categories</option>`,
    `<option value="income" ${ui.category === "income" ? "selected" : ""}>Income</option>`,
    ...state.categories.map((c) => `<option value="${c.id}" ${ui.category === c.id ? "selected" : ""}>${c.name}</option>`)].join("");
  const body = rows.map((t) => `<tr>
      <td>${formatDate(t.date)}</td><td>${t.label}</td><td>${categoryName(t.category)}</td>
      <td class="num ${t.amount > 0 ? "pos" : ""}">${moneySigned(t.amount)}</td>
      <td class="num"><button class="btn ghost small" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${t.label}">Delete</button></td>
    </tr>`).join("");

  return `${pageHead("Transactions", "The full November ledger. Search it, filter by category, add what you spent today — every total on the site updates the moment you do.")}
  <div class="card" style="margin-bottom:1rem">
    <h2>Add a transaction</h2>
    <form id="add-tx-form" class="form-grid">
      <div class="field wide"><label for="tx-label">What was it?</label><input id="tx-label" name="label" required placeholder="e.g. Weekly groceries — Market Basket"></div>
      <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" step="0.01" min="0.01" required placeholder="42.50"></div>
      <div class="field"><label for="tx-kind">Money</label><select id="tx-kind" name="kind"><option value="out">Out (spending)</option><option value="in">In (income)</option></select></div>
      <div class="field"><label for="tx-category">Category</label><select id="tx-category" name="category">${state.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
      <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-24" min="2026-11-01" max="2026-11-30"></div>
      <div class="field"><label>&nbsp;</label><button class="btn" type="submit">Add transaction</button></div>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field" style="flex:1;min-width:12rem"><label for="tx-search">Search</label><input id="tx-search" data-action-input="tx-query" value="${ui.query ?? ""}" placeholder="Search labels or categories…"></div>
      <div class="field"><label for="tx-filter">Category</label><select id="tx-filter" data-action-input="tx-category">${catOptions}</select></div>
      <div class="field"><label for="tx-sort">Sort by</label><select id="tx-sort" data-action-input="tx-sort">
        <option value="date" ${ui.sort === "date" ? "selected" : ""}>Newest first</option>
        <option value="amount-desc" ${ui.sort === "amount-desc" ? "selected" : ""}>Largest first</option>
        <option value="amount-asc" ${ui.sort === "amount-asc" ? "selected" : ""}>Smallest first</option>
      </select></div>
    </div>
    <p class="sub">Showing ${rows.length} of ${state.transactions.length} entries · in ${money(shownIn, { cents: true })} · out ${money(shownOut, { cents: true })}</p>
    <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Action</th></tr></thead><tbody>${body || `<tr><td colspan="5" class="muted">Nothing matches that search yet.</td></tr>`}</tbody></table>
  </div>`;
}

/* ---------------- Budgets ---------------- */

export function budgetsView(state) {
  const spent = spentByCategory(state);
  const t = totals(state);
  const totalBudget = state.categories.reduce((s, c) => s + c.budget, 0);
  const rows = state.categories.map((c) => {
    const s = spent[c.id] ?? 0;
    const pct = c.budget ? Math.min(100, (s / c.budget) * 100) : 0;
    const cls = s > c.budget ? "over" : pct > 85 ? "near" : "";
    return `<div class="card" style="padding:1rem 1.1rem">
      <div class="goal-head"><h3><span class="swatch" style="display:inline-block;width:.8rem;height:.8rem;border-radius:3px;background:${c.color};margin-right:.45rem"></span>${c.name}</h3><span class="pill neutral">${c.kind}</span></div>
      <p class="small muted" style="margin:.3rem 0">${money(s, { cents: true })} spent · ${c.budget - s >= 0 ? `${money(c.budget - s)} left` : `<span class="neg">${money(s - c.budget)} over</span>`}</p>
      <div class="bar-track" style="margin-bottom:.7rem"><div class="bar-fill ${cls}" style="width:${pct.toFixed(1)}%"></div></div>
      <div class="field"><label for="budget-${c.id}">Monthly budget: <strong>${money(c.budget)}</strong></label>
      <input id="budget-${c.id}" type="range" min="0" max="2000" step="10" value="${c.budget}" data-action-input="budget" data-id="${c.id}">
      <input type="number" min="0" step="5" value="${c.budget}" data-action-input="budget" data-id="${c.id}" aria-label="${c.name} budget in dollars"></div>
    </div>`;
  }).join("");
  const gap = t.income - totalBudget;
  return `${pageHead("Budgets", "One limit per category. Drag a slider or type a number — the overview, pace check and report all follow.")}
  <div class="card" style="margin-bottom:1rem"><div class="split">
    <div><div class="label muted small"><strong>TOTAL BUDGET</strong></div><div class="big-num">${money(totalBudget)}</div></div>
    <div><div class="label muted small"><strong>MONTHLY INCOME</strong></div><div class="big-num">${money(t.income)}</div></div>
    <div><div class="label muted small"><strong>UNASSIGNED</strong></div><div class="big-num" style="color:${gap >= 0 ? "var(--teal-bright)" : "var(--rose)"}">${money(gap)}</div><p class="small muted">${gap >= 0 ? "Every dollar has a job, with a little to spare." : "Budgets add up to more than income — trim somewhere."}</p></div>
  </div></div>
  <div class="grid grid-2">${rows}</div>`;
}

/* ---------------- Bills ---------------- */

export function billsView(state) {
  const monthly = state.bills.reduce((s, b) => s + b.amount, 0);
  const unpaid = billsDueSoon(state);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `<tr>
      <td><strong>${b.name}</strong><br><span class="when muted small">${categoryName(b.category)} · ${b.autopay ? "autopay" : "pay manually"}</span></td>
      <td>Nov ${b.dueDay}</td>
      <td class="num">${money(b.amount, { cents: true })}</td>
      <td class="num">${money(b.amount * 12)}</td>
      <td><span class="pill ${b.paid ? "good" : b.dueDay - HOUSEHOLD.dayOfMonth <= 4 ? "bad" : "warn"}">${b.paid ? "Paid" : "Due"}</span></td>
      <td class="num"><button class="btn ${b.paid ? "ghost" : ""} small" data-action="toggle-bill" data-id="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td>
    </tr>`).join("");
  return `${pageHead("Bills & subscriptions", "Every regular bill in one place, with what it costs over a year — the view that makes forgotten subscriptions impossible to ignore.")}
  <div class="grid grid-3" style="margin-bottom:1rem">
    <div class="card kpi"><div class="label">Bills per month</div><div class="value">${money(monthly)}</div><div class="note">${state.bills.length} regular bills in total.</div></div>
    <div class="card kpi"><div class="label">Still to pay</div><div class="value">${money(unpaidTotal)}</div><div class="note">${unpaid.length} bill${unpaid.length === 1 ? "" : "s"} left before November ends.</div></div>
    <div class="card kpi"><div class="label">Bills per year</div><div class="value">${money(monthly * 12)}</div><div class="note">Cancelling one $30 subscription saves $360 a year.</div></div>
  </div>
  <div class="card"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Monthly</th><th class="num">Yearly</th><th>Status</th><th class="num">Action</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ---------------- Goals ---------------- */

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const f = goalForecast(g);
    return `<div class="card">
      <div class="goal-head"><h2>${g.name}</h2><span class="pill ${f.pct >= 100 ? "good" : "neutral"}">${f.pct}%</span></div>
      <p class="sub">${g.note}</p>
      <div class="big-num">${money(g.saved)} <span class="muted" style="font-size:1rem">of ${money(g.target)}</span></div>
      <div class="bar-track" style="margin:.6rem 0"><div class="bar-fill" style="width:${f.pct}%"></div></div>
      <p class="small">${money(f.remaining)} to go · at ${money(g.monthly)} a month it lands in <strong>${f.finishLabel}</strong> (${f.months} month${f.months === 1 ? "" : "s"}).</p>
      <div class="field" style="margin:.7rem 0"><label for="goal-${g.id}">Monthly contribution: <strong>${money(g.monthly)}</strong></label>
      <input id="goal-${g.id}" type="range" min="0" max="600" step="10" value="${g.monthly}" data-action-input="goal-monthly" data-id="${g.id}"></div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button class="btn small" data-action="goal-add" data-id="${g.id}" data-amount="25">Add $25 now</button>
        <button class="btn ghost small" data-action="goal-add" data-id="${g.id}" data-amount="50">Add $50</button>
        <button class="btn ghost small" data-action="goal-add" data-id="${g.id}" data-amount="100">Add $100</button>
      </div>
    </div>`;
  }).join("");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = state.goals.reduce((s, g) => s + g.monthly, 0);
  return `${pageHead("Savings goals", `Four pots, ${money(totalSaved)} saved of ${money(totalTarget)} planned, with ${money(totalMonthly)} a month going in. Slide a contribution up and watch the finish date move.`)}
  <div class="grid grid-2">${cards}</div>`;
}

/* ---------------- Planner ---------------- */

export function plannerView(state, ui) {
  const pay = ui.pay ?? Math.round(totals(state).income);
  const needsTarget = pay * 0.5;
  const wantsTarget = pay * 0.3;
  const savingsTarget = pay * 0.2;
  const essentials = essentialsTotal(state);
  const efMonths = ui.efMonths ?? 3;
  const efTarget = essentials * efMonths;
  const efSaved = state.goals[0]?.saved ?? 0;
  const payment = ui.debtPayment ?? 320;
  const plan = debtPayoff(state.debts, payment);
  const minimumsOnly = debtPayoff(state.debts, state.debts.reduce((s, d) => s + d.minimum, 0));
  const debtRows = state.debts.map((d) => `<tr><td><strong>${d.name}</strong></td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${money(d.minimum)}</td></tr>`).join("");
  const split = kindSplit(state);
  const splitParts = [
    { label: "Needs", value: split.byKind.needs, color: "#0e4f45" },
    { label: "Wants", value: split.byKind.wants, color: "#e09a2b" },
    { label: "Savings", value: split.byKind.savings, color: "#8a6d3b" },
  ];
  const splitLegend = splitParts.map((p) => `<li><span class="swatch" style="background:${p.color}"></span>${p.label}<span class="amt">${money(p.value)} · ${percent(p.value, split.income)}%</span></li>`).join("");

  return `${pageHead("Money planner", "Three calculators that answer the questions households actually ask: how should this paycheck be split, how big should the safety net be, and when are we debt-free?")}
  <div class="grid grid-2">
    <div class="card">
      <h2>Split the paycheck — 50/30/20</h2>
      <p class="sub">A common starting rule: half of take-home pay to needs, 30% to wants, 20% to savings and extra debt payments.</p>
      <div class="field" style="margin-bottom:.8rem"><label for="plan-pay">Monthly take-home pay: <strong>${money(pay)}</strong></label>
      <input id="plan-pay" type="range" min="2000" max="15000" step="50" value="${pay}" data-action-input="plan-pay"></div>
      <table><tbody>
        <tr><td>Needs (50%)</td><td class="num"><strong>${money(needsTarget)}</strong></td><td class="num muted">you budget ${money(essentials)}</td></tr>
        <tr><td>Wants (30%)</td><td class="num"><strong>${money(wantsTarget)}</strong></td><td class="num muted">dining, fun, shopping</td></tr>
        <tr><td>Savings (20%)</td><td class="num"><strong>${money(savingsTarget)}</strong></td><td class="num muted">goals + extra debt</td></tr>
      </tbody></table>
      <h3 style="margin-top:1rem">Your actual November split</h3>
      ${splitBar(splitParts)}
      <ul class="legend" style="margin-top:.5rem">${splitLegend}</ul>
    </div>
    <div class="card">
      <h2>Emergency fund target</h2>
      <p class="sub">Essentials (housing, food, utilities, transport, health, kids) come to ${money(essentials)} a month on your current budgets.</p>
      <div class="field" style="margin-bottom:.8rem"><label for="plan-ef">Months of cover: <strong>${efMonths}</strong></label>
      <input id="plan-ef" type="range" min="1" max="9" step="1" value="${efMonths}" data-action-input="plan-ef"></div>
      <div class="big-num">${money(efTarget)}</div>
      <p class="small">That is ${efMonths} month${efMonths === 1 ? "" : "s"} of essentials. You hold ${money(efSaved)} in the emergency pot today — ${percent(efSaved, efTarget)}% of this target, ${efSaved >= efTarget ? "fully covered." : `${money(efTarget - efSaved)} still to build.`}</p>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, percent(efSaved, efTarget))}%"></div></div>
      <p class="small muted" style="margin-top:.6rem">Single-income households often aim for 6 months; two incomes can start at 3.</p>
    </div>
  </div>
  <div class="card" style="margin-top:1rem">
    <h2>Debt payoff — avalanche method</h2>
    <p class="sub">Pay every minimum, then throw everything spare at the highest interest rate first. Drag the payment up and watch the debt-free date and interest bill shrink.</p>
    <table style="margin-bottom:.8rem"><thead><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum</th></tr></thead><tbody>${debtRows}</tbody></table>
    <div class="field" style="margin-bottom:.8rem"><label for="plan-debt">Total monthly debt payment: <strong>${money(payment)}</strong></label>
    <input id="plan-debt" type="range" min="150" max="900" step="10" value="${payment}" data-action-input="plan-debt"></div>
    ${plan.ok ? `<div class="split">
      <div><div class="label muted small"><strong>DEBT-FREE IN</strong></div><div class="big-num">${plan.months} months</div></div>
      <div><div class="label muted small"><strong>INTEREST PAID</strong></div><div class="big-num">${money(plan.interestPaid)}</div></div>
      <div><div class="label muted small"><strong>VS MINIMUMS ONLY</strong></div><div class="big-num">${minimumsOnly.ok ? `${money(Math.max(0, minimumsOnly.interestPaid - plan.interestPaid))} saved` : "—"}</div><p class="small muted">${minimumsOnly.ok ? `Minimums alone take ${minimumsOnly.months} months and ${money(minimumsOnly.interestPaid)} of interest.` : ""}</p></div>
    </div>` : `<div class="tip bad"><strong>Below the minimums</strong>The minimum payments alone come to ${money(plan.minimums)} a month. Slide the payment up to at least that.</div>`}
  </div>`;
}

/* ---------------- Report ---------------- */

export function reportView(state) {
  const daily = Array(HOUSEHOLD.daysInMonth).fill(0);
  for (const t of state.transactions) {
    if (t.amount < 0) {
      const day = Number(t.date.slice(8, 10));
      if (day >= 1 && day <= HOUSEHOLD.daysInMonth) daily[day - 1] += -t.amount;
    }
  }
  const p = pace(state);
  const cmp = monthComparison(state);
  const rows = cmp.map(({ category, now, before, delta }) => `<tr>
      <td><span class="swatch" style="display:inline-block;width:.7rem;height:.7rem;border-radius:3px;background:${category.color};margin-right:.4rem"></span>${category.name}</td>
      <td class="num">${money(now, { cents: true })}</td>
      <td class="num">${money(before, { cents: true })}</td>
      <td class="num ${delta > 0 ? "neg" : "pos"}">${delta > 0 ? "+" : "−"}${money(Math.abs(delta))}</td>
      <td class="num">${money(category.budget)}</td>
    </tr>`).join("");
  const tips = insights(state).map((tip) => `<div class="tip ${tip.tone === "good" ? "good" : tip.tone === "bad" ? "bad" : ""}"><strong>${tip.title}</strong>${tip.body}</div>`).join("");
  const split = kindSplit(state);
  const splitParts = [
    { label: "Needs", value: split.byKind.needs, color: "#0e4f45" },
    { label: "Wants", value: split.byKind.wants, color: "#e09a2b" },
    { label: "Savings", value: split.byKind.savings, color: "#8a6d3b" },
  ];

  return `${pageHead("Monthly report — November 2026", "The month in one page: pace against budget, this month against last, and the handful of moves that would change next month most.")}
  <div class="card" style="margin-bottom:1rem">
    <h2>Spending pace</h2>
    <p class="sub">Cumulative spending (solid line) against an even pace to the ${money(p.budget)} total budget (dashed). ${p.ahead >= 0 ? `You are <strong>${money(p.ahead)} under pace</strong> — room to breathe.` : `You are <strong>${money(-p.ahead)} over pace</strong> — the last ${p.daysLeft} days need care.`} Safe to spend: <strong>${money(p.perDayLeft)} a day</strong> from here.</p>
    ${paceChart(daily, p.budget, HOUSEHOLD.daysInMonth, HOUSEHOLD.dayOfMonth)}
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>November vs October, by category</h2>
      <table><thead><tr><th>Category</th><th class="num">November</th><th class="num">October</th><th class="num">Change</th><th class="num">Budget</th></tr></thead><tbody>${rows}</tbody></table>
      <h3 style="margin-top:1rem">Needs / wants / savings</h3>
      ${splitBar(splitParts)}
      <p class="small muted" style="margin-top:.5rem">Needs ${percent(split.byKind.needs, split.income)}% · Wants ${percent(split.byKind.wants, split.income)}% · Savings ${percent(split.byKind.savings, split.income)}% of income. The 50/30/20 rule of thumb is a guide, not a grade — housing costs decide most of it.</p>
    </div>
    <div class="card">
      <h2>What to do next</h2>
      <p class="sub">Computed from your own figures, biggest lever first.</p>
      ${tips}
    </div>
  </div>`;
}
