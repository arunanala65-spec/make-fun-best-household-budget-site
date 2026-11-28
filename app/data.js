// HearthLedger sample data: one household, one month (November 2026).
// Everything the site shows is computed from these figures in the browser;
// nothing is fetched. Amounts are US dollars. A transaction with
// kind "income" adds money, kind "expense" spends it.

export const household = {
  name: 'The Hartono household',
  members: 'Bima, Sari, and two kids (ages 9 and 6)',
  monthLabel: 'November 2026',
  monthKey: '2026-11',
  currency: '$',
  daysInMonth: 30,
  today: 25, // the sample month is "today" on the 25th; five days remain
};

export const categories = [
  { id: 'housing', name: 'Housing', limit: 1450, color: '#2f6f4f', group: 'needs' },
  { id: 'groceries', name: 'Groceries', limit: 850, color: '#e07a3f', group: 'needs' },
  { id: 'utilities', name: 'Utilities', limit: 340, color: '#4f7fa8', group: 'needs' },
  { id: 'transport', name: 'Transport', limit: 440, color: '#8a6fb8', group: 'needs' },
  { id: 'health', name: 'Health', limit: 180, color: '#c94f6d', group: 'needs' },
  { id: 'kids', name: 'Kids & school', limit: 260, color: '#d9a441', group: 'needs' },
  { id: 'dining', name: 'Dining out', limit: 240, color: '#b85c38', group: 'wants' },
  { id: 'fun', name: 'Entertainment', limit: 160, color: '#3f9e8f', group: 'wants' },
  { id: 'subs', name: 'Subscriptions', limit: 90, color: '#6b7f59', group: 'wants' },
  { id: 'shopping', name: 'Shopping', limit: 220, color: '#a8577a', group: 'wants' },
  { id: 'savings', name: 'Savings', limit: 700, color: '#38618c', group: 'savings' },
];

export const transactions = [
  { id: 't01', date: '2026-11-01', label: 'Salary — Bima (warehouse lead)', category: 'income', amount: 2950, kind: 'income' },
  { id: 't02', date: '2026-11-01', label: 'Rent — two-bedroom house', category: 'housing', amount: 1450, kind: 'expense' },
  { id: 't03', date: '2026-11-02', label: 'Weekly groceries — market & store', category: 'groceries', amount: 148.2, kind: 'expense' },
  { id: 't04', date: '2026-11-02', label: 'Fuel — family car', category: 'transport', amount: 52, kind: 'expense' },
  { id: 't05', date: '2026-11-03', label: 'School lunch money (2 kids, week 1)', category: 'kids', amount: 40, kind: 'expense' },
  { id: 't06', date: '2026-11-03', label: 'Coffee & pastries with neighbours', category: 'dining', amount: 18.5, kind: 'expense' },
  { id: 't07', date: '2026-11-04', label: 'Salary — Sari (part-time clinic)', category: 'income', amount: 1620, kind: 'income' },
  { id: 't08', date: '2026-11-04', label: 'Pharmacy — vitamins & cold medicine', category: 'health', amount: 34.75, kind: 'expense' },
  { id: 't09', date: '2026-11-05', label: 'Groceries — top-up shop', category: 'groceries', amount: 63.4, kind: 'expense' },
  { id: 't10', date: '2026-11-05', label: 'Bus passes — monthly (2 adults)', category: 'transport', amount: 96, kind: 'expense' },
  { id: 't11', date: '2026-11-06', label: 'Freelance design job — Sari', category: 'income', amount: 280, kind: 'income' },
  { id: 't12', date: '2026-11-06', label: 'Takeaway noodles, family night', category: 'dining', amount: 42, kind: 'expense' },
  { id: 't13', date: '2026-11-07', label: 'Kids’ shoes (both outgrew theirs)', category: 'kids', amount: 74.9, kind: 'expense' },
  { id: 't14', date: '2026-11-07', label: 'Cinema tickets — Saturday matinee', category: 'fun', amount: 36, kind: 'expense' },
  { id: 't15', date: '2026-11-08', label: 'Groceries — weekend market', category: 'groceries', amount: 121.6, kind: 'expense' },
  { id: 't16', date: '2026-11-08', label: 'Transfer to emergency fund', category: 'savings', amount: 350, kind: 'expense' },
  { id: 't17', date: '2026-11-09', label: 'Streaming bundle (music + video)', category: 'subs', amount: 27, kind: 'expense' },
  { id: 't18', date: '2026-11-09', label: 'School supplies — notebooks & art kit', category: 'kids', amount: 28.3, kind: 'expense' },
  { id: 't19', date: '2026-11-10', label: 'Dentist check-up — Bima', category: 'health', amount: 65, kind: 'expense' },
  { id: 't20', date: '2026-11-10', label: 'Lunch out — Sari with coworkers', category: 'dining', amount: 16.8, kind: 'expense' },
  { id: 't21', date: '2026-11-11', label: 'Groceries — midweek shop', category: 'groceries', amount: 88.15, kind: 'expense' },
  { id: 't22', date: '2026-11-11', label: 'Fuel — family car', category: 'transport', amount: 48.5, kind: 'expense' },
  { id: 't23', date: '2026-11-12', label: 'Electricity bill', category: 'utilities', amount: 132.4, kind: 'expense' },
  { id: 't24', date: '2026-11-12', label: 'Birthday gift — nephew', category: 'shopping', amount: 35, kind: 'expense' },
  { id: 't25', date: '2026-11-13', label: 'Transfer to holiday fund', category: 'savings', amount: 200, kind: 'expense' },
  { id: 't26', date: '2026-11-13', label: 'Pizza night at home', category: 'dining', amount: 39.6, kind: 'expense' },
  { id: 't27', date: '2026-11-14', label: 'Groceries — weekend market', category: 'groceries', amount: 134.85, kind: 'expense' },
  { id: 't28', date: '2026-11-14', label: 'Board game for family nights', category: 'fun', amount: 29.99, kind: 'expense' },
  { id: 't29', date: '2026-11-15', label: 'Internet — fibre plan', category: 'utilities', amount: 59, kind: 'expense' },
  { id: 't30', date: '2026-11-15', label: 'Winter jackets (sale, both kids)', category: 'shopping', amount: 89.8, kind: 'expense' },
  { id: 't31', date: '2026-11-16', label: 'School lunch money (2 kids, week 3)', category: 'kids', amount: 40, kind: 'expense' },
  { id: 't32', date: '2026-11-16', label: 'Bakery stop after school run', category: 'dining', amount: 12.4, kind: 'expense' },
  { id: 't33', date: '2026-11-17', label: 'Groceries — top-up shop', category: 'groceries', amount: 57.3, kind: 'expense' },
  { id: 't34', date: '2026-11-17', label: 'Car service — oil & filters', category: 'transport', amount: 110, kind: 'expense' },
  { id: 't35', date: '2026-11-18', label: 'Mobile phones — family plan', category: 'utilities', amount: 84, kind: 'expense' },
  { id: 't36', date: '2026-11-18', label: 'Transfer to laptop fund', category: 'savings', amount: 120, kind: 'expense' },
  { id: 't37', date: '2026-11-19', label: 'Anniversary dinner out', category: 'dining', amount: 86, kind: 'expense' },
  { id: 't38', date: '2026-11-19', label: 'Streaming add-on — kids’ channel', category: 'subs', amount: 9.99, kind: 'expense' },
  { id: 't39', date: '2026-11-20', label: 'Water bill', category: 'utilities', amount: 46.2, kind: 'expense' },
  { id: 't40', date: '2026-11-20', label: 'Groceries — weekend market', category: 'groceries', amount: 126.45, kind: 'expense' },
  { id: 't41', date: '2026-11-21', label: 'Zoo day — tickets & snacks', category: 'fun', amount: 58.5, kind: 'expense' },
  { id: 't42', date: '2026-11-21', label: 'Kitchenware — replacement pan', category: 'shopping', amount: 42.5, kind: 'expense' },
  { id: 't43', date: '2026-11-22', label: 'Car insurance — monthly', category: 'transport', amount: 118, kind: 'expense' },
  { id: 't44', date: '2026-11-22', label: 'Pharmacy — first-aid restock', category: 'health', amount: 22.6, kind: 'expense' },
  { id: 't45', date: '2026-11-23', label: 'School lunch money (2 kids, week 4)', category: 'kids', amount: 40, kind: 'expense' },
  { id: 't46', date: '2026-11-23', label: 'Coffee beans & tea restock', category: 'groceries', amount: 24.9, kind: 'expense' },
  { id: 't47', date: '2026-11-24', label: 'Takeaway burgers, movie night', category: 'dining', amount: 44.25, kind: 'expense' },
  { id: 't48', date: '2026-11-24', label: 'Cloud storage & photo backup', category: 'subs', amount: 11.99, kind: 'expense' },
  { id: 't49', date: '2026-11-25', label: 'Groceries — midweek shop', category: 'groceries', amount: 79.6, kind: 'expense' },
  { id: 't50', date: '2026-11-25', label: 'Books — kids’ reading club', category: 'kids', amount: 19.8, kind: 'expense' },
];

export const goals = [
  {
    id: 'emergency',
    name: 'Emergency fund',
    note: 'Three months of essentials, kept in a separate savings account.',
    target: 6000,
    saved: 3850,
    monthly: 350,
    color: '#38618c',
  },
  {
    id: 'holiday',
    name: 'Family holiday — coast trip',
    note: 'Five days by the sea next school break: travel, stay and food.',
    target: 2400,
    saved: 900,
    monthly: 200,
    color: '#3f9e8f',
  },
  {
    id: 'laptop',
    name: 'New laptop for Sari’s freelance work',
    note: 'Replaces the 2019 machine that now struggles with design files.',
    target: 1100,
    saved: 640,
    monthly: 120,
    color: '#d9a441',
  },
];

export const bills = [
  { name: 'Rent — two-bedroom house', amount: 1450, dueDay: 1, paid: true },
  { name: 'Streaming bundle', amount: 27, dueDay: 9, paid: true },
  { name: 'Electricity', amount: 132.4, dueDay: 12, paid: true },
  { name: 'Internet — fibre plan', amount: 59, dueDay: 15, paid: true },
  { name: 'Mobile phones — family plan', amount: 84, dueDay: 18, paid: true },
  { name: 'Water', amount: 46.2, dueDay: 20, paid: true },
  { name: 'Car insurance', amount: 118, dueDay: 22, paid: true },
  { name: 'Home insurance', amount: 64, dueDay: 27, paid: false },
  { name: 'Kids’ swimming lessons', amount: 56, dueDay: 28, paid: false },
];

// October 2026 totals per category, for the monthly report comparison.
export const previousMonth = {
  label: 'October 2026',
  income: 4780,
  byCategory: {
    housing: 1450,
    groceries: 612.3,
    utilities: 298.75,
    transport: 356.2,
    health: 96.4,
    kids: 228.1,
    dining: 268.9,
    fun: 121.3,
    subs: 48.98,
    shopping: 264.6,
    savings: 670,
  },
};
