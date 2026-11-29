// Kettle & Coin seed records: one household, one month (November 2026).
// Every figure on every page is computed from these records, so the
// overview, ledger, budgets, bills, goals, planner and report always agree.

export const MONTH = { name: "November 2026", days: 30, today: 24 };
export const HOUSEHOLD = "The Alvarez household";

export const CATEGORIES = [
  "Housing", "Groceries", "Transport", "Utilities", "Dining",
  "Health", "Kids", "Fun", "Subscriptions", "Other",
];

export const CATEGORY_COLORS = {
  Housing: "#0b4f42", Groceries: "#e07a3f", Transport: "#3f7fbf",
  Utilities: "#8a6fd6", Dining: "#d6507a", Health: "#3aa97c",
  Kids: "#e0b13f", Fun: "#5fb3b0", Subscriptions: "#9a9a92", Other: "#c96f4a",
};

// kind: "in" money received, "out" money spent. day: day of November.
const T = (id, day, desc, cat, amount, kind = "out") => ({ id, day, desc, cat, amount, kind });

export const SEED_TRANSACTIONS = [
  T("t01", 1, "Marta — monthly salary", "Income", 2850, "in"),
  T("t02", 1, "Rent — Maple Street flat", "Housing", 1650),
  T("t03", 2, "Groceries — FreshMart weekly shop", "Groceries", 186.4),
  T("t04", 2, "Bus passes (family)", "Transport", 96),
  T("t05", 3, "Coffee beans & bakery", "Dining", 24.5),
  T("t06", 4, "Groceries — market vegetables", "Groceries", 74.2),
  T("t07", 5, "Internet — fibre 300", "Utilities", 79),
  T("t08", 5, "Fuel — car", "Transport", 68.3),
  T("t09", 6, "Kids — school lunch top-up", "Kids", 60),
  T("t10", 7, "Groceries — FreshMart weekly shop", "Groceries", 178.5),
  T("t11", 7, "Cinema — family tickets", "Fun", 42),
  T("t12", 8, "Leo — freelance invoice #41", "Income", 420, "in"),
  T("t13", 8, "Pharmacy — prescriptions", "Health", 64.2),
  T("t14", 9, "Streaming bundle", "Subscriptions", 27),
  T("t15", 9, "Groceries — pantry staples", "Groceries", 58.9),
  T("t16", 10, "Home insurance", "Housing", 210),
  T("t17", 10, "Takeaway — noodle night", "Dining", 46.8),
  T("t18", 11, "Groceries — FreshMart weekly shop", "Groceries", 193.1),
  T("t19", 11, "Car repair — brake pads", "Transport", 240),
  T("t20", 12, "Electricity bill", "Utilities", 148),
  T("t21", 12, "Kids — winter shoes", "Kids", 58),
  T("t22", 13, "Groceries — market & dairy", "Groceries", 96.4),
  T("t23", 13, "Board game — family night", "Fun", 30),
  T("t24", 14, "Restaurant — anniversary dinner", "Dining", 118),
  T("t25", 15, "Marta — monthly salary", "Income", 2850, "in"),
  T("t26", 15, "Gym memberships (2)", "Health", 45),
  T("t27", 16, "Groceries — FreshMart weekly shop", "Groceries", 186.2),
  T("t28", 16, "Fuel — car", "Transport", 71.9),
  T("t29", 17, "Household supplies", "Other", 88.35),
  T("t30", 18, "Water bill", "Utilities", 62),
  T("t31", 18, "Kids — school trip deposit", "Kids", 85),
  T("t32", 19, "Groceries — bakery & fruit", "Groceries", 64.7),
  T("t33", 19, "Dentist — check-up", "Health", 120),
  T("t34", 20, "Leo — freelance invoice #42", "Income", 235, "in"),
  T("t35", 20, "Groceries — FreshMart weekly shop", "Groceries", 164.1),
  T("t36", 21, "Birthday gift — Grandma Rosa", "Other", 75),
  T("t37", 21, "Music app + cloud storage", "Subscriptions", 29),
  T("t38", 22, "Phone bills (2 lines)", "Utilities", 95),
  T("t39", 22, "Groceries — Sunday market", "Groceries", 81.6),
  T("t40", 23, "Kids — books & stationery", "Kids", 34),
  T("t41", 23, "Coffee with friends", "Dining", 18.4),
  T("t42", 24, "Groceries — midweek top-up", "Groceries", 49.3),
  T("t43", 24, "Parking — city centre", "Transport", 14),
  T("t44", 24, "Fun — puzzle & craft kit", "Fun", 22.5),
];

export const SEED_BUDGETS = {
  Housing: 1900, Groceries: 1150, Transport: 650, Utilities: 420,
  Dining: 320, Health: 260, Kids: 300, Fun: 180, Subscriptions: 80, Other: 220,
};

// October 2026 totals per category, for the month-versus-month report.
export const OCTOBER_TOTALS = {
  Housing: 1860, Groceries: 1089, Transport: 402, Utilities: 371,
  Dining: 342, Health: 196, Kids: 268, Fun: 154, Subscriptions: 56, Other: 191,
};

const B = (id, name, amount, due, paid, autopay) => ({ id, name, amount, due, paid, autopay });

export const SEED_BILLS = [
  B("b01", "Rent — Maple Street flat", 1650, 1, true, true),
  B("b02", "Internet — fibre 300", 79, 5, true, true),
  B("b03", "Streaming bundle", 27, 9, true, true),
  B("b04", "Home insurance", 210, 10, true, true),
  B("b05", "Electricity", 148, 12, true, false),
  B("b06", "Gym memberships (2)", 45, 15, true, true),
  B("b07", "Water", 62, 18, true, false),
  B("b08", "Phone bills (2 lines)", 95, 22, true, true),
  B("b09", "Childcare — after school", 480, 26, false, false),
  B("b10", "Car loan", 315, 28, false, true),
  B("b11", "Credit card minimum", 85, 30, false, false),
];

const G = (id, name, target, saved, monthly) => ({ id, name, target, saved, monthly });

export const SEED_GOALS = [
  G("g01", "Emergency fund", 12800, 7400, 350),
  G("g02", "Summer holiday", 2400, 1650, 150),
  G("g03", "New laptop", 1600, 480, 120),
  G("g04", "Home deposit", 30000, 9200, 500),
];

const D = (id, name, balance, apr, minimum) => ({ id, name, balance, apr, minimum });

export const SEED_DEBTS = [
  D("d01", "Credit card", 2140, 22.9, 64),
  D("d02", "Store card", 640, 26.9, 25),
  D("d03", "Personal loan", 3800, 11.5, 96),
];

export function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    debts: SEED_DEBTS.map((d) => ({ ...d })),
    extraPayment: 250,
  };
}
