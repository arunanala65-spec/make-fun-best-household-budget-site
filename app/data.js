// Seed household data for Kettle & Coin. Every figure on the site is computed
// from these records, so editing a budget, bill or goal reflows all totals.

export const HOUSEHOLD = {
  name: "The Alvarez household",
  members: "Marta & Daniel Alvarez, two kids (9 and 6)",
  monthLabel: "November 2026",
  previousMonthLabel: "October 2026",
  dayOfMonth: 24,
  daysInMonth: 30,
  currency: "USD",
};

// kind: needs / wants / savings — used by the 50/30/20 check and the planner.
export const CATEGORIES = [
  { id: "housing", name: "Housing", kind: "needs", budget: 1850, color: "#0e4f45" },
  { id: "groceries", name: "Groceries", kind: "needs", budget: 1150, color: "#17806f" },
  { id: "utilities", name: "Utilities & phones", kind: "needs", budget: 340, color: "#3d9b8a" },
  { id: "transport", name: "Transport", kind: "needs", budget: 400, color: "#7fb8a4" },
  { id: "health", name: "Health", kind: "needs", budget: 220, color: "#a8c8b8" },
  { id: "kids", name: "Kids & school", kind: "needs", budget: 300, color: "#5b8e7d" },
  { id: "dining", name: "Dining out", kind: "wants", budget: 240, color: "#e09a2b" },
  { id: "fun", name: "Fun & streaming", kind: "wants", budget: 150, color: "#eec27a" },
  { id: "shopping", name: "Shopping", kind: "wants", budget: 280, color: "#c97b3f" },
  { id: "savings", name: "Savings & investing", kind: "savings", budget: 650, color: "#8a6d3b" },
];

// amount > 0 is money in, amount < 0 is money out. Dates are November 2026.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", label: "Rent — Maple Street apartment", category: "housing", amount: -1750 },
  { id: "t02", date: "2026-11-01", label: "Daniel's paycheck (Northwind Logistics)", category: "income", amount: 2980 },
  { id: "t03", date: "2026-11-02", label: "Weekly groceries — Market Basket", category: "groceries", amount: -168.42 },
  { id: "t04", date: "2026-11-02", label: "Electricity bill", category: "utilities", amount: -96.18 },
  { id: "t05", date: "2026-11-03", label: "Fuel — two cars", category: "transport", amount: -74.5 },
  { id: "t06", date: "2026-11-03", label: "School lunch accounts top-up", category: "kids", amount: -60 },
  { id: "t07", date: "2026-11-04", label: "Marta's paycheck (City Clinic)", category: "income", amount: 2415 },
  { id: "t08", date: "2026-11-04", label: "Coffee & pastries with neighbours", category: "dining", amount: -28.6 },
  { id: "t09", date: "2026-11-05", label: "Groceries — Aldi run", category: "groceries", amount: -132.77 },
  { id: "t10", date: "2026-11-05", label: "Internet + mobile phones", category: "utilities", amount: -118.99 },
  { id: "t11", date: "2026-11-06", label: "Pharmacy — prescriptions", category: "health", amount: -42.35 },
  { id: "t12", date: "2026-11-06", label: "Streaming bundle (video + music)", category: "fun", amount: -31.98 },
  { id: "t13", date: "2026-11-07", label: "Kids' winter boots (two pairs)", category: "kids", amount: -89.98 },
  { id: "t14", date: "2026-11-08", label: "Groceries — farmers market", category: "groceries", amount: -96.2 },
  { id: "t15", date: "2026-11-08", label: "Family pizza night", category: "dining", amount: -54.3 },
  { id: "t16", date: "2026-11-09", label: "Car insurance (monthly)", category: "transport", amount: -142 },
  { id: "t17", date: "2026-11-10", label: "Transfer to emergency fund", category: "savings", amount: -400 },
  { id: "t18", date: "2026-11-10", label: "Freelance design work (Marta)", category: "income", amount: 620 },
  { id: "t19", date: "2026-11-11", label: "Groceries — Market Basket", category: "groceries", amount: -151.06 },
  { id: "t20", date: "2026-11-11", label: "Dentist copay — Sofia", category: "health", amount: -65 },
  { id: "t21", date: "2026-11-12", label: "Bus passes (monthly)", category: "transport", amount: -88 },
  { id: "t22", date: "2026-11-12", label: "Birthday gift for Grandma Rosa", category: "shopping", amount: -45 },
  { id: "t23", date: "2026-11-13", label: "Water & trash service", category: "utilities", amount: -57.44 },
  { id: "t24", date: "2026-11-14", label: "Groceries — bulk staples", category: "groceries", amount: -118.63 },
  { id: "t25", date: "2026-11-14", label: "Cinema tickets (family of four)", category: "fun", amount: -48 },
  { id: "t27", date: "2026-11-15", label: "Roth IRA contribution", category: "savings", amount: -250 },
  { id: "t28", date: "2026-11-16", label: "After-school club fees", category: "kids", amount: -75 },
  { id: "t29", date: "2026-11-17", label: "Groceries — Market Basket", category: "groceries", amount: -143.88 },
  { id: "t30", date: "2026-11-17", label: "Household supplies & cleaning", category: "shopping", amount: -52.19 },
  { id: "t32", date: "2026-11-18", label: "Takeaway noodles (busy Wednesday)", category: "dining", amount: -39.75 },
  { id: "t33", date: "2026-11-19", label: "Groceries — Aldi run", category: "groceries", amount: -121.34 },
  { id: "t34", date: "2026-11-19", label: "Gym memberships (two adults)", category: "health", amount: -58 },
  { id: "t35", date: "2026-11-20", label: "School book fair", category: "kids", amount: -34.5 },
  { id: "t36", date: "2026-11-20", label: "New kettle (the old one gave up)", category: "shopping", amount: -39.99 },
  { id: "t37", date: "2026-11-21", label: "Groceries — farmers market", category: "groceries", amount: -88.47 },
  { id: "t38", date: "2026-11-21", label: "Board-game night snacks", category: "fun", amount: -22.4 },
  { id: "t39", date: "2026-11-22", label: "Fuel — weekend trip to see family", category: "transport", amount: -66.2 },
  { id: "t40", date: "2026-11-22", label: "Sunday lunch out with family", category: "dining", amount: -72.85 },
  { id: "t41", date: "2026-11-23", label: "Groceries — Market Basket", category: "groceries", amount: -136.52 },
  { id: "t42", date: "2026-11-23", label: "Child benefit payment", category: "income", amount: 340 },
  { id: "t43", date: "2026-11-24", label: "Vitamins & first-aid restock", category: "health", amount: -27.8 },
  { id: "t44", date: "2026-11-24", label: "Winter coats — clearance rack", category: "shopping", amount: -118 },
];

export const BILLS = [
  { id: "b1", name: "Rent — Maple Street apartment", amount: 1750, dueDay: 1, category: "housing", autopay: true, paid: true },
  { id: "b2", name: "Electricity", amount: 96.18, dueDay: 2, category: "utilities", autopay: true, paid: true },
  { id: "b3", name: "Internet + mobile phones", amount: 118.99, dueDay: 5, category: "utilities", autopay: true, paid: true },
  { id: "b4", name: "Car insurance", amount: 142, dueDay: 9, category: "transport", autopay: true, paid: true },
  { id: "b5", name: "Water & trash service", amount: 57.44, dueDay: 13, category: "utilities", autopay: false, paid: true },
  { id: "b6", name: "Streaming bundle (video + music)", amount: 31.98, dueDay: 6, category: "fun", autopay: true, paid: true },
  { id: "b7", name: "Gym memberships (two adults)", amount: 58, dueDay: 19, category: "health", autopay: true, paid: true },
  { id: "b8", name: "Bus passes", amount: 88, dueDay: 12, category: "transport", autopay: false, paid: true },
  { id: "b9", name: "Home contents insurance", amount: 41.5, dueDay: 27, category: "housing", autopay: true, paid: false },
  { id: "b10", name: "Cloud photo storage (family plan)", amount: 9.99, dueDay: 28, category: "fun", autopay: true, paid: false },
  { id: "b11", name: "Kids' music lessons (December term)", amount: 120, dueDay: 30, category: "kids", autopay: false, paid: false },
];

export const GOALS = [
  { id: "g1", name: "Emergency fund (3 months of essentials)", target: 12800, saved: 5650, monthly: 400, note: "Covers rent, food and bills if a paycheck is late." },
  { id: "g2", name: "Summer holiday — lake cabin week", target: 2400, saved: 1320, monthly: 180, note: "Cabin deposit due in March; driving, so no flights to book." },
  { id: "g3", name: "Car repair & new tyres", target: 1100, saved: 640, monthly: 120, note: "The hatchback needs tyres before winter really bites." },
  { id: "g4", name: "Kids' school fund (next year)", target: 3000, saved: 980, monthly: 150, note: "Uniforms, trips and the endless stationery list." },
];

export const DEBTS = [
  { id: "d1", name: "Store credit card", balance: 2340, apr: 24.99, minimum: 58 },
  { id: "d2", name: "Personal loan (kitchen refit)", balance: 4800, apr: 11.4, minimum: 112 },
];

// October 2026 spending per category, for the monthly report comparison.
export const PREVIOUS_MONTH = {
  housing: 1750, groceries: 842.1, utilities: 301.77, transport: 356.4, health: 214.9,
  kids: 301.25, dining: 268.4, fun: 172.6, shopping: 341.8, savings: 600,
};

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function categoryName(id) {
  if (id === "income") return "Income";
  return CATEGORY_BY_ID[id]?.name ?? id;
}

export function freshState() {
  return {
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    debts: DEBTS.map((d) => ({ ...d })),
    nextTx: 100,
  };
}
