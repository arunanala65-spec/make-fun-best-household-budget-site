// HearthLedger app shell: hash routing, the in-memory model, and every
// control's behaviour. Data starts in data.js; from there the household can
// add or remove transactions, retune category limits and edit savings goals
// — all client-side, all reflected in every view on the next render.
//
//   #/               overview (dashboard)
//   #/transactions   filterable ledger + add form
//   #/budgets        per-category limits
//   #/goals          savings goals
//   #/report         monthly report
//
// window.__shotReady flips true once a view is on screen, so a screenshot
// script knows when to capture.

import { household, categories, transactions, goals, bills, previousMonth } from './data.js';
import { dashboard, transactionsView, budgetsView, goalsView, reportView, missing } from './views.js';

// Mutable copies: the imported data stays pristine so "restore" can use it.
// Nothing here is persisted — reloading the page returns to the sample month,
// which keeps the demo honest: every control's effect is visible at once.
const state = {
  categories: categories.map((c) => ({ ...c })),
  transactions: transactions.map((t) => ({ ...t })),
  goals: goals.map((g) => ({ ...g })),
  filters: { category: 'all', kind: 'all', search: '' },
  seq: transactions.length,
};

const app = document.getElementById('app');

function buildModel() {
  const spentByCat = {};
  let income = 0;
  let expenses = 0;
  for (const t of state.transactions) {
    if (t.kind === 'income') income += t.amount;
    else {
      expenses += t.amount;
      spentByCat[t.category] = (spentByCat[t.category] ?? 0) + t.amount;
    }
  }
  const cats = state.categories.map((c) => ({ ...c, spent: Math.round((spentByCat[c.id] ?? 0) * 100) / 100 }));
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]));
  const saved = spentByCat.savings ?? 0;
  const budgetTotal = cats.reduce((s, c) => s + c.limit, 0);
  const totals = {
    income,
    expenses,
    saved,
    left: income - expenses,
    budgetTotal,
    savingsRate: income > 0 ? Math.round((saved / income) * 100) : 0,
  };

  // Cumulative daily spending for the report's pace line (days with entries).
  const byDay = {};
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    const day = Number(t.date.slice(8, 10));
    byDay[day] = (byDay[day] ?? 0) + t.amount;
  }
  let running = 0;
  const daily = Object.keys(byDay)
    .map(Number)
    .sort((a, b) => a - b)
    .map((day) => {
      running += byDay[day];
      return { day, cumulative: Math.round(running * 100) / 100 };
    });

  const sorted = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const f = state.filters;
  const filtered = sorted.filter((t) => {
    if (f.category !== 'all' && t.category !== f.category) return false;
    if (f.kind !== 'all' && t.kind !== f.kind) return false;
    if (f.search && !t.label.toLowerCase().includes(f.search.toLowerCase())) return false;
    return true;
  });

  return {
    household,
    categories: cats,
    catById,
    totals,
    bills,
    goals: state.goals,
    previousMonth,
    daily,
    recent: sorted.slice(0, 6),
    filtered,
    filters: f,
    allCount: state.transactions.length,
  };
}

const routes = {
  '': { title: 'Overview', view: dashboard, nav: 'dashboard' },
  '/': { title: 'Overview', view: dashboard, nav: 'dashboard' },
  '/transactions': { title: 'Transactions', view: transactionsView, nav: 'transactions' },
  '/budgets': { title: 'Budgets', view: budgetsView, nav: 'budgets' },
  '/goals': { title: 'Savings goals', view: goalsView, nav: 'goals' },
  '/report': { title: 'Monthly report', view: reportView, nav: 'report' },
};

function render() {
  window.__shotReady = false;
  const path = location.hash.replace(/^#/, '');
  const route = routes[path];
  const model = buildModel();
  if (route) {
    document.title = `${route.title} | HearthLedger`;
    app.innerHTML = route.view(model);
    for (const link of document.querySelectorAll('[data-nav]')) {
      link.classList.toggle('nav-active', link.dataset.nav === route.nav);
    }
  } else {
    document.title = 'Not found | HearthLedger';
    app.innerHTML = missing();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// --- Controls ---------------------------------------------------------------
// One delegated listener set on the app root: views are re-rendered as
// strings, so handlers must not be bound to elements that get replaced.

app.addEventListener('change', (event) => {
  const el = event.target;
  if (el.matches('[data-filter]')) {
    state.filters[el.dataset.filter] = el.value;
    render();
    const again = document.getElementById(el.id);
    if (again) again.focus();
  }
});

app.addEventListener('input', (event) => {
  const el = event.target;
  if (el.matches('[data-filter="search"]')) {
    state.filters.search = el.value;
    render();
    const again = document.getElementById('f-search');
    if (again) {
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    }
  }
});

app.addEventListener('submit', (event) => {
  const form = event.target;

  if (form.id === 'add-form') {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const label = String(data.get('label') ?? '').trim();
    const date = String(data.get('date') ?? '');
    if (!label || !(amount > 0) || !date) return;
    state.seq += 1;
    state.transactions.push({
      id: `t${state.seq}`,
      date,
      label,
      category: data.get('kind') === 'income' ? 'income' : String(data.get('category')),
      amount: Math.round(amount * 100) / 100,
      kind: String(data.get('kind')),
    });
    state.filters = { category: 'all', kind: 'all', search: '' };
    render();
    const note = document.getElementById('add-note');
    if (note) note.textContent = `Added “${label}”. The overview, budgets and report now include it.`;
    return;
  }

  if (form.matches('[data-limit-form]')) {
    event.preventDefault();
    const cat = state.categories.find((c) => c.id === form.dataset.limitForm);
    const value = Number(new FormData(form).get('limit'));
    if (cat && value >= 0) {
      cat.limit = Math.round(value);
      render();
      const note = document.getElementById('limit-note');
      if (note) note.textContent = `${cat.name} limit saved — charts everywhere now use it.`;
    }
    return;
  }

  if (form.matches('[data-goal-form]')) {
    event.preventDefault();
    const goal = state.goals.find((g) => g.id === form.dataset.goalForm);
    const data = new FormData(form);
    const target = Number(data.get('target'));
    const monthly = Number(data.get('monthly'));
    if (goal && target > 0 && monthly >= 0) {
      goal.target = Math.round(target);
      goal.monthly = Math.round(monthly);
      render();
    }
  }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;

  if (action === 'delete-txn') {
    state.transactions = state.transactions.filter((t) => t.id !== button.dataset.id);
    render();
  } else if (action === 'reset-filters') {
    state.filters = { category: 'all', kind: 'all', search: '' };
    render();
  } else if (action === 'reset-limits') {
    state.categories = categories.map((c) => ({ ...c }));
    render();
  } else if (action === 'top-up') {
    const goal = state.goals.find((g) => g.id === button.dataset.id);
    if (goal) {
      goal.saved = Math.min(goal.target, goal.saved + 50);
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
