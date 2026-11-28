// Money maths for Kettle & Coin: every total, pace check and forecast on the
// site is computed here from the raw records in data.js.

import { HOUSEHOLD, PREVIOUS_MONTH } from "./data.js";

export function money(n, { cents = false } = {}) {
  const opts = cents
    ? { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { style: "currency", currency: "USD", maximumFractionDigits: 0 };
  return new Intl.NumberFormat("en-US", opts).format(n);
}

export function moneySigned(n) {
  const s = money(Math.abs(n), { cents: true });
  return n < 0 ? `−${s}` : `+${s}`;
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function spentByCategory(state) {
  const spent = {};
  for (const t of state.transactions) {
    if (t.amount < 0) spent[t.category] = (spent[t.category] ?? 0) + -t.amount;
  }
  return spent;
}

export function totals(state) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.amount > 0) income += t.amount;
    else spent += -t.amount;
  }
  const savedOut = spentByCategory(state).savings ?? 0;
  return {
    income,
    spent,
    left: income - spent,
    savedOut,
    savingsRate: income ? (income - (spent - savedOut)) / income : 0,
  };
}

export function budgetTotal(state) {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

// Where the month should be by today if spending were perfectly even.
export function pace(state) {
  const { spent } = totals(state);
  const budget = budgetTotal(state);
  const elapsed = HOUSEHOLD.dayOfMonth / HOUSEHOLD.daysInMonth;
  const expected = budget * elapsed;
  return {
    budget,
    spent,
    expected,
    elapsed,
    ahead: expected - spent, // positive = under pace (good)
    daysLeft: HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth,
    perDayLeft: Math.max(0, (budget - spent) / Math.max(1, HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth)),
  };
}

export function kindSplit(state) {
  const spent = spentByCategory(state);
  const byKind = { needs: 0, wants: 0, savings: 0 };
  for (const c of state.categories) byKind[c.kind] += spent[c.id] ?? 0;
  const { income } = totals(state);
  // Money not yet spent counts as savings in the 50/30/20 sense.
  byKind.savings += Math.max(0, income - (byKind.needs + byKind.wants + byKind.savings));
  return { byKind, income };
}

export function goalForecast(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : Infinity;
  const finish = new Date(2026, 10 + months, 1); // November 2026 + months
  const finishLabel = Number.isFinite(months)
    ? finish.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "—";
  return { remaining, months, finishLabel, pct: percent(goal.saved, goal.target) };
}

// Simulate paying debts with a fixed monthly amount, highest APR first
// (the avalanche method). Returns months to debt-free and total interest.
export function debtPayoff(debts, monthlyPayment) {
  const work = debts.map((d) => ({ ...d })).sort((a, b) => b.apr - a.apr);
  let months = 0;
  let interestPaid = 0;
  const minimums = work.reduce((s, d) => s + d.minimum, 0);
  if (monthlyPayment < minimums) return { ok: false, minimums, months: Infinity, interestPaid: 0 };
  while (work.some((d) => d.balance > 0.005) && months < 600) {
    months += 1;
    let pot = monthlyPayment;
    for (const d of work) {
      if (d.balance <= 0) continue;
      const interest = (d.balance * d.apr) / 1200;
      interestPaid += interest;
      d.balance += interest;
    }
    for (const d of work) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.balance, d.minimum, pot);
      d.balance -= pay;
      pot -= pay;
    }
    for (const d of work) {
      if (pot <= 0) break;
      if (d.balance <= 0) continue;
      const pay = Math.min(d.balance, pot);
      d.balance -= pay;
      pot -= pay;
    }
  }
  return { ok: true, minimums, months, interestPaid: Math.round(interestPaid) };
}

export function emergencyFund(monthlyEssentials, monthsCovered) {
  return monthlyEssentials * monthsCovered;
}

export function essentialsTotal(state) {
  return state.categories.filter((c) => c.kind === "needs").reduce((s, c) => s + c.budget, 0);
}

export function monthComparison(state) {
  const spent = spentByCategory(state);
  return state.categories.map((c) => {
    const now = spent[c.id] ?? 0;
    const before = PREVIOUS_MONTH[c.id] ?? 0;
    return { category: c, now, before, delta: now - before };
  });
}

// Specific, computed saving tips — each one names a real figure from the data.
export function insights(state) {
  const spent = spentByCategory(state);
  const { income } = totals(state);
  const p = pace(state);
  const out = [];
  for (const c of state.categories) {
    const s = spent[c.id] ?? 0;
    if (s > c.budget) {
      out.push({
        tone: "bad",
        title: `${c.name} is ${money(s - c.budget)} over budget`,
        body: `You planned ${money(c.budget)} and have spent ${money(s, { cents: true })} with ${p.daysLeft} days to go. A hard pause here, or moving ${money(s - c.budget)} from a category that is under, keeps the month balanced.`,
      });
    } else if (c.id !== "housing" && c.budget > 0 && s / c.budget > p.elapsed + 0.12) {
      out.push({
        tone: "warn",
        title: `${c.name} is running hot`,
        body: `${percent(s, c.budget)}% of the ${money(c.budget)} budget is gone on day ${HOUSEHOLD.dayOfMonth} of ${HOUSEHOLD.daysInMonth}. At this pace it lands near ${money(Math.round(s / p.elapsed))}.`,
      });
    }
  }
  const dining = spent.dining ?? 0;
  if (dining > 0) {
    out.push({
      tone: "good",
      title: "One home-cooked swap a week",
      body: `Dining out is ${money(dining, { cents: true })} so far. Swapping one ${money(40)} takeaway a week for a home meal saves about ${money(160)} a month — enough to finish the car-repair goal a month early.`,
    });
  }
  const subs = state.bills.filter((b) => b.autopay && b.amount < 60);
  if (subs.length) {
    const yearly = subs.reduce((s, b) => s + b.amount, 0) * 12;
    out.push({
      tone: "warn",
      title: "Small autopays add up",
      body: `${subs.length} small autopay bills cost ${money(subs.reduce((s, b) => s + b.amount, 0), { cents: true })} a month — ${money(yearly)} a year. Check the Bills page for anything nobody uses any more.`,
    });
  }
  const rate = totals(state).savingsRate;
  out.push({
    tone: rate >= 0.2 ? "good" : "warn",
    title: `Savings rate is ${percent(rate * income, income)}% of income`,
    body: rate >= 0.2
      ? "That clears the 20% mark in the 50/30/20 rule. Keeping it there builds the emergency fund by roughly a month of essentials every five months."
      : "The 50/30/20 rule aims for 20%. The Money planner page shows what a 5-point rise would do to your goals and debts.",
  });
  return out.slice(0, 5);
}

export function billsDueSoon(state) {
  return state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.dueDay - b.dueDay);
}

export function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
