// Rupiah Ledger — main.js
// Hash router and event wiring. The shell (index.html) holds the header, the nav and
// an empty #view; this module renders the current route into it and wires every control.
// Amount inputs reformat as you type and recompute totals live without losing focus.

import { ROUTES, renderRoute, routeTitle } from './views.js';
import { parseAmount, formatNumber, formatRupiah, formatPercent } from './format.js';
import { CATEGORIES } from './data.js';
import {
  loadState, resetState, totalIncome, totalPlanned, leftToAssign,
  setIncomeAmount, setPlannedAmount, addCategory, removeCategory,
  addExpense, removeExpense, addMoneyToGoal, addGoal, removeGoal,
  setTrendMonth, toggleChecklistItem, toggleBillPaid, addBill, removeBill,
} from './state.js';

const view = document.getElementById('view');
const nav = document.getElementById('nav');
let editingMonth = -1;
let pendingEditMonth = -1;
let resetArmed = false;
let resetTimer = 0;

function currentRoute() {
  const hash = window.location.hash || '#/';
  return ROUTES.some((route) => route.hash === hash) ? hash : '#/';
}

function render() {
  const route = currentRoute();
  view.innerHTML = renderRoute(route, loadState(), editingMonth);
  document.title = 'Rupiah Ledger — ' + routeTitle(route);
  for (const link of nav.querySelectorAll('a')) {
    link.classList.toggle('active', link.getAttribute('href') === route);
    if (link.getAttribute('href') === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

function refreshPlannerTotals() {
  const state = loadState();
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const left = leftToAssign(state);
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('income-total', formatRupiah(income));
  setText('planned-total', formatRupiah(planned));
  const leftEl = document.getElementById('left-to-assign');
  if (leftEl) {
    leftEl.textContent = formatRupiah(left);
    leftEl.classList.toggle('over', left < 0);
  }
  setText('gauge-label', formatPercent(planned, income) + ' of income planned');
  const fill = document.getElementById('gauge-fill');
  if (fill) {
    fill.style.width = (income > 0 ? Math.max(0, Math.min(100, (planned / income) * 100)) : 0).toFixed(1) + '%';
    fill.classList.toggle('over', left < 0);
  }
  for (const cat of CATEGORIES) {
    const shareEl = document.getElementById('share-' + cat.id);
    if (shareEl) {
      const plan = state.planned[cat.id] || 0;
      shareEl.textContent = (planned > 0 ? (plan / planned) * 100 : 0).toFixed(1).replace('.', ',') + '% of plan';
    }
  }
}

function onMoneyInput(input) {
  const raw = parseAmount(input.value);
  input.value = formatNumber(raw);
  const bind = input.getAttribute('data-bind');
  if (!bind) return;
  const [kind, id] = bind.split(':');
  const state = loadState();
  if (kind === 'income') setIncomeAmount(state, id, raw);
  if (kind === 'planned') setPlannedAmount(state, id, raw);
  refreshPlannerTotals();
}

function formValues(form) {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}

function onSubmit(event) {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const kind = form.getAttribute('data-form');
  const values = formValues(form);
  const state = loadState();
  if (kind === 'add-expense') {
    addExpense(state, {
      date: values.date, category: values.category,
      note: values.note, amount: parseAmount(values.amount),
    });
  } else if (kind === 'add-goal') {
    addGoal(state, {
      name: values.name, target: parseAmount(values.amount),
      saved: parseAmount(values.saved), date: values.date,
    });
  } else if (kind === 'add-money') {
    addMoneyToGoal(state, form.getAttribute('data-id'), parseAmount(values.amount));
  } else if (kind === 'add-category') {
    addCategory(state, values.name, parseAmount(values.amount));
  } else if (kind === 'add-bill') {
    addBill(state, {
      name: values.name, amount: parseAmount(values.amount), dueDay: Number(values.dueDay),
    });
  } else if (kind === 'edit-month') {
    setTrendMonth(state, Number(form.getAttribute('data-id')), parseAmount(values.amount));
    editingMonth = -1;
  }
  render();
}

function onClick(event) {
  const target = event.target.closest('[data-action], .month-bar');
  if (!target) return;
  if (target.classList.contains('month-bar')) {
    const index = Number(target.getAttribute('data-month-index'));
    if (currentRoute() === '#/trends') {
      editingMonth = index;
      render();
    } else {
      // A strip bar on the overview opens that month's editor on the Trends page.
      pendingEditMonth = index;
      window.location.hash = '#/trends';
    }
    return;
  }
  const action = target.getAttribute('data-action');
  const id = target.getAttribute('data-id');
  const state = loadState();
  if (action === 'remove-expense') removeExpense(state, id);
  else if (action === 'remove-goal') removeGoal(state, id);
  else if (action === 'remove-bill') removeBill(state, id);
  else if (action === 'remove-category') removeCategory(state, id);
  else if (action === 'toggle-bill') toggleBillPaid(state, id);
  else if (action === 'cancel-edit-month') editingMonth = -1;
  else return;
  render();
}

function onChange(event) {
  const target = event.target;
  if (target.matches('input[type="checkbox"][data-action="toggle-check"]')) {
    toggleChecklistItem(loadState(), Number(target.getAttribute('data-id')));
    const count = document.getElementById('checklist-count');
    if (count) {
      const done = loadState().checklist.filter(Boolean).length;
      count.textContent = done + ' of ' + loadState().checklist.length;
    }
  }
}

document.addEventListener('input', (event) => {
  if (event.target.classList && event.target.classList.contains('money-input')) {
    onMoneyInput(event.target);
  }
});

document.addEventListener('change', (event) => {
  if (event.target.classList && event.target.classList.contains('money-input')) {
    onMoneyInput(event.target);
  }
  onChange(event);
});

document.addEventListener('submit', onSubmit);
document.addEventListener('click', onClick);

const resetButton = document.getElementById('reset-example');
if (resetButton) {
  resetButton.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetButton.textContent = 'Click again to confirm reset';
      resetTimer = window.setTimeout(() => {
        resetArmed = false;
        resetButton.textContent = 'Reset the example household';
      }, 5000);
      return;
    }
    window.clearTimeout(resetTimer);
    resetArmed = false;
    resetButton.textContent = 'Reset the example household';
    resetState();
    render();
  });
}

window.addEventListener('hashchange', () => {
  if (pendingEditMonth >= 0 && currentRoute() === '#/trends') {
    editingMonth = pendingEditMonth;
    pendingEditMonth = -1;
  } else {
    editingMonth = -1;
  }
  render();
});

render();
