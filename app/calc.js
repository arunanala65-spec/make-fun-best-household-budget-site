// Kettle & Coin money maths: every total, forecast and simulator result
// is computed here from the records in data.js. No view does its own sums.
import { CATEGORIES, MONTH, OCTOBER_TOTALS } from "./data.js";

export const money = (n) =>
  "$" + Math.round(n).toLocaleString("en-US");
export const moneyExact = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function totals(state) {
  let income = 0, spent = 0;
  for (const t of state.transactions) {
    if (t.kind === "in") income += t.amount; else spent += t.amount;
  }
  const left = income - spent;
  const daysLeft = MONTH.days - MONTH.today;
  const savedToGoals = state.goals.reduce((s, g) => s + g.monthly, 0);
  return {
    income, spent, left, daysLeft,
    safePerDay: daysLeft > 0 ? left / daysLeft : 0,
    savingsRate: income > 0 ? Math.round((savedToGoals / income) * 100) : 0,
  };
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c] = 0;
  for (const t of state.transactions) {
    if (t.kind === "out" && out[t.cat] !== undefined) out[t.cat] += t.amount;
  }
  return out;
}

export function budgetRows(state) {
  const spent = spentByCategory(state);
  const pace = MONTH.today / MONTH.days; // share of month elapsed
  return CATEGORIES.map((cat) => {
    const limit = state.budgets[cat] ?? 0;
    const used = spent[cat];
    return {
      cat, limit, used,
      left: limit - used,
      pct: limit > 0 ? Math.round((used / limit) * 100) : 0,
      over: used > limit,
      hot: limit > 0 && used / limit > pace + 0.08 && cat !== "Housing",
    };
  }).sort((a, b) => b.pct - a.pct);
}

export function totalBudget(state) {
  return CATEGORIES.reduce((s, c) => s + (state.budgets[c] ?? 0), 0);
}

// Spending per day of the month, for the heatmap calendar.
export function dailySpend(state) {
  const days = new Array(MONTH.days).fill(0);
  for (const t of state.transactions) {
    if (t.kind === "out" && t.day >= 1 && t.day <= MONTH.days) days[t.day - 1] += t.amount;
  }
  return days;
}

// Month-end forecast at the current daily pace.
export function forecast(state) {
  const { income, spent } = totals(state);
  const perDay = spent / MONTH.today;
  const projectedSpend = perDay * MONTH.days;
  return {
    perDay,
    projectedSpend,
    projectedLeft: income - projectedSpend,
    onTrack: income - projectedSpend >= 0,
  };
}

// Cumulative spend by day vs an even-pace line, for the report chart.
export function paceSeries(state) {
  const days = dailySpend(state);
  const budget = totalBudget(state);
  let run = 0;
  return days.map((d, i) => {
    run += d;
    return { day: i + 1, actual: run, even: (budget / MONTH.days) * (i + 1) };
  });
}

export function monthCompare(state) {
  const spent = spentByCategory(state);
  return CATEGORIES.map((cat) => ({
    cat,
    nov: spent[cat],
    oct: OCTOBER_TOTALS[cat] ?? 0,
    delta: spent[cat] - (OCTOBER_TOTALS[cat] ?? 0),
  }));
}

const NEEDS = ["Housing", "Groceries", "Transport", "Utilities", "Health", "Kids"];
const WANTS = ["Dining", "Fun", "Subscriptions", "Other"];

export function needsWantsSavings(state) {
  const spent = spentByCategory(state);
  const { income } = totals(state);
  const sum = (list) => list.reduce((s, c) => s + spent[c], 0);
  const needs = sum(NEEDS), wants = sum(WANTS);
  const savings = Math.max(income - needs - wants, 0);
  const pct = (n) => (income > 0 ? Math.round((n / income) * 100) : 0);
  return { needs, wants, savings, needsPct: pct(needs), wantsPct: pct(wants), savingsPct: pct(savings) };
}

export function goalForecast(goal) {
  const remaining = Math.max(goal.target - goal.saved, 0);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : Infinity;
  const finish = new Date(2026, 10 + months, 1); // Nov 2026 + months
  const label = remaining === 0 ? "Reached" :
    finish.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  return { remaining, months, label, pct: Math.min(100, Math.round((goal.saved / goal.target) * 100)) };
}

// Avalanche payoff: minimums on everything, extra cash to the highest APR.
export function debtPayoff(debts, extra) {
  const sim = (extraCash) => {
    const bal = debts.map((d) => ({ ...d }));
    let months = 0, interest = 0;
    while (bal.some((d) => d.balance > 0.005) && months < 600) {
      months++;
      let pool = extraCash;
      for (const d of bal) {
        if (d.balance <= 0) continue;
        const i = d.balance * (d.apr / 100 / 12);
        interest += i; d.balance += i;
      }
      const order = [...bal].sort((a, b) => b.apr - a.apr);
      for (const d of order) {
        if (d.balance <= 0) continue;
        const pay = Math.min(d.balance, d.minimum + pool);
        d.balance -= pay; pool -= Math.max(pay - d.minimum, 0);
      }
    }
    return { months, interest };
  };
  const withExtra = sim(extra);
  const minimumsOnly = sim(0);
  const free = new Date(2026, 10 + withExtra.months, 1);
  return {
    months: withExtra.months,
    interest: withExtra.interest,
    interestSaved: Math.max(minimumsOnly.interest - withExtra.interest, 0),
    monthsSaved: Math.max(minimumsOnly.months - withExtra.months, 0),
    debtFreeLabel: free.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

export function billsSummary(state) {
  const monthly = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid);
  const due = state.bills.filter((b) => !b.paid);
  return {
    monthly, yearly: monthly * 12,
    paidCount: paid.length, totalCount: state.bills.length,
    dueAmount: due.reduce((s, b) => s + b.amount, 0),
    due,
  };
}

// Computed saving tips that name the household's own figures.
export function savingTips(state) {
  const rows = budgetRows(state);
  const tips = [];
  const over = rows.find((r) => r.over);
  if (over) tips.push(`${over.cat} is ${money(over.used - over.limit)} over its ${money(over.limit)} budget — trim ${money((over.used - over.limit) / Math.max(MONTH.days - MONTH.today, 1))} a day to land on target.`);
  const hot = rows.find((r) => r.hot && !r.over);
  if (hot) tips.push(`${hot.cat} has used ${hot.pct}% of its budget with ${MONTH.days - MONTH.today} days to go — a slower week keeps it inside the line.`);
  const cmp = monthCompare(state).sort((a, b) => b.delta - a.delta)[0];
  if (cmp && cmp.delta > 40) tips.push(`${cmp.cat} is up ${money(cmp.delta)} on October — the biggest rise this month.`);
  const f = forecast(state);
  tips.push(f.onTrack
    ? `At the current pace you end November with about ${money(f.projectedLeft)} spare — consider moving it to the emergency fund.`
    : `At the current pace November overshoots income by about ${money(-f.projectedLeft)} — the planner page shows where to pull back.`);
  return tips.slice(0, 3);
}
