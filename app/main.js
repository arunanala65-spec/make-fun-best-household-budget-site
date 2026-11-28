// Kettle & Coin entry point: hash routing, live state and control wiring.
// Everything runs client-side from static files; state persists on-device.

import { freshState } from "./data.js";
import {
  dashboardView, transactionsView, budgetsView, billsView, goalsView,
  plannerView, reportView,
} from "./views.js";

const STORAGE_KEY = "kettle-coin-v1";
const app = document.getElementById("app");

let state = loadState();
const ui = { query: "", category: "", sort: "date", pay: null, efMonths: 3, debtPayment: 320 };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch { /* storage unavailable (private mode, file://) — fall through to seed */ }
  return freshState();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* keep running in memory */ }
}

function currentRoute() {
  const hash = location.hash.replace(/^#\//, "").split("?")[0];
  return hash || "dashboard";
}

function render() {
  const route = currentRoute();
  const views = {
    dashboard: () => dashboardView(state),
    transactions: () => transactionsView(state, ui),
    budgets: () => budgetsView(state),
    bills: () => billsView(state),
    goals: () => goalsView(state),
    planner: () => plannerView(state, ui),
    report: () => reportView(state),
  };
  app.innerHTML = (views[route] ?? views.dashboard)();
  for (const link of document.querySelectorAll("[data-nav]")) {
    link.classList.toggle("active", link.dataset.nav === route);
  }
  document.title = `Kettle & Coin — ${route === "dashboard" ? "Overview" : route[0].toUpperCase() + route.slice(1)}`;
}

function rerenderKeepingFocus() {
  const active = document.activeElement;
  const id = active?.id;
  const value = active?.value;
  const start = active?.selectionStart;
  render();
  if (id) {
    const next = document.getElementById(id);
    if (next) {
      next.focus();
      if (typeof start === "number" && "setSelectionRange" in next) {
        try { next.setSelectionRange(start, start); } catch { /* range inputs */ }
      }
      if (value !== undefined && next.type === "text") next.value = value;
    }
  }
}

/* ---------- click actions ---------- */
app.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "delete-tx") {
    state.transactions = state.transactions.filter((t) => t.id !== id);
  } else if (action === "toggle-bill") {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) bill.paid = !bill.paid;
  } else if (action === "goal-add") {
    const goal = state.goals.find((g) => g.id === id);
    const amount = Number(btn.dataset.amount ?? 0);
    if (goal && amount > 0) goal.saved = Math.min(goal.target, goal.saved + amount);
  } else {
    return;
  }
  saveState();
  render();
});

/* ---------- live inputs (sliders, search, selects) ---------- */
app.addEventListener("input", (event) => {
  const el = event.target.closest("[data-action-input]");
  if (!el) return;
  const kind = el.dataset.actionInput;
  if (kind === "tx-query") { ui.query = el.value; rerenderKeepingFocus(); return; }
  if (kind === "tx-category") { ui.category = el.value; render(); return; }
  if (kind === "tx-sort") { ui.sort = el.value; render(); return; }
  if (kind === "budget") {
    const cat = state.categories.find((c) => c.id === el.dataset.id);
    const value = Math.max(0, Number(el.value) || 0);
    if (cat) cat.budget = value;
    saveState();
    rerenderKeepingFocus();
    return;
  }
  if (kind === "goal-monthly") {
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal) goal.monthly = Math.max(0, Number(el.value) || 0);
    saveState();
    rerenderKeepingFocus();
    return;
  }
  if (kind === "plan-pay") { ui.pay = Number(el.value) || 0; rerenderKeepingFocus(); return; }
  if (kind === "plan-ef") { ui.efMonths = Number(el.value) || 3; rerenderKeepingFocus(); return; }
  if (kind === "plan-debt") { ui.debtPayment = Number(el.value) || 0; rerenderKeepingFocus(); }
});

/* ---------- add-transaction form ---------- */
app.addEventListener("submit", (event) => {
  if (event.target.id !== "add-tx-form") return;
  event.preventDefault();
  const form = new FormData(event.target);
  const label = String(form.get("label") ?? "").trim();
  const amount = Math.abs(Number(form.get("amount")) || 0);
  const kind = String(form.get("kind") ?? "out");
  const category = kind === "in" ? "income" : String(form.get("category") ?? "shopping");
  const date = String(form.get("date") ?? "2026-11-24");
  if (!label || !amount) return;
  state.nextTx += 1;
  state.transactions.push({
    id: `t${state.nextTx}`,
    date,
    label,
    category,
    amount: kind === "in" ? amount : -amount,
  });
  saveState();
  render();
});

window.addEventListener("hashchange", () => {
  render();
  app.focus({ preventScroll: false });
  window.scrollTo(0, 0);
});

render();
