# HomeLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/genahjasa/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/genahjasa/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger keeps one household's money in one place: income, spending, budgets, bills and savings goals, all offline in the browser. No account, no network, no fees — the data lives on the device in localStorage.

## What it does

- **Dashboard** — income, spent, left to spend and savings rate for the month, a donut of where the money went, budget bars, recent transactions and upcoming bills. Over-budget categories get a plain-language heads-up.
- **Transactions** — add income or expenses, search by description, filter by category, delete mistakes. Every figure on the site updates from the same list.
- **Budgets** — set a monthly budget per category; bars turn amber at 85% and red over 100%, with plain advice on setting a budget that sticks.
- **Goals** — savings goals with progress bars and one-tap top-ups, plus a form to start a new goal.
- **Reports** — six months of spending against income on a canvas bar chart, spending vs budget by category, and five short insights written from the household's own numbers.

The sample household is the Alvarez family in November 2026: $5,620 in, $2,965.68 out so far, groceries $78.40 over its $650 budget. Edit anything — add a transaction, change a budget, top up a goal — and the whole site follows.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — desktop or phone size. No build step, no dependencies, no network requests: `app/` is plain static files.

## Layout

- `app/index.html` — the single page shell, navigation and month picker
- `app/style.css` — the whole design, responsive down to a phone
- `app/data.js` — seed figures, categories, and the localStorage store
- `app/charts.js` — donut and monthly-bar charts drawn on canvas
- `app/views.js` — one render function per page
- `app/main.js` — hash routing and every control's wiring
- `main.ts` — the make.fun hand-in program (Node 22, standard library only)
- `screenshots/` — renders of the site in a browser, desktop and phone

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=maqpwds7&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
