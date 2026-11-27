# Rupiah Ledger — Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ahridwann/best-household-budget-site-20261126-1457-v3/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ahridwann/best-household-budget-site-20261126-1457-v3/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site that runs entirely in the browser, offline, on desktop and phone. Plan the month, track every expense, grow savings goals, watch the six-month trend, and never miss a bill — with real Indonesian figures from BPS (Statistics Indonesia, Susenas March 2024).

## What it does

- **Overview** — month summary, spending donut with a full 7-category legend, spent-vs-planned bars, a 6-month strip, goals preview and recent expenses.
- **Planner** — income lines and 7 expense categories with formatted rupiah inputs, live totals and a zero-based left-to-assign gauge.
- **Tracker** — add and remove expenses; totals by category and month update at once.
- **Goals** — savings goals with progress bars, target dates, add money, add and remove goals.
- **Trends** — six-month bar chart (tap a bar to edit that month), 6-month average and the national spending series for context.
- **Tips** — eight practical tips and an eight-item checklist that stays saved on the device.
- **Bills** — recurring bills sorted by due date, with paid toggles, overdue highlighting and the unpaid total.

The example household is 4 people spending the national average: Rp 1,500,556 per person a month (BPS, March 2024), Rp 6,002,224 for the household. Food is half the budget — 50.1%.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: every file the site loads lives under `app/`. State is saved in `localStorage` (with an in-memory fallback) and the example can be reset from the footer.

## Layout

- `main.ts` — hands the site in: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`.
- `app/` — `index.html`, `main.js` (hash router), `views.js` (one renderer per page), `state.js` (state + persistence), `data.js` (BPS figures + defaults), `charts.js` (hand-drawn SVG), `format.js` (rupiah helpers), `style.css`.
- `screenshots/` — 4 renders of the site itself.

## License

MIT — see [LICENSE](LICENSE).

---

Built for the [make.fun bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457). Referral: `kc98nxwf` — https://make.fun/r/kc98nxwf
