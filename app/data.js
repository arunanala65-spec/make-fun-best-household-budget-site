// Kettle & Coin — the Alvarez household ledger, November 2026.
// Every figure on every page is computed from these records.
export const HOUSEHOLD = { name: "The Alvarez household", month: "November 2026", today: 24, daysInMonth: 30 };

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#0f4c4c", budget: 1650 },
  { id: "groceries", label: "Groceries", color: "#c85a32", budget: 1300 },
  { id: "transport", label: "Transport", color: "#d9a441", budget: 600 },
  { id: "utilities", label: "Utilities", color: "#4a7c59", budget: 310 },
  { id: "dining", label: "Dining out", color: "#8c5b9e", budget: 260 },
  { id: "health", label: "Health", color: "#3d7ea6", budget: 240 },
  { id: "kids", label: "Kids & school", color: "#c2185b", budget: 820 },
  { id: "fun", label: "Fun & other", color: "#6d6d6d", budget: 300 },
];

// [day, label, category, amount] — negative = money out, positive = money in.
export const TRANSACTIONS = [
  [1, "Paycheck — Marta (school district)", "income", 2980],
  [1, "Rent — Maple St apartment", "housing", -1450],
  [1, "Groceries — Market Basket", "groceries", -95],
  [2, "Bus pass — Marta", "transport", -55],
  [2, "Childcare — Little Oaks (Nov)", "kids", -380],
  [2, "Coffee & pastry — Corner Café", "dining", -14],
  [3, "Electric bill — City Power", "utilities", -88],
  [3, "Groceries — Fresh Mart", "groceries", -78],
  [4, "Fuel — Route 9 station", "transport", -44],
  [5, "Paycheck — Diego (warehouse)", "income", 2640],
  [5, "Pharmacy — inhaler refill", "health", -64],
  [6, "Groceries — Market Basket", "groceries", -70],
  [6, "School lunch accounts", "kids", -60],
  [7, "Water & trash — City Utilities", "utilities", -52],
  [7, "Pizza night — Tony's", "dining", -48],
  [8, "Groceries — Farmers market", "groceries", -58],
  [8, "Car repair — brake pads", "transport", -210],
  [9, "Car insurance (monthly)", "transport", -132],
  [9, "Internet — FiberLink", "utilities", -59],
  [10, "Groceries — Fresh Mart", "groceries", -50],
  [10, "Kids' shoes — Shoe Barn", "kids", -54],
  [11, "Dentist copay — Sofia", "health", -45],
  [11, "Groceries — Costco run", "groceries", -148],
  [12, "Groceries — Market Basket", "groceries", -34],
  [12, "Movie tickets — family of 4", "fun", -52],
  [13, "Fuel — Route 9 station", "transport", -41],
  [13, "Burgers — Burger Barn", "dining", -28],
  [13, "Winter coats — both kids", "kids", -118],
  [14, "Groceries — Fresh Mart", "groceries", -66],
  [14, "Mobile phones (2 lines)", "utilities", -74],
  [15, "Paycheck — Marta (school district)", "income", 735],
  [15, "Renter's insurance", "housing", -28],
  [15, "Home supplies — hardware store", "fun", -86],
  [16, "Transfer to savings — emergency fund", "savings", -1150],
  [16, "Groceries — Market Basket", "groceries", -72],
  [16, "School supplies — art project", "kids", -36],
  [17, "Groceries — Corner store", "groceries", -22],
  [17, "Streaming — music & film", "fun", -24],
  [17, "Groceries — Market Basket", "groceries", -96],
  [18, "Groceries — Fresh Mart", "groceries", -61],
  [18, "Sushi lunch — Diego & Marta", "dining", -38],
  [19, "Groceries — Market Basket", "groceries", -69],
  [19, "Vitamins & pharmacy", "health", -31],
  [19, "Birthday gift — niece", "fun", -45],
  [20, "Groceries — Farmers market", "groceries", -47],
  [20, "Board game — family night", "fun", -29],
  [20, "Tutoring — Sofia, maths", "kids", -60],
  [21, "Groceries — Fresh Mart", "groceries", -55],
  [21, "Fuel — Route 9 station", "transport", -38],
  [22, "Groceries — Market Basket", "groceries", -63],
  [22, "Bakery treats — Sunday", "dining", -22],
  [22, "Groceries — Fresh Mart", "groceries", -88],
  [23, "Groceries — Fresh Mart", "groceries", -44],
  [23, "Kids' haircuts", "kids", -30],
  [23, "Oil change & car wash", "transport", -64],
  [24, "Groceries — Market Basket", "groceries", -38],
  [24, "Coffee beans — Corner Café", "dining", -8],
  [24, "Groceries — corner store", "groceries", -31],
];

// [month, income, spent] — November is month-to-date (day 24).
export const HISTORY = [
  ["Dec", 5890, 5620],
  ["Jan", 5980, 5480],
  ["Feb", 5980, 5310],
  ["Mar", 6120, 5690],
  ["Apr", 6120, 5540],
  ["May", 5980, 5470],
  ["Jun", 5980, 5540],
  ["Jul", 6120, 5710],
  ["Aug", 6355, 5980],
  ["Sep", 6205, 5620],
  ["Oct", 6355, 5760],
  ["Nov", 6355, 0], // spent filled from live records
];

// Per-category totals for closed months (November comes from TRANSACTIONS).
export const MONTHLY_CATS = {
  Dec: { housing: 1450, groceries: 1180, transport: 530, utilities: 310, dining: 360, health: 170, kids: 720, fun: 900 },
  Jan: { housing: 1450, groceries: 1120, transport: 500, utilities: 320, dining: 280, health: 230, kids: 740, fun: 840 },
  Feb: { housing: 1450, groceries: 1080, transport: 480, utilities: 300, dining: 260, health: 190, kids: 700, fun: 850 },
  Mar: { housing: 1450, groceries: 1160, transport: 540, utilities: 310, dining: 320, health: 210, kids: 760, fun: 940 },
  Apr: { housing: 1450, groceries: 1140, transport: 520, utilities: 295, dining: 300, health: 180, kids: 750, fun: 905 },
  May: { housing: 1450, groceries: 1110, transport: 510, utilities: 285, dining: 290, health: 175, kids: 730, fun: 920 },
  Jun: { housing: 1450, groceries: 1150, transport: 520, utilities: 290, dining: 310, health: 210, kids: 760, fun: 850 },
  Jul: { housing: 1450, groceries: 1210, transport: 560, utilities: 305, dining: 340, health: 180, kids: 790, fun: 875 },
  Aug: { housing: 1450, groceries: 1260, transport: 590, utilities: 320, dining: 380, health: 240, kids: 820, fun: 920 },
  Sep: { housing: 1450, groceries: 1180, transport: 540, utilities: 300, dining: 300, health: 200, kids: 780, fun: 870 },
  Oct: { housing: 1478, groceries: 1210, transport: 560, utilities: 318, dining: 296, health: 188, kids: 790, fun: 920 },
};

export const BILLS = [
  { name: "Rent — Maple St apartment", amount: 1450, due: 1, paid: true },
  { name: "Electric — City Power", amount: 88, due: 3, paid: true },
  { name: "Water & trash — City Utilities", amount: 52, due: 7, paid: true },
  { name: "Car insurance", amount: 132, due: 9, paid: true },
  { name: "Internet — FiberLink", amount: 59, due: 9, paid: true },
  { name: "Mobile phones (2 lines)", amount: 74, due: 14, paid: true },
  { name: "Renter's insurance", amount: 28, due: 15, paid: true },
  { name: "Gas heating — City Power", amount: 96, due: 26, paid: false },
  { name: "Car payment", amount: 285, due: 27, paid: false },
  { name: "Credit card minimum", amount: 120, due: 28, paid: false },
  { name: "Gym — family plan", amount: 45, due: 29, paid: false },
];

export const GOALS = [
  { name: "Emergency fund", target: 12000, saved: 8450, monthly: 400, color: "#0f4c4c" },
  { name: "Car replacement", target: 6000, saved: 2310, monthly: 250, color: "#c85a32" },
  { name: "Family trip — coast", target: 2800, saved: 1640, monthly: 200, color: "#d9a441" },
  { name: "Kids' education", target: 15000, saved: 3900, monthly: 300, color: "#4a7c59" },
];

export const DEBTS = [
  { name: "Store card", balance: 1840, apr: 26.99, min: 55 },
  { name: "Credit card", balance: 3420, apr: 21.49, min: 95 },
  { name: "Car loan", balance: 7850, apr: 7.9, min: 285 },
];

export const ACCOUNTS = [
  { id: "checking", name: "Checking", balance: 2184, note: "bills & daily spending" },
  { id: "savings", name: "Savings", balance: 8450, note: "emergency fund" },
  { id: "credit", name: "Credit card", balance: -3420, note: "21.49% APR — avalanche target" },
  { id: "cash", name: "Cash", balance: 96, note: "in the kettle, literally" },
];

export const SAMPLE_CSV = `day,label,category,amount
25,Groceries — Fresh Mart,groceries,-52
25,Bus pass top-up,transport,-30
26,Gas heating — City Power,utilities,-96
27,Paycheck — Diego (warehouse),income,2640`;

// Closed months carry full ledgers too: each category total is split
// into dated entries with the household's usual labels, so every month
// Dec–Nov can be browsed entry by entry. Splits are deterministic and
// always sum back to the recorded category totals above.
const LABEL_POOLS = {
  housing: ["Rent — Maple St apartment", "Renter's insurance"],
  groceries: ["Groceries — Market Basket", "Groceries — Fresh Mart", "Groceries — Farmers market", "Groceries — Costco run", "Groceries — Corner store"],
  transport: ["Fuel — Route 9 station", "Bus pass — Marta", "Car insurance (monthly)", "Oil change & car wash"],
  utilities: ["Electric bill — City Power", "Water & trash — City Utilities", "Internet — FiberLink", "Mobile phones (2 lines)", "Gas heating — City Power"],
  dining: ["Pizza night — Tony's", "Coffee & pastry — Corner Café", "Burgers — Burger Barn", "Bakery treats — Sunday", "Sushi lunch — Diego & Marta"],
  health: ["Pharmacy — refills", "Dentist copay", "Vitamins & pharmacy", "Clinic visit"],
  kids: ["Childcare — Little Oaks", "School lunch accounts", "Kids' shoes — Shoe Barn", "Tutoring — Sofia, maths", "Kids' haircuts"],
  fun: ["Movie tickets — family of 4", "Streaming — music & film", "Board game — family night", "Birthday gifts", "Home supplies — hardware store"],
};

function splitTotal(total, parts, seed) {
  const weights = Array.from({ length: parts }, (_, i) => 1 + ((seed * (i + 3) * 7) % 5) * 0.35);
  const sum = weights.reduce((a, b) => a + b, 0);
  const amounts = weights.map((w) => Math.round((total * w) / sum));
  amounts[parts - 1] += total - amounts.reduce((a, b) => a + b, 0);
  return amounts;
}

export function monthTransactions(month) {
  if (month === "Nov") return TRANSACTIONS;
  const totals = MONTHLY_CATS[month];
  const income = HISTORY.find(([m]) => m === month)[1];
  const rows = [
    [1, "Paycheck — Marta (school district)", "income", Math.round(income * 0.47)],
    [5, "Paycheck — Diego (warehouse)", "income", Math.round(income * 0.415)],
  ];
  rows.push([15, "Paycheck — Marta (school district)", "income", income - rows[0][3] - rows[1][3]]);
  const saved = income - Object.values(totals).reduce((a, b) => a + b, 0);
  if (saved > 0) rows.push([16, "Transfer to savings — emergency fund", "savings", -saved]);
  let seed = month.charCodeAt(0) * 31 + month.charCodeAt(1);
  for (const cat of CATEGORIES) {
    const total = totals[cat.id] || 0;
    if (!total) continue;
    const pool = LABEL_POOLS[cat.id];
    const parts = cat.id === "housing" ? 2 : cat.id === "groceries" ? 6 : 3 + (seed % 3);
    const amounts = splitTotal(total, parts, seed);
    amounts.forEach((amt, i) => {
      const day = Math.min(30, 1 + ((seed * (i + 2) * 5) % 29));
      rows.push([day, pool[i % pool.length], cat.id, -amt]);
    });
    seed += 17;
  }
  return rows.sort((a, b) => a[0] - b[0]);
}

// Every entry settles through one of the household's accounts, so the
// ledger can be filtered per account — click an account on the overview
// and the transactions page shows only what moved through it.
export const ACCOUNT_OF = {
  income: "checking", housing: "checking", utilities: "checking", kids: "checking",
  groceries: "credit", transport: "credit", dining: "credit", health: "credit",
  fun: "cash", savings: "savings",
};
export const accountOf = (cat) => ACCOUNT_OF[cat] || "checking";
