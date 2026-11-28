# make-fun-best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arunanala65-spec/make-fun-best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arunanala65-spec/make-fun-best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**HearthLedger** — a household budget site that runs entirely in the browser, offline, from its own static files. It opens on a November 2026 overview for a sample family of four: money in, money out, what's left, and the savings rate, with a donut of where the money went, per-category budget bars, recent activity, regular bills and savings-goal progress. The Transactions page is a filterable, searchable ledger with a working add-transaction form; Budgets lets you retune every category limit; Savings goals tracks three pots with editable targets and finish-line estimates; and the Monthly report charts cumulative spending against an even budget pace, compares every category with October, and runs a 50/30/20 check. Every control works client-side and every chart is inline SVG computed from the same data — no network requests, no build step, responsive on desktop and phone.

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
