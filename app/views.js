// Rupiah Ledger — views.js
// One renderer per page. Every view is a pure function of state returning HTML;
// main.js mounts the result and wires the controls. All amounts are real figures
// from data.js (BPS Susenas March 2024, per-capita x 4 people).

import { CATEGORIES, MONTH_LABEL, AS_OF_DAY, SOURCE_LINE, NATIONAL_SERIES, TIPS, CHECKLIST } from './data.js';
import { formatRupiah, formatNumber, formatPercent, formatShort, parseAmount } from './format.js';
import { donutChart, spentVsPlannedBars, monthBars } from './charts.js';
import {
  totalIncome, totalPlanned, totalSpent, spentByCategory, leftToAssign,
  unpaidBillTotal, categoryById,
} from './state.js';

export function esc(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function moneyInput(value, bind, label) {
  return `<span class="money-wrap"><span class="money-prefix">Rp</span>`
    + `<input class="money-input" type="text" inputmode="numeric" autocomplete="off" value="${formatNumber(value)}" data-bind="${bind}" aria-label="${esc(label)}"></span>`;
}

function summaryCards(state) {
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const spent = totalSpent(state);
  const left = leftToAssign(state);
  return `<section class="cards" aria-label="Month summary">
    <div class="card stat"><span class="stat-label">Monthly income</span><span class="stat-value">${formatRupiah(income)}</span><span class="stat-sub">${state.income.length} income lines</span></div>
    <div class="card stat"><span class="stat-label">Planned spending</span><span class="stat-value">${formatRupiah(planned)}</span><span class="stat-sub">${formatPercent(planned, income)} of income</span></div>
    <div class="card stat"><span class="stat-label">Spent so far</span><span class="stat-value spent">${formatRupiah(spent)}</span><span class="stat-sub">${formatPercent(spent, planned)} of plan · ${state.expenses.length} expenses</span></div>
    <div class="card stat"><span class="stat-label">Left to assign</span><span class="stat-value ${left < 0 ? 'over' : ''}" id="left-to-assign">${formatRupiah(left)}</span><span class="stat-sub">${left === 0 ? 'Every rupiah has a job' : left < 0 ? 'Over budget — trim a category' : 'Unassigned income'}</span></div>
  </section>`;
}

export function overviewView(state) {
  const spent = spentByCategory(state);
  const plannedTotal = totalPlanned(state);
  const segments = CATEGORIES.map((cat) => ({
    name: cat.name, value: spent[cat.id] || 0, color: cat.color,
  }));
  const legend = CATEGORIES.map((cat) => {
    const value = spent[cat.id] || 0;
    const plan = state.planned[cat.id] || 0;
    return `<li><span class="dot" style="background:${cat.color}"></span><span class="legend-name">${cat.name}</span>`
      + `<span class="legend-amount">${formatShort(value)}</span><span class="legend-pct">${formatPercent(value, plan)}</span></li>`;
  }).join('');
  const bars = spentVsPlannedBars(CATEGORIES.map((cat) => ({
    name: cat.name, color: cat.color,
    planned: state.planned[cat.id] || 0, spent: spent[cat.id] || 0,
  })));
  const topGoals = state.goals.slice(0, 3).map((goal) => {
    const pct = Math.round((goal.saved / goal.target) * 100);
    return `<li><div class="mini-goal-head"><span class="mini-goal-name">${esc(goal.name)}</span><span class="mini-goal-amount">${formatRupiah(goal.saved)} of ${formatRupiah(goal.target)}</span><span class="mini-goal-pct">${pct}%</span></div>`
      + `<div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div></li>`;
  }).join('');
  const recent = [...state.expenses]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 3)
    .map((exp) => {
      const cat = categoryById(exp.category);
      return `<li><span class="recent-date">${exp.date.slice(5)}</span><span class="recent-note">${esc(exp.note)}</span>`
        + `<span class="chip" style="--chip:${cat ? cat.color : '#64748B'}">${cat ? cat.name : exp.category}</span>`
        + `<span class="recent-amount">${formatRupiah(exp.amount)}</span></li>`;
  }).join('');
  const strip = monthBars(state.trendMonths);
  return `<div class="page-head"><h1>November at a glance</h1><p>Example household — 4 people · ${esc(SOURCE_LINE)}</p></div>
  ${summaryCards(state)}
  <section class="overview-grid">
    <div class="card panel"><h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(segments, 170)}
        <ul class="legend">${legend}</ul></div>
      <p class="panel-note">Food is half the national budget — 50.1% (BPS, March 2024).</p>
    </div>
    <div class="card panel"><h2>Spent vs planned</h2>${bars}</div>
  </section>
  <section class="card panel strip"><h2>Spending, last 6 months</h2>${strip}</section>
  <section class="overview-bottom">
    <div class="card panel"><h2>Savings goals <a class="link h2-link" href="#/goals">See all →</a></h2><ul class="mini-goals">${topGoals}</ul></div>
    <div class="card panel"><h2>Recent expenses <a class="link h2-link" href="#/tracker">Open tracker →</a></h2><ul class="recent">${recent}</ul></div>
  </section>`;
}

export function plannerView(state) {
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const left = leftToAssign(state);
  const leftPct = income > 0 ? Math.max(0, Math.min(100, (planned / income) * 100)) : 0;
  const incomeRows = state.income.map((line) => `<li class="edit-row">
      <label for="income-${line.id}">${esc(line.name)}</label>
      ${moneyInput(line.amount, 'income:' + line.id, 'Income from ' + line.name)}
    </li>`).join('');
  const categoryRows = CATEGORIES.map((cat) => {
    const plan = state.planned[cat.id] || 0;
    const share = planned > 0 ? (plan / planned) * 100 : 0;
    return `<li class="edit-row category-row">
      <span class="cat-cell"><span class="dot" style="background:${cat.color}"></span><span class="cat-name">${cat.name}</span>
        <span class="cat-share" id="share-${cat.id}">${share.toFixed(1).replace('.', ',')}% of plan</span></span>
      ${moneyInput(plan, 'planned:' + cat.id, 'Planned amount for ' + cat.name)}
      <span class="cat-bar"><span style="width:${share.toFixed(1)}%;background:${cat.color}"></span></span>
      ${cat.id.startsWith('custom-') ? `<button type="button" class="btn btn-ghost" data-action="remove-category" data-id="${cat.id}">Remove</button>` : ''}
    </li>`;
  }).join('');
  return `<div class="page-head"><h1>Monthly budget planner</h1><p>Plan every rupiah before the month begins. Amounts are formatted as you type, and totals update live.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">Monthly income</span><span class="stat-value" id="income-total">${formatRupiah(income)}</span><span class="stat-sub">Edit the lines below</span></div>
    <div class="card stat"><span class="stat-label">Planned spending</span><span class="stat-value" id="planned-total">${formatRupiah(planned)}</span><span class="stat-sub">${CATEGORIES.length} categories</span></div>
    <div class="card stat"><span class="stat-label">Left to assign</span><span class="stat-value ${left < 0 ? 'over' : ''}" id="left-to-assign">${formatRupiah(left)}</span><span class="stat-sub">${left === 0 ? 'Zero-based — every rupiah has a job' : left < 0 ? 'Over budget — trim a category' : 'Assign the rest to a goal'}</span></div>
  </section>
  <div class="gauge card"><div class="gauge-head"><span>Planned vs income</span><span id="gauge-label">${formatPercent(planned, income)} of income planned</span></div>
    <div class="gauge-track"><div class="gauge-fill${left < 0 ? ' over' : ''}" id="gauge-fill" style="width:${leftPct.toFixed(1)}%"></div></div></div>
  <section class="planner-grid">
    <div class="stack">
      <div class="card panel"><h2>Income</h2><ul class="edit-list">${incomeRows}</ul>
        <p class="panel-note">Income is set equal to the household’s planned spending, so the example balances — the national average for a 4-person household (BPS, March 2024).</p></div>
      <div class="card panel"><h2>Add a category</h2>
        <form class="add-row" data-form="add-category"><input type="text" name="name" placeholder="New category name" aria-label="New category name" required>
          <span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="0" aria-label="Amount for new category"></span>
          <button type="submit" class="btn btn-primary">Add category</button></form></div>
    </div>
    <div class="card panel"><h2>Plan by category</h2><ul class="edit-list">${categoryRows}</ul></div>
  </section>`;
}

export function trackerView(state) {
  const spent = totalSpent(state);
  const byCategory = spentByCategory(state);
  const top = CATEGORIES.reduce((best, cat) => ((byCategory[cat.id] || 0) > (byCategory[best.id] || 0) ? cat : best), CATEGORIES[0]);
  const categoryTotals = CATEGORIES.map((cat) => {
    const value = byCategory[cat.id] || 0;
    const plan = state.planned[cat.id] || 0;
    return `<li><span class="dot" style="background:${cat.color}"></span><span class="legend-name">${cat.name}</span>`
      + `<span class="legend-amount">${formatShort(value)} / ${formatShort(plan)}</span><span class="legend-pct">${formatPercent(value, plan)}</span></li>`;
  }).join('');
  const options = CATEGORIES.map((cat) => `<option value="${cat.id}">${cat.name}</option>`).join('');
  const rows = [...state.expenses]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map((exp) => {
      const cat = categoryById(exp.category);
      return `<li class="expense-row"><span class="recent-date">${exp.date}</span><span class="recent-note">${esc(exp.note)}</span>`
        + `<span class="chip" style="--chip:${cat ? cat.color : '#64748B'}">${cat ? cat.name : exp.category}</span>`
        + `<span class="recent-amount">${formatRupiah(exp.amount)}</span>`
        + `<button type="button" class="btn btn-ghost" data-action="remove-expense" data-id="${exp.id}">Remove</button></li>`;
    }).join('');
  return `<div class="page-head"><h1>Expense tracker</h1><p>Log spending the day it happens. Totals by category and month update as you add or remove.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">Spent in ${MONTH_LABEL}</span><span class="stat-value" id="tracker-spent">${formatRupiah(spent)}</span><span class="stat-sub">${formatPercent(spent, totalPlanned(state))} of plan</span></div>
    <div class="card stat"><span class="stat-label">Expenses logged</span><span class="stat-value">${state.expenses.length}</span><span class="stat-sub">Newest first</span></div>
    <div class="card stat"><span class="stat-label">Biggest category</span><span class="stat-value">${top.name}</span><span class="stat-sub">${formatRupiah(byCategory[top.id] || 0)} spent</span></div>
  </section>
  <section class="tracker-grid">
    <div class="card panel"><h2>Add an expense</h2>
      <form class="expense-form" data-form="add-expense">
        <label>Date<input type="date" name="date" value="2026-11-27" required></label>
        <label>Category<select name="category">${options}</select></label>
        <label>What was it?<input type="text" name="note" placeholder="e.g. Rice &amp; groceries" required></label>
        <label>Amount<span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="0" aria-label="Expense amount"></span></label>
        <button type="submit" class="btn btn-primary">Add expense</button>
      </form>
      <h2>By category</h2><ul class="legend legend-rows">${categoryTotals}</ul></div>
    <div class="card panel"><h2>All expenses</h2><ul class="recent recent-rows">${rows}</ul></div>
  </section>`;
}

export function goalsView(state) {
  const savedTotal = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  const targetTotal = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const cards = state.goals.map((goal) => {
    const pct = Math.round((goal.saved / goal.target) * 100);
    return `<article class="card goal-card"><h3>${esc(goal.name)}</h3>
      <p class="goal-note">${esc(goal.note)}</p>
      <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
      <p class="goal-amounts"><strong>${formatRupiah(goal.saved)}</strong> of ${formatRupiah(goal.target)} · ${pct}%</p>
      <p class="goal-date">Target date: ${goal.date}</p>
      <form class="add-row" data-form="add-money" data-id="${goal.id}">
        <span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="0" aria-label="Amount to add to ${esc(goal.name)}"></span>
        <button type="submit" class="btn btn-primary">Add money</button>
        <button type="button" class="btn btn-ghost" data-action="remove-goal" data-id="${goal.id}">Remove goal</button>
      </form></article>`;
  }).join('');
  return `<div class="page-head"><h1>Savings goals</h1><p>Give every rupiah a destination. Add money as you save, and watch the bars move.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">Saved across goals</span><span class="stat-value">${formatRupiah(savedTotal)}</span><span class="stat-sub">${formatPercent(savedTotal, targetTotal)} of all targets</span></div>
    <div class="card stat"><span class="stat-label">Goals</span><span class="stat-value">${state.goals.length}</span><span class="stat-sub">Add your own below</span></div>
    <div class="card stat"><span class="stat-label">Still to save</span><span class="stat-value">${formatRupiah(targetTotal - savedTotal)}</span><span class="stat-sub">Across all goals</span></div>
  </section>
  <section class="goals-grid">${cards}</section>
  <section class="card panel"><h2>Add a goal</h2>
    <form class="goal-form" data-form="add-goal">
      <label>Goal name<input type="text" name="name" placeholder="e.g. New refrigerator" required></label>
      <label>Target amount<span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="0" aria-label="Goal target amount"></span></label>
      <label>Already saved<span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="saved" value="0" aria-label="Already saved"></span></label>
      <label>Target date<input type="date" name="date" value="2027-12-31"></label>
      <button type="submit" class="btn btn-primary">Add goal</button>
    </form></section>`;
}

export function trendsView(state, editingMonth = -1) {
  const amounts = state.trendMonths.map((month) => month.amount);
  const average = Math.round(amounts.reduce((sum, value) => sum + value, 0) / amounts.length);
  const national = 1657281 * 4;
  const editor = editingMonth >= 0 ? `<form class="add-row editor" data-form="edit-month" data-id="${editingMonth}">
      <label>Edit ${state.trendMonths[editingMonth].label} 2026 spending
      <span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="${formatNumber(state.trendMonths[editingMonth].amount)}" aria-label="Spending for ${state.trendMonths[editingMonth].label} 2026"></span></label>
      <button type="submit" class="btn btn-primary">Save month</button>
      <button type="button" class="btn btn-ghost" data-action="cancel-edit-month">Cancel</button></form>` : '';
  const series = NATIONAL_SERIES.map((point) => `<li><span>${point.label}</span><strong>${formatRupiah(point.perCapita)}</strong><span>per person / month</span></li>`).join('');
  return `<div class="page-head"><h1>Monthly trend</h1><p>Six months of household spending. Tap any bar to correct that month — the average moves with it.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">6-month average</span><span class="stat-value" id="trend-average">${formatRupiah(average)}</span><span class="stat-sub">Jun – Nov 2026</span></div>
    <div class="card stat"><span class="stat-label">This month (plan)</span><span class="stat-value">${formatRupiah(state.trendMonths[5].amount)}</span><span class="stat-sub">${formatPercent(state.trendMonths[5].amount, average)} of the average</span></div>
    <div class="card stat"><span class="stat-label">National average</span><span class="stat-value">${formatRupiah(national)}</span><span class="stat-sub">BPS, Mar 2026 × 4 people</span></div>
  </section>
  <section class="card panel"><h2>Spending by month</h2>${monthBars(state.trendMonths)}${editor}
    <p class="panel-note">June–October sit just under the national average for a 4-person household (Rp 6.629.124); November follows this household’s plan.</p></section>
  <section class="card panel"><h2>National context</h2>
    <p>Average monthly spending per person in Indonesia has risen steadily — from Rp 494,845 in 2010 to Rp 1,657,281 in March 2026.</p>
    <ul class="series">${series}</ul>
    <p class="panel-note">Source: BPS — Statistics Indonesia, Susenas. Food stayed near half of spending the whole way (50.1% in March 2024).</p></section>`;
}

export function tipsView(state) {
  const done = state.checklist.filter(Boolean).length;
  const tipCards = TIPS.map((tip, index) => `<article class="card tip-card"><span class="tip-number">${index + 1}</span><h3>${tip.title}</h3><p>${tip.body}</p></article>`).join('');
  const items = CHECKLIST.map((item, index) => `<li><label class="check-item"><input type="checkbox" data-action="toggle-check" data-id="${index}" ${state.checklist[index] ? 'checked' : ''}><span>${item}</span></label></li>`).join('');
  return `<div class="page-head"><h1>Tips &amp; checklist</h1><p>Eight things that actually move a household budget, and a checklist to work through this month.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">Checklist done</span><span class="stat-value" id="checklist-count">${done} of ${CHECKLIST.length}</span><span class="stat-sub">Saved on this device</span></div>
    <div class="card stat"><span class="stat-label">Biggest lever</span><span class="stat-value">Food</span><span class="stat-sub">50.1% of the average budget</span></div>
    <div class="card stat"><span class="stat-label">First buffer</span><span class="stat-value">Rp 6.002.224</span><span class="stat-sub">One month of spending</span></div>
  </section>
  <section class="tips-grid">${tipCards}</section>
  <section class="card panel"><h2>This month’s checklist</h2><ul class="checklist">${items}</ul></section>`;
}

export function billsView(state) {
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const overdue = unpaid.filter((bill) => bill.dueDay < AS_OF_DAY);
  const rows = [...state.bills]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((bill) => {
      let status = 'Upcoming';
      let statusClass = 'upcoming';
      if (bill.paid) { status = 'Paid'; statusClass = 'paid'; }
      else if (bill.dueDay < AS_OF_DAY) { status = 'Overdue'; statusClass = 'overdue'; }
      else if (bill.dueDay - AS_OF_DAY <= 3) { status = 'Due soon'; statusClass = 'due-soon'; }
      return `<li class="bill-row ${statusClass}">
        <span class="bill-due"><strong>${bill.dueDay}</strong><span>Nov</span></span>
        <span class="bill-name">${esc(bill.name)}</span>
        <span class="bill-amount">${formatRupiah(bill.amount)}</span>
        <span class="bill-status ${statusClass}">${status}</span>
        <button type="button" class="btn ${bill.paid ? 'btn-ghost' : 'btn-primary'}" data-action="toggle-bill" data-id="${bill.id}">${bill.paid ? 'Mark unpaid' : 'Mark paid'}</button>
        <button type="button" class="btn btn-ghost" data-action="remove-bill" data-id="${bill.id}">Remove</button>
      </li>`;
    }).join('');
  return `<div class="page-head"><h1>Recurring bills — ${MONTH_LABEL}</h1><p>Every bill that repeats, sorted by due date. Mark one paid and the unpaid total drops at once. As of 27 November 2026.</p></div>
  <section class="cards cards-3">
    <div class="card stat"><span class="stat-label">Unpaid bills total</span><span class="stat-value over" id="bills-unpaid">${formatRupiah(unpaidBillTotal(state))}</span><span class="stat-sub">${unpaid.length} of ${state.bills.length} bills unpaid</span></div>
    <div class="card stat"><span class="stat-label">Overdue</span><span class="stat-value over">${overdue.length} bills</span><span class="stat-sub">Past their due day</span></div>
    <div class="card stat"><span class="stat-label">Paid this month</span><span class="stat-value">${state.bills.length - unpaid.length} bills</span><span class="stat-sub">${formatRupiah(state.bills.filter((bill) => bill.paid).reduce((sum, bill) => sum + bill.amount, 0))} already paid</span></div>
  </section>
  <section class="card panel"><h2>All bills, by due date</h2><ul class="bills">${rows}</ul>
    <form class="add-row" data-form="add-bill">
      <input type="text" name="name" placeholder="Bill name" aria-label="Bill name" required>
      <span class="money-wrap"><span class="money-prefix">Rp</span><input class="money-input" type="text" inputmode="numeric" name="amount" value="0" aria-label="Bill amount"></span>
      <label class="due-label">Due day <input type="number" name="dueDay" min="1" max="31" value="1" aria-label="Due day of month"></label>
      <button type="submit" class="btn btn-primary">Add bill</button></form>
    <p class="panel-note">Overdue bills are highlighted in red. Log each payment in the tracker as well, so the two pages tell the same story.</p></section>`;
}

export const ROUTES = [
  { hash: '#/', title: 'Overview', render: overviewView },
  { hash: '#/planner', title: 'Planner', render: plannerView },
  { hash: '#/tracker', title: 'Tracker', render: trackerView },
  { hash: '#/goals', title: 'Goals', render: goalsView },
  { hash: '#/trends', title: 'Trends', render: trendsView },
  { hash: '#/tips', title: 'Tips', render: tipsView },
  { hash: '#/bills', title: 'Bills', render: billsView },
];

export function renderRoute(route, state, editingMonth = -1) {
  const found = ROUTES.find((item) => item.hash === route) || ROUTES[0];
  return found.render(state, editingMonth);
}

export function routeTitle(route) {
  const found = ROUTES.find((item) => item.hash === route);
  return found ? found.title : 'Overview';
}
