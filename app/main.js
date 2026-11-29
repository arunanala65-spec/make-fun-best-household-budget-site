// Kettle & Coin — page routing + every control wired to the ledger state.
import { TRANSACTIONS, BILLS } from "./data.js";
import { parseCSV, setCurrency } from "./calc.js";
import * as V from "./views.js";

const state = {
  txs: TRANSACTIONS.map((t) => [...t]),
  budgets: {},
  paid: BILLS.map((b) => b.paid),
  topups: {},
  q: "", cat: "all", sort: "date-desc", acct: "all",
  pay: 2980, extra: 150, emMonths: 6, month: "Nov",
};

const pages = {
  overview: V.viewOverview,
  transactions: V.viewTransactions,
  budgets: V.viewBudgets,
  bills: V.viewBills,
  goals: V.viewGoals,
  planner: V.viewPlanner,
  report: V.viewReport,
};

const app = document.getElementById("app");

function currentPage() {
  const h = location.hash.replace("#", "").split("?")[0];
  return pages[h] ? h : "overview";
}

// Planner sliders can be preset from the address bar (e.g.
// #planner?pay=3400&extra=250) so a shared link opens on that scenario.
function applyHashParams() {
  const q = location.hash.split("?")[1];
  if (!q) return;
  const p = new URLSearchParams(q);
  for (const k of ["pay", "extra", "emMonths"]) if (p.has(k)) state[k] = Number(p.get(k));
  if (p.has("cur")) setCurrency(p.get("cur"));
  // ?add=25|Groceries — Market Basket|groceries|-64 lands a shared entry
  // straight in the ledger, so a link can carry "I just spent this".
  if (p.has("add") && !state._added) {
    const [day, label, cat, amt] = p.get("add").split("|");
    if (label && cat && amt) { state.txs.push([Number(day) || 24, label, cat, Number(amt)]); state._added = true; }
  }
}

function render() {
  applyHashParams();
  const page = currentPage();
  document.querySelectorAll("#tabs a").forEach((a) =>
    a.classList.toggle("active", a.dataset.page === page));
  app.innerHTML = pages[page](state);
  wire(page);
}

function wire(page) {
  if (page === "overview" || page === "transactions") {
    document.querySelectorAll("[data-month]").forEach((b) => b.addEventListener("click", () => { state.month = b.dataset.month; render(); }));
    document.querySelectorAll("[data-acct]").forEach((b) => b.addEventListener("click", () => { state.acct = b.dataset.acct; location.hash = "transactions"; }));
  }
  if (page === "transactions") {
    const q = document.getElementById("tx-q");
    q.addEventListener("input", () => { state.q = q.value; render(); const el = document.getElementById("tx-q"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
    document.getElementById("tx-cat").addEventListener("change", (e) => { state.cat = e.target.value; render(); });
    document.getElementById("tx-acct").addEventListener("change", (e) => { state.acct = e.target.value; render(); });
    document.getElementById("tx-sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const [label, day, amt] = b.dataset.del.split("|");
      const i = state.txs.findIndex((t) => t[1] === label && String(t[0]) === day && String(t[3]) === amt);
      if (i >= 0) state.txs.splice(i, 1);
      render();
    }));
    document.getElementById("add-btn").addEventListener("click", () => {
      const label = document.getElementById("add-label").value.trim();
      const cat = document.getElementById("add-cat").value;
      const amt = Math.abs(Number(document.getElementById("add-amt").value));
      const day = Math.min(30, Math.max(1, Number(document.getElementById("add-day").value) || 24));
      if (!label || !amt) return;
      state.txs.push([day, label, cat, cat === "income" ? amt : -amt]);
      state.txs.sort((a, b) => a[0] - b[0]);
      render();
    });
    const doImport = (text) => {
      const rows = parseCSV(text);
      if (!rows.length) { document.getElementById("csv-msg").textContent = "No valid rows found."; return; }
      state.txs.push(...rows);
      state.txs.sort((a, b) => a[0] - b[0]);
      render();
    };
    document.getElementById("csv-import").addEventListener("click", () => doImport(document.getElementById("csv-text").value));
    document.getElementById("csv-file").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (f) doImport(await f.text());
    });
  }
  if (page === "budgets") {
    document.querySelectorAll("[data-budget]").forEach((r) => r.addEventListener("input", () => { state.budgets[r.dataset.budget] = Number(r.value); render(); }));
    document.querySelectorAll("[data-budget-num]").forEach((n) => n.addEventListener("change", () => { state.budgets[n.dataset.budgetNum] = Number(n.value); render(); }));
  }
  if (page === "bills") {
    document.querySelectorAll("[data-bill]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.bill);
      state.paid[i] = !state.paid[i];
      render();
    }));
  }
  if (page === "goals") {
    document.querySelectorAll("[data-topup]").forEach((b) => b.addEventListener("click", () => {
      const [i, amt] = b.dataset.topup.split("|");
      state.topups[i] = (state.topups[i] || 0) + Number(amt);
      render();
    }));
  }
  if (page === "planner") {
    document.getElementById("extra").addEventListener("input", (e) => { state.extra = Number(e.target.value); render(); });
    document.getElementById("pay").addEventListener("change", (e) => { state.pay = Number(e.target.value) || 0; render(); });
    document.getElementById("em-months").addEventListener("input", (e) => { state.emMonths = Number(e.target.value); render(); });
  }
}

window.addEventListener("hashchange", render);
render();
