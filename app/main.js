// Kettle & Coin entry point: hash routing, live state and control wiring.
// Everything runs client-side from static files; state persists on-device.
import { freshState } from "./data.js";
import {
  dashboardView, transactionsView, budgetsView, billsView, goalsView,
  plannerView, reportView,
} from "./views.js";

const STORAGE_KEY = "kettle-coin-v3";
const app = document.getElementById("app");

let state = loadState();
const ui = { query: "", cat: "All", sort: "day-desc" };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* first visit or storage unavailable */ }
  return freshState();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

const ROUTES = {
  "": { nav: "dashboard", view: () => dashboardView(state) },
  "/": { nav: "dashboard", view: () => dashboardView(state) },
  "/transactions": { nav: "transactions", view: () => transactionsView(state, ui) },
  "/budgets": { nav: "budgets", view: () => budgetsView(state) },
  "/bills": { nav: "bills", view: () => billsView(state) },
  "/goals": { nav: "goals", view: () => goalsView(state) },
  "/planner": { nav: "planner", view: () => plannerView(state) },
  "/report": { nav: "report", view: () => reportView(state) },
};

function render() {
  const route = ROUTES[location.hash.replace(/^#/, "")] ?? ROUTES["/"];
  app.innerHTML = route.view();
  document.querySelectorAll("[data-nav]").forEach((a) =>
    a.classList.toggle("active", a.dataset.nav === route.nav));
  wire();
}

function refresh() { saveState(); render(); }

function wire() {
  app.querySelectorAll("[data-bind]").forEach((el) => {
    el.addEventListener("input", () => { ui[el.dataset.bind] = el.value; render(); restoreFocus(el); });
    el.addEventListener("change", () => { ui[el.dataset.bind] = el.value; render(); });
  });
  app.querySelectorAll("[data-action]").forEach((el) => {
    const action = el.dataset.action;
    if (el.tagName === "INPUT") {
      el.addEventListener("input", () => handleInput(el, action));
      el.addEventListener("change", () => handleInput(el, action));
    } else {
      el.addEventListener("click", () => handleClick(el, action));
    }
  });
  const form = app.querySelector("#add-tx");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = form.querySelector("#tx-desc").value.trim();
    const cat = form.querySelector("#tx-cat").value;
    const amount = Number(form.querySelector("#tx-amount").value);
    const day = Number(form.querySelector("#tx-day").value);
    if (!desc || !(amount > 0) || !(day >= 1)) return;
    state.transactions.push({ id: "t" + Date.now(), day, desc, cat, amount, kind: "out" });
    refresh();
  });
}

function restoreFocus(el) {
  const again = app.querySelector(`[data-bind="${el.dataset.bind}"]`);
  if (again && el.type === "search") {
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  }
}

function handleInput(el, action) {
  const v = Number(el.value);
  if (Number.isNaN(v)) return;
  if (action === "budget-range" || action === "budget-number") {
    state.budgets[el.dataset.cat] = v;
  } else if (action === "goal-range" || action === "goal-number") {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g) g.monthly = v;
  } else if (action === "extra-range" || action === "extra-number") {
    state.extraPayment = v;
  } else if (action === "bill-paid") {
    const b = state.bills.find((x) => x.id === el.dataset.id);
    if (b) b.paid = el.checked;
  }
  refresh();
}

function handleClick(el, action) {
  if (action === "delete-tx") {
    state.transactions = state.transactions.filter((x) => x.id !== el.dataset.id);
  } else if (action === "goal-topup") {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g) g.saved += Number(el.dataset.amount);
  }
  refresh();
}

window.addEventListener("hashchange", render);
render();
