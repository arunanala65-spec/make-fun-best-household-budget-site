// Kettle & Coin — every number on screen is computed here from data.js.
import { CATEGORIES, TRANSACTIONS, BILLS, GOALS, DEBTS, HISTORY, MONTHLY_CATS, HOUSEHOLD } from "./data.js";

// Display currency: every figure on the site converts through here.
// Switch with ?cur=IDR or ?cur=EUR in the address bar (USD is home).
export const CURRENCIES = { USD: { symbol: "$", rate: 1 }, EUR: { symbol: "€", rate: 0.92 }, IDR: { symbol: "Rp ", rate: 16000 } };
let cur = CURRENCIES.USD;
export function setCurrency(code) { if (CURRENCIES[code]) cur = CURRENCIES[code]; }
export const fmt = (n) => cur.symbol + Math.round(Math.abs(n) * cur.rate).toLocaleString("en-US");
export const fmtSigned = (n) => (n < 0 ? "−" : "+") + fmt(n);

export function totals(txs = TRANSACTIONS) {
  let income = 0, spent = 0, saved = 0;
  for (const [, , cat, amt] of txs) {
    if (cat === "income") income += amt;
    else if (cat === "savings") saved += -amt; // transfers to savings are kept, not spent
    else spent += -amt;
  }
  const left = income - spent; // includes the amount already moved to savings
  const daysLeft = HOUSEHOLD.daysInMonth - HOUSEHOLD.today;
  const perDay = daysLeft > 0 ? left / daysLeft : left;
  const projected = (spent / HOUSEHOLD.today) * HOUSEHOLD.daysInMonth;
  const spare = income - projected;
  return { income, spent, saved, left, daysLeft, perDay, projected, spare };
}

export function byCategory(txs = TRANSACTIONS) {
  const map = {};
  for (const c of CATEGORIES) map[c.id] = 0;
  for (const [, , cat, amt] of txs) if (map[cat] !== undefined) map[cat] += -amt;
  return CATEGORIES.map((c) => ({ ...c, spent: map[c.id] })).sort((a, b) => b.spent - a.spent);
}

export function dailySpend(txs = TRANSACTIONS) {
  const days = Array(HOUSEHOLD.daysInMonth).fill(0);
  for (const [day, , cat, amt] of txs) if (cat !== "income" && cat !== "savings") days[day - 1] += -amt;
  return days;
}

export function cumulative(txs = TRANSACTIONS) {
  const daily = dailySpend(txs);
  let run = 0;
  return daily.map((d) => (run += d));
}

export function history() {
  const t = totals();
  return HISTORY.map(([m, inc, sp]) => [m, inc, m === "Nov" ? t.spent : sp]);
}

// One month's full picture: November is live from the ledger, closed
// months come from their recorded category totals.
export function monthData(month, txs = TRANSACTIONS) {
  if (month === "Nov") {
    const t = totals(txs);
    return { month, income: t.income, spent: t.spent, left: t.left, cats: byCategory(txs), live: true };
  }
  const [, income] = HISTORY.find(([m]) => m === month);
  const cats = CATEGORIES.map((c) => ({ ...c, spent: MONTHLY_CATS[month][c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const spent = cats.reduce((s, c) => s + c.spent, 0);
  return { month, income, spent, left: income - spent, cats, live: false };
}

export function incomeSources(txs = TRANSACTIONS) {
  const map = {};
  for (const [, label, cat, amt] of txs) {
    if (cat !== "income") continue;
    const key = label.replace(/^Paycheck — /, "");
    map[key] = (map[key] || 0) + amt;
  }
  return Object.entries(map).map(([name, amount]) => ({ name, amount }));
}

export function billsSummary() {
  const paid = BILLS.filter((b) => b.paid);
  const due = BILLS.filter((b) => !b.paid);
  return {
    paidTotal: paid.reduce((s, b) => s + b.amount, 0),
    dueTotal: due.reduce((s, b) => s + b.amount, 0),
    yearly: BILLS.reduce((s, b) => s + b.amount * 12, 0),
    next: due.slice().sort((a, b) => a.due - b.due),
  };
}

export function goalForecast(g) {
  const remaining = g.target - g.saved;
  const months = Math.ceil(remaining / g.monthly);
  const d = new Date(2026, 10 + months, 1); // November 2026 + months
  const label = d.toLocaleString("en-US", { month: "long", year: "numeric" });
  return { remaining, months, label, pct: Math.min(100, (g.saved / g.target) * 100) };
}

export function savingsRate() {
  const t = totals();
  const monthly = GOALS.reduce((s, g) => s + g.monthly, 0);
  return { monthly, rate: (monthly / t.income) * 100 };
}

// Avalanche: pay minimums everywhere, throw every spare dollar at the
// highest-APR balance. Returns months to debt-free + total interest.
export function avalanche(extra) {
  const debts = DEBTS.map((d) => ({ ...d }));
  let interest = 0, months = 0;
  const monthlyBudget = debts.reduce((s, d) => s + d.min, 0) + extra;
  while (debts.some((d) => d.balance > 0.005) && months < 600) {
    months++;
    let cash = monthlyBudget;
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const i = (d.balance * d.apr) / 1200;
      interest += i; d.balance += i;
    }
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.min, d.balance, cash);
      d.balance -= pay; cash -= pay;
    }
    debts.sort((a, b) => b.apr - a.apr);
    for (const d of debts) {
      if (d.balance <= 0 || cash <= 0) continue;
      const pay = Math.min(d.balance, cash);
      d.balance -= pay; cash -= pay;
    }
  }
  const d = new Date(2026, 10 + months, 1);
  return { months, interest, label: d.toLocaleString("en-US", { month: "long", year: "numeric" }) };
}

export function emergencyTarget(months) {
  const t = totals();
  const essentials = byCategory()
    .filter((c) => ["housing", "groceries", "utilities", "transport", "health"].includes(c.id))
    .reduce((s, c) => s + c.spent, 0);
  const have = GOALS[0].saved;
  const target = essentials * months;
  const gap = Math.max(0, target - have);
  const atCurrent = Math.ceil(gap / GOALS[0].monthly);
  return { essentials, target, have, gap, atCurrent, income: t.income };
}

export function tips() {
  const cats = byCategory();
  const t = totals();
  const out = [];
  const dining = cats.find((c) => c.id === "dining");
  const groc = cats.find((c) => c.id === "groceries");
  const bills = billsSummary();
  out.push(`Dining out is ${fmt(dining.spent)} so far — cooking two of those meals at home saves about ${fmt(dining.spent * 0.35)} a month.`);
  out.push(`Groceries run ${fmt(groc.spent)} across ${TRANSACTIONS.filter((x) => x[2] === "groceries").length} shops. One weekly list-based shop usually trims 10–15% — about ${fmt(groc.spent * 0.12)} here.`);
  out.push(`Subscriptions and fixed bills total ${fmt(bills.yearly)} a year. Reviewing the ${BILLS.length} recurring bills once a quarter is the cheapest raise there is.`);
  out.push(`At today's pace the month ends with ${fmt(t.spare)} spare. Moving half of it to the emergency fund on payday builds the cushion ${Math.max(1, Math.round(t.spare / 2 / 100))}× faster.`);
  return out;
}

// Net worth: starting cushion plus each month's kept money.
export function netWorth() {
  let run = 5200;
  return history().map(([m, inc, sp]) => [m, (run += inc - sp)]);
}

// Entries that repeat every month (bills, subscriptions, passes).
export function recurringLabels(txs = TRANSACTIONS) {
  const billNames = new Set(BILLS.map((b) => b.name.split(" — ")[0].toLowerCase()));
  const tags = new Set();
  for (const [, label] of txs) {
    const head = label.split(" — ")[0].toLowerCase();
    if (billNames.has(head) || /streaming|insurance|pass|subscription/i.test(label)) tags.add(label);
  }
  return tags;
}

// Parse "day,label,category,amount" rows (header optional) into ledger rows.
export function parseCSV(text) {
  const valid = new Set(["income", ...CATEGORIES.map((c) => c.id)]);
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.split(",").map((s) => s.trim());
    if (parts.length < 4 || parts[0] === "day") continue;
    const day = Math.min(30, Math.max(1, Number(parts[0]) || 24));
    const label = parts[1];
    const cat = valid.has(parts[2]) ? parts[2] : "fun";
    const amt = Number(parts[3]);
    if (!label || !amt) continue;
    out.push([day, label, cat, cat === "income" ? Math.abs(amt) : -Math.abs(amt)]);
  }
  return out;
}
