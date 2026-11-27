// HomeLedger data: the household's seed figures and the local store.
// Everything lives in localStorage under one key, so the site works fully
// offline and keeps the family's edits between visits.

export const STORE_KEY = 'homeledger-v1';
export const HOUSEHOLD = 'The Alvarez Family';
export const CURRENT_MONTH = '2026-11';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f5d8a' },
  { id: 'groceries', label: 'Groceries', color: '#1e6b4a' },
  { id: 'transport', label: 'Transport', color: '#5b3f9e' },
  { id: 'utilities', label: 'Utilities', color: '#c98a1b' },
  { id: 'dining', label: 'Dining Out', color: '#b3372a' },
  { id: 'fun', label: 'Fun & Entertainment', color: '#7a3d85' },
  { id: 'health', label: 'Health', color: '#16605c' },
  { id: 'other', label: 'Other', color: '#6b7280' },
];

export const MONTHS = [
  { id: '2026-06', label: 'June 2026' },
  { id: '2026-07', label: 'July 2026' },
  { id: '2026-08', label: 'August 2026' },
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
];

// Past months are closed books: income and spending as they landed.
export const HISTORY = [
  { month: '2026-06', income: 5620, spent: 3120 },
  { month: '2026-07', income: 5620, spent: 2980 },
  { month: '2026-08', income: 5940, spent: 3310 },
  { month: '2026-09', income: 5620, spent: 3050 },
  { month: '2026-10', income: 5620, spent: 2890 },
];

function seedTransactions() {
  // [day, description, category, amount] — positive is money in, negative is money out.
  const rows = [
    [1, 'Paycheck — Maya Alvarez', 'income', 2600],
    [1, 'Rent — Maple Court Apt 4B', 'housing', -1450],
    [2, 'Whole Foods Market', 'groceries', -186.40],
    [3, 'City Power — electric bill', 'utilities', -92.10],
    [4, 'Shell — gas', 'transport', -48.20],
    [5, 'Netflix', 'fun', -15.49],
    [6, "Trader Joe's", 'groceries', -74.25],
    [7, 'Freelance design — Daniel', 'income', 420],
    [8, 'Dinner — Olive Garden', 'dining', -62.80],
    [9, 'Internet — Fiber 300', 'utilities', -79.99],
    [10, 'CVS Pharmacy', 'health', -34.60],
    [12, 'Costco — weekly shop', 'groceries', -212.75],
    [13, 'Monthly bus pass', 'transport', -55],
    [14, 'Water bill', 'utilities', -46.30],
    [15, 'Paycheck — Maya Alvarez', 'income', 2600],
    [15, 'Takeout — Thai Orchid', 'dining', -38.50],
    [17, 'Movie night — Regal Cinemas', 'fun', -27],
    [19, 'Whole Foods Market', 'groceries', -158.90],
    [20, 'Car insurance — Geico', 'transport', -118],
    [21, 'Gym — FitZone', 'health', -29],
    [22, 'Coffee — Blue Bottle', 'dining', -12.40],
    [24, 'Target — household goods', 'other', -86.15],
    [25, "Trader Joe's", 'groceries', -96.10],
    [26, 'Chevron — gas', 'transport', -41.75],
  ];
  return rows.map(([day, description, category, amount], i) => ({
    id: 't' + (i + 1),
    date: '2026-11-' + String(day).padStart(2, '0'),
    description,
    category,
    amount,
  }));
}

export function seedState() {
  return {
    budgets: {
      housing: 1500,
      groceries: 650,
      transport: 320,
      utilities: 280,
      dining: 220,
      fun: 150,
      health: 120,
      other: 150,
    },
    transactions: seedTransactions(),
    bills: [
      { id: 'b1', name: 'Rent — Maple Court Apt 4B', amount: 1450, due: '2026-12-01', autopay: true },
      { id: 'b2', name: 'City Power — electric (estimate)', amount: 95, due: '2026-12-03', autopay: true },
      { id: 'b3', name: 'Netflix', amount: 15.49, due: '2026-12-05', autopay: true },
      { id: 'b4', name: 'Internet — Fiber 300', amount: 79.99, due: '2026-12-09', autopay: true },
      { id: 'b5', name: 'Car insurance — Geico', amount: 118, due: '2026-12-20', autopay: false },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for peace of mind.' },
      { id: 'g2', name: 'Family vacation — Oregon coast', target: 2400, saved: 1150, note: 'Cabin for a week next summer, kids included.' },
      { id: 'g3', name: 'New washing machine', target: 900, saved: 620, note: 'The old one leaks. Replace before it floods the laundry room.' },
    ],
    nextId: 100,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch (err) {
    // A corrupt store falls back to the seed data rather than a blank page.
  }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: 'Income', color: '#c98a1b' };
}

export function monthLabel(monthId) {
  const found = MONTHS.find((m) => m.id === monthId);
  return found ? found.label : monthId;
}

export function monthTransactions(state, monthId) {
  return state.transactions.filter((t) => t.date.slice(0, 7) === monthId);
}

export function monthTotals(state, monthId) {
  const txs = monthTransactions(state, monthId);
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const tx of txs) {
    if (tx.amount >= 0) {
      income += tx.amount;
    } else {
      spent += -tx.amount;
      byCategory[tx.category] = (byCategory[tx.category] || 0) + -tx.amount;
    }
  }
  return { income, spent, left: income - spent, byCategory };
}

export function budgetTotal(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

// Categories whose spending already passed their monthly budget, with the
// overspend attached — the dashboard's heads-up and the budgets page share it.
export function overBudgetCategories(state, monthId) {
  const totals = monthTotals(state, monthId);
  return CATEGORIES
    .map((cat) => ({
      cat,
      spent: totals.byCategory[cat.id] || 0,
      budget: state.budgets[cat.id] || 0,
    }))
    .filter((x) => x.spent > x.budget)
    .map((x) => ({ ...x, over: x.spent - x.budget }));
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[Number(m) - 1] + ' ' + Number(d);
}

export function longDate(iso) {
  const [y, m, d] = iso.split('-');
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Number(m) - 1] + ' ' + Number(d) + ', ' + y;
}
