# make-fun-best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arunanala65-spec/make-fun-best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arunanala65-spec/make-fun-best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Kettle & Coin** — a household budget planner that runs entirely in the browser, offline, from its own static files. It opens on a November 2026 overview for the Alvarez household: money in, money out, what is left, a safe-to-spend-per-day figure, a month-end forecast, a donut of where the money went, budget bars with a pace marker for the day of the month, a day-by-day spending heatmap, bills still to pay, savings-goal progress and recent activity. Seven linked pages, every control working: a searchable transaction ledger with a working add-transaction form; per-category budgets retuned by slider or number; a bills page with yearly costs and paid toggles; savings goals with finish-date forecasts and one-tap top-ups; a money planner with a 50/30/20 paycheck split, an emergency-fund target calculator and an avalanche debt-payoff simulator with a debt-free date; and a monthly report with a cumulative spending-pace chart, a month-versus-month category table and saving tips computed from the household's own figures. All charts are inline SVG computed from the same records — no network requests, no build step, responsive on desktop and phone.

Referral: https://make.fun/r/ce51ph37

## Run it

Preview the site locally (Node 22+, no install, no build step):

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in (copies `app/` and `screenshots/` to the output directory and writes `dossier.json`):

```sh
node main.ts
# outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ce51ph37&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
