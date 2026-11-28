// HearthLedger views: every page is built here from the in-memory model.
// Charts are inline SVG computed from the same numbers the tables show, so
// a figure can never disagree with its chart. All user text is escaped.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money0 = (n) => '$' + Math.round(Number(n)).toLocaleString('en-US');

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

// --- Donut chart: one ring segment per slice -------------------------------
export function donut(slices, centreTop, centreBottom) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = c * 0.25; // start at the top
  const rings = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const len = total > 0 ? (s.value / total) * c : 0;
      const ring = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${s.color}" stroke-width="22" stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"><title>${escape(s.name)}: ${money(s.value)}</title></circle>`;
      offset -= len;
      return ring;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 140 140" role="img" aria-label="Spending by category">
  ${rings}
  <text x="70" y="66" text-anchor="middle" class="donut-top">${escape(centreTop)}</text>
  <text x="70" y="84" text-anchor="middle" class="donut-bottom">${escape(centreBottom)}</text>
</svg>`;
}

// --- Line chart: cumulative spending against an even budget pace -----------
export function paceLine(daily, budgetTotal, daysInMonth) {
  const w = 640;
  const h = 220;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 24;
  const maxY = Math.max(budgetTotal, daily[daily.length - 1]?.cumulative ?? 0) * 1.08;
  const x = (day) => padL + ((day - 1) / (daysInMonth - 1)) * (w - padL - padR);
  const y = (v) => h - padB - (v / maxY) * (h - padT - padB);
  const points = daily.map((d) => `${x(d.day).toFixed(1)},${y(d.cumulative).toFixed(1)}`).join(' ');
  const area = `${x(1).toFixed(1)},${y(0).toFixed(1)} ${points} ${x(daily[daily.length - 1].day).toFixed(1)},${y(0).toFixed(1)}`;
  const last = daily[daily.length - 1];
  return `<svg class="linechart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Cumulative spending this month">
  <polygon points="${area}" class="line-area"></polygon>
  <line x1="${x(1)}" y1="${y(0)}" x2="${x(daysInMonth)}" y2="${y(budgetTotal)}" class="line-pace"></line>
  <polyline points="${points}" class="line-spend"></polyline>
  <circle cx="${x(last.day)}" cy="${y(last.cumulative)}" r="4" class="line-dot"></circle>
  <text x="${x(1)}" y="${h - 6}" class="line-label">1 Nov</text>
  <text x="${x(daysInMonth)}" y="${h - 6}" text-anchor="end" class="line-label">30 Nov</text>
  <text x="${x(daysInMonth) - 4}" y="${y(budgetTotal) - 6}" text-anchor="end" class="line-label">even pace to ${money0(budgetTotal)}</text>
  <text x="${x(last.day) - 4}" y="${y(last.cumulative) - 10}" text-anchor="end" class="line-label-strong">${money0(last.cumulative)} by ${last.day} Nov</text>
</svg>`;
}

// --- Shared pieces ----------------------------------------------------------
function budgetBar(cat) {
  const used = pct(cat.spent, cat.limit);
  const width = Math.min(100, used);
  const state = cat.spent > cat.limit ? 'over' : used >= 85 ? 'warn' : 'ok';
  return `<div class="bar" role="img" aria-label="${escape(cat.name)}: ${money(cat.spent)} of ${money(cat.limit)}">
    <span class="bar-fill bar-${state}" style="width:${width}%;background:${cat.color}"></span>
  </div>`;
}

function catChip(cat) {
  return `<span class="chip"><span class="chip-dot" style="background:${cat.color}"></span>${escape(cat.name)}</span>`;
}

function txnRow(t, catById, withDelete) {
  const cat = catById[t.category];
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'amt-in' : 'amt-out';
  return `<tr>
    <td class="nowrap">${escape(t.date.slice(5))}</td>
    <td>${escape(t.label)}</td>
    <td>${cat ? catChip(cat) : '<span class="chip"><span class="chip-dot" style="background:#5b8c5a"></span>Income</span>'}</td>
    <td class="num ${cls}">${sign}${money(t.amount)}</td>
    ${withDelete ? `<td class="num"><button type="button" class="btn btn-ghost btn-small" data-action="delete-txn" data-id="${escape(t.id)}" title="Remove this transaction">Remove</button></td>` : ''}
  </tr>`;
}

// --- Overview ---------------------------------------------------------------
export function dashboard(ctx) {
  const { household, categories, totals, bills, goals, recent } = ctx;
  const slices = categories
    .filter((c) => c.spent > 0)
    .map((c) => ({ name: c.name, value: c.spent, color: c.color }));
  const legend = categories
    .filter((c) => c.spent > 0)
    .map(
      (c) => `<li><span class="chip-dot" style="background:${c.color}"></span>${escape(c.name)}<span class="legend-amt">${money(c.spent)} · ${pct(c.spent, totals.expenses)}%</span></li>`,
    )
    .join('');
  const topBars = [...categories]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6)
    .map(
      (c) => `<div class="mini-row">
        <span class="mini-name">${escape(c.name)}</span>
        ${budgetBar(c)}
        <span class="mini-amt">${money0(c.spent)} <small>/ ${money0(c.limit)}</small></span>
      </div>`,
    )
    .join('');
  const unpaid = bills.filter((b) => !b.paid);
  const billRows = bills
    .map(
      (b) => `<li class="bill ${b.paid ? 'bill-paid' : 'bill-due'}">
        <span>${escape(b.name)}</span>
        <span class="bill-meta">due ${b.dueDay} Nov · ${money(b.amount)} · ${b.paid ? 'paid' : 'still to pay'}</span>
      </li>`,
    )
    .join('');
  const goalCards = goals
    .map((g) => {
      const p = pct(g.saved, g.target);
      return `<div class="goal-mini">
        <div class="goal-mini-head"><strong>${escape(g.name)}</strong><span>${p}%</span></div>
        <div class="bar"><span class="bar-fill" style="width:${Math.min(100, p)}%;background:${g.color}"></span></div>
        <p>${money0(g.saved)} of ${money0(g.target)} · ${money0(g.monthly)}/month</p>
      </div>`;
    })
    .join('');

  return `<section class="hero">
    <div>
      <h1>${escape(household.monthLabel)} at a glance</h1>
      <p class="lede">${escape(household.name)} — ${escape(household.members)}. Every figure below is live: add a transaction or change a budget and this page updates.</p>
    </div>
    <a class="btn btn-primary" href="#/transactions">Add a transaction</a>
  </section>

  <section class="stat-grid" aria-label="Month summary">
    <article class="stat"><h2>Money in</h2><p class="stat-num in">${money(totals.income)}</p><p class="stat-note">Two salaries + freelance work</p></article>
    <article class="stat"><h2>Money out</h2><p class="stat-num out">${money(totals.expenses)}</p><p class="stat-note">Including ${money0(totals.saved)} moved to savings</p></article>
    <article class="stat"><h2>Left to spend</h2><p class="stat-num">${money(totals.left)}</p><p class="stat-note">${money0(totals.budgetTotal - totals.expenses)} of the ${money0(totals.budgetTotal)} plan unused</p></article>
    <article class="stat"><h2>Savings rate</h2><p class="stat-num">${totals.savingsRate}%</p><p class="stat-note">of income set aside this month</p></article>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donut(slices, money0(totals.expenses), 'spent in Nov')}
        <ul class="legend">${legend}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Biggest categories vs plan</h2>
      ${topBars}
      <p class="card-link"><a href="#/budgets">See every budget →</a></p>
    </section>
  </div>

  <div class="grid-2">
    <section class="card">
      <h2>Recent activity</h2>
      <table class="table"><tbody>${recent.map((t) => txnRow(t, ctx.catById, false)).join('')}</tbody></table>
      <p class="card-link"><a href="#/transactions">All transactions →</a></p>
    </section>
    <section class="card">
      <h2>Regular bills</h2>
      <ul class="bills">${billRows}</ul>
      <p class="card-note">${unpaid.length} still to pay this month, totalling ${money(unpaid.reduce((s, b) => s + b.amount, 0))}.</p>
    </section>
  </div>

  <section class="card">
    <h2>Savings goals</h2>
    <div class="goal-grid">${goalCards}</div>
    <p class="card-link"><a href="#/goals">Adjust goals →</a></p>
  </section>`;
}

// --- Transactions -----------------------------------------------------------
export function transactionsView(ctx) {
  const { categories, filtered, filters, totals } = ctx;
  const options = (selected) =>
    ['<option value="all">All categories</option>']
      .concat(
        categories.map(
          (c) => `<option value="${c.id}" ${selected === c.id ? 'selected' : ''}>${escape(c.name)}</option>`,
        ),
      )
      .concat(`<option value="income" ${selected === 'income' ? 'selected' : ''}>Income</option>`)
      .join('');
  const catOptions = categories
    .map((c) => `<option value="${c.id}">${escape(c.name)}</option>`)
    .join('');
  const rows = filtered.length
    ? filtered.map((t) => txnRow(t, ctx.catById, true)).join('')
    : '<tr><td colspan="5" class="empty">No transactions match those filters. Try a wider search, or add one below.</td></tr>';
  const shownOut = filtered.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIn = filtered.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);

  return `<section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every movement in November 2026. Filter by category, search by name, or add something new — totals and budgets update everywhere at once.</p>
  </section>

  <section class="card">
    <div class="filter-row">
      <label>Category
        <select id="f-category" data-filter="category">${options(filters.category)}</select>
      </label>
      <label>Type
        <select id="f-kind" data-filter="kind">
          <option value="all" ${filters.kind === 'all' ? 'selected' : ''}>Income &amp; spending</option>
          <option value="expense" ${filters.kind === 'expense' ? 'selected' : ''}>Spending only</option>
          <option value="income" ${filters.kind === 'income' ? 'selected' : ''}>Income only</option>
        </select>
      </label>
      <label class="grow">Search
        <input id="f-search" data-filter="search" type="search" placeholder="e.g. groceries, rent, dentist…" value="${escape(filters.search)}">
      </label>
      <button type="button" class="btn" data-action="reset-filters">Reset filters</button>
    </div>
    <p class="filter-summary">Showing ${filtered.length} of ${ctx.allCount} transactions · in ${money(shownIn)} · out ${money(shownOut)} · month total out ${money(totals.expenses)}</p>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="add-form">
      <label>Date <input name="date" type="date" value="2026-11-25" min="2026-11-01" max="2026-11-30" required></label>
      <label class="grow">What was it? <input name="label" type="text" placeholder="e.g. Groceries — weekend market" required maxlength="80"></label>
      <label>Type
        <select name="kind">
          <option value="expense">Spending</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label>Category
        <select name="category">${catOptions}</select>
      </label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button type="submit" class="btn btn-primary">Add transaction</button>
    </form>
    <p class="card-note" id="add-note">New entries join the list above and flow into the overview, budgets and report immediately. They live in this page’s memory only.</p>
  </section>`;
}

// --- Budgets ----------------------------------------------------------------
export function budgetsView(ctx) {
  const { categories, totals } = ctx;
  const rows = categories
    .map((c) => {
      const used = pct(c.spent, c.limit);
      const remaining = c.limit - c.spent;
      const status =
        remaining < 0
          ? `<span class="status status-over">${money(-remaining)} over</span>`
          : used >= 85
            ? `<span class="status status-warn">${money(remaining)} left — close</span>`
            : `<span class="status status-ok">${money(remaining)} left</span>`;
      return `<article class="budget-row">
        <div class="budget-head">
          ${catChip(c)}
          <span class="budget-figs"><strong>${money(c.spent)}</strong> spent of ${money(c.limit)} · ${used}%</span>
          ${status}
        </div>
        ${budgetBar(c)}
        <form class="limit-form" data-limit-form="${c.id}">
          <label>Monthly limit ($) <input name="limit" type="number" min="0" step="5" value="${c.limit}"></label>
          <button type="submit" class="btn btn-small">Save limit</button>
        </form>
      </article>`;
    })
    .join('');
  const over = categories.filter((c) => c.spent > c.limit);

  return `<section class="page-head">
    <h1>Category budgets</h1>
    <p class="lede">One monthly limit per category. The bars fill as November spending lands; change a limit and every chart on the site follows.</p>
  </section>

  <section class="stat-grid stat-grid-3" aria-label="Budget summary">
    <article class="stat"><h2>Total plan</h2><p class="stat-num">${money0(totals.budgetTotal)}</p><p class="stat-note">across ${categories.length} categories</p></article>
    <article class="stat"><h2>Spent so far</h2><p class="stat-num out">${money(totals.expenses)}</p><p class="stat-note">${pct(totals.expenses, totals.budgetTotal)}% of the plan, 25 of 30 days in</p></article>
    <article class="stat"><h2>Categories over</h2><p class="stat-num">${over.length}</p><p class="stat-note">${over.length ? over.map((c) => escape(c.name)).join(', ') : 'None — every category is inside its limit'}</p></article>
  </section>

  <section class="card">
    ${rows}
    <div class="budget-actions">
      <button type="button" class="btn" data-action="reset-limits">Restore the original limits</button>
      <span class="card-note" id="limit-note">Saved limits apply instantly to the overview and the monthly report.</span>
    </div>
  </section>`;
}

// --- Savings goals ----------------------------------------------------------
export function goalsView(ctx) {
  const { goals } = ctx;
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = goals.reduce((s, g) => s + g.monthly, 0);

  const cards = goals
    .map((g) => {
      const p = pct(g.saved, g.target);
      const remaining = Math.max(0, g.target - g.saved);
      const months = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : Infinity;
      const eta =
        remaining === 0
          ? 'Fully funded — time to celebrate (within budget).'
          : months === Infinity
            ? 'Set a monthly amount to see when this lands.'
            : `At ${money0(g.monthly)}/month this is funded in about ${months} month${months === 1 ? '' : 's'}.`;
      return `<article class="card goal-card">
        <h2>${escape(g.name)}</h2>
        <p class="goal-note">${escape(g.note)}</p>
        <div class="goal-figs"><strong>${money(g.saved)}</strong> saved of ${money(g.target)} · ${p}%</div>
        <div class="bar bar-tall"><span class="bar-fill" style="width:${Math.min(100, p)}%;background:${g.color}"></span></div>
        <p class="card-note">${remaining > 0 ? `${money(remaining)} to go. ` : ''}${eta}</p>
        <form class="goal-form" data-goal-form="${g.id}">
          <label>Target ($) <input name="target" type="number" min="1" step="10" value="${g.target}"></label>
          <label>Per month ($) <input name="monthly" type="number" min="0" step="5" value="${g.monthly}"></label>
          <button type="submit" class="btn btn-small">Save goal</button>
          <button type="button" class="btn btn-small btn-ghost" data-action="top-up" data-id="${g.id}">Add $50 now</button>
        </form>
      </article>`;
    })
    .join('');

  return `<section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three pots the household is filling on purpose. Change a target or a monthly amount and the finish-line estimate moves with it.</p>
  </section>

  <section class="stat-grid stat-grid-3" aria-label="Goals summary">
    <article class="stat"><h2>Saved so far</h2><p class="stat-num in">${money0(totalSaved)}</p><p class="stat-note">of ${money0(totalTarget)} across all goals</p></article>
    <article class="stat"><h2>Overall progress</h2><p class="stat-num">${pct(totalSaved, totalTarget)}%</p><p class="stat-note">weighted by target size</p></article>
    <article class="stat"><h2>Set aside monthly</h2><p class="stat-num">${money0(totalMonthly)}</p><p class="stat-note">paid into goals every month</p></article>
  </section>

  <div class="goal-list">${cards}</div>`;
}

// --- Monthly report ---------------------------------------------------------
export function reportView(ctx) {
  const { categories, totals, previousMonth, daily } = ctx;
  const rows = categories
    .map((c) => {
      const prev = previousMonth.byCategory[c.id] ?? 0;
      const diff = c.spent - prev;
      const diffCls = diff > 0 ? 'diff-up' : diff < 0 ? 'diff-down' : '';
      const diffTxt = diff === 0 ? '—' : `${diff > 0 ? '+' : '−'}${money(Math.abs(diff))}`;
      return `<tr>
        <td>${catChip(c)}</td>
        <td class="num">${money(c.spent)}</td>
        <td class="num">${money(prev)}</td>
        <td class="num ${diffCls}">${diffTxt}</td>
        <td class="num">${money(c.limit)}</td>
        <td class="num">${pct(c.spent, c.limit)}%</td>
      </tr>`;
    })
    .join('');

  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const c of categories) groups[c.group] += c.spent;
  const groupRow = (label, value, guide) =>
    `<div class="mini-row"><span class="mini-name">${label}</span>
      <div class="bar"><span class="bar-fill" style="width:${pct(value, totals.income)}%;background:#38618c"></span></div>
      <span class="mini-amt">${money0(value)} · ${pct(value, totals.income)}% <small>(guide ${guide})</small></span></div>`;

  const biggest = [...categories].sort((a, b) => b.spent - a.spent)[0];
  const over = categories.filter((c) => c.spent > c.limit);
  const savedMore = totals.saved - (previousMonth.byCategory.savings ?? 0);
  const insights = [
    `Housing is the anchor: ${money(biggest.spent)} of the ${money(totals.expenses)} spent went to ${escape(biggest.name.toLowerCase())}, exactly on plan.`,
    over.length
      ? `${over.map((c) => escape(c.name)).join(' and ')} ran over the monthly limit — the one place December needs a firmer hand.`
      : 'No category has crossed its limit yet, with five days of the month still to run.',
    `Savings held at ${money(totals.saved)} (${totals.savingsRate}% of income) — ${savedMore === 0 ? `exactly the same as ${escape(previousMonth.label)}` : savedMore > 0 ? `${money(savedMore)} more than ${escape(previousMonth.label)}` : `${money(-savedMore)} less than ${escape(previousMonth.label)}`}.`,
    `Groceries came to ${money(categories.find((c) => c.id === 'groceries')?.spent ?? 0)} across nine shops — the weekend market trips are the big ones, midweek top-ups stay small.`,
  ];

  return `<section class="page-head">
    <h1>Monthly report — November 2026</h1>
    <p class="lede">How the month actually went, set against ${escape(previousMonth.label)} and against the plan. Income ${money(totals.income)} (was ${money(previousMonth.income)}).</p>
  </section>

  <section class="card">
    <h2>Spending pace through the month</h2>
    ${paceLine(daily, totals.budgetTotal, ctx.household.daysInMonth)}
    <p class="card-note">The solid line is cumulative spending; the dashed line spreads the ${money0(totals.budgetTotal)} plan evenly over the month. Rent on the 1st and the savings transfers mid-month make the line jump early, then it climbs gently — most of November’s money was committed by the 18th.</p>
  </section>

  <section class="card">
    <h2>Category by category</h2>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Category</th><th class="num">November</th><th class="num">${escape(previousMonth.label.split(' ')[0])}</th><th class="num">Change</th><th class="num">Limit</th><th class="num">Used</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>The 50/30/20 check</h2>
      <p class="card-note">A common rule of thumb: about 50% of income to needs, 30% to wants, 20% to savings. Here is November against it.</p>
      ${groupRow('Needs', groups.needs, '50%')}
      ${groupRow('Wants', groups.wants, '30%')}
      ${groupRow('Savings', groups.savings, '20%')}
    </section>
    <section class="card">
      <h2>What stands out</h2>
      <ul class="insights">${insights.map((i) => `<li>${i}</li>`).join('')}</ul>
    </section>
  </div>`;
}

export function missing() {
  return `<section class="page-head">
    <h1>That page is not in the ledger</h1>
    <p class="lede">There is nothing at this address. <a href="#/">Back to the overview</a>.</p>
  </section>`;
}
