// Rupiah Ledger — state.js
// The household's state, its persistence and every mutation the site offers.
// State lives in memory and is mirrored to localStorage inside a guarded try/catch:
// if storage is unavailable the site keeps working fully in memory.

import { CATEGORIES, defaultState } from './data.js';

const STORAGE_KEY = 'rupiah-ledger-v3';

let memoryState = null;
let storageAvailable = true;

function readStoredState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    storageAvailable = false;
    return null;
  }
}

function writeStoredState(state) {
  if (!storageAvailable) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}

export function loadState() {
  if (memoryState) return memoryState;
  const stored = readStoredState();
  memoryState = stored && stored.planned && stored.expenses ? stored : defaultState();
  return memoryState;
}

export function saveState() {
  writeStoredState(memoryState);
}

export function resetState() {
  memoryState = defaultState();
  writeStoredState(memoryState);
  return memoryState;
}

export function totalIncome(state) {
  return state.income.reduce((sum, line) => sum + line.amount, 0);
}

export function totalPlanned(state) {
  return CATEGORIES.reduce((sum, cat) => sum + (state.planned[cat.id] || 0), 0);
}

export function totalSpent(state) {
  return state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
}

export function spentByCategory(state) {
  const byCategory = Object.fromEntries(CATEGORIES.map((cat) => [cat.id, 0]));
  for (const exp of state.expenses) {
    if (byCategory[exp.category] !== undefined) byCategory[exp.category] += exp.amount;
  }
  return byCategory;
}

export function leftToAssign(state) {
  return totalIncome(state) - totalPlanned(state);
}

export function setIncomeAmount(state, id, amount) {
  const line = state.income.find((item) => item.id === id);
  if (line) line.amount = Math.max(0, Math.round(amount) || 0);
  saveState();
}

export function setPlannedAmount(state, categoryId, amount) {
  if (state.planned[categoryId] === undefined) return;
  state.planned[categoryId] = Math.max(0, Math.round(amount) || 0);
  saveState();
}

export function addCategory(state, name, amount) {
  const clean = String(name || '').trim();
  if (!clean) return null;
  const id = 'custom-' + Date.now().toString(36);
  CATEGORIES.push({ id, name: clean, perCapita: 0, color: '#3352D9', share: 0 });
  state.planned[id] = Math.max(0, Math.round(amount) || 0);
  saveState();
  return id;
}

export function removeCategory(state, categoryId) {
  const index = CATEGORIES.findIndex((cat) => cat.id === categoryId);
  if (index === -1 || !categoryId.startsWith('custom-')) return false;
  CATEGORIES.splice(index, 1);
  delete state.planned[categoryId];
  state.expenses = state.expenses.filter((exp) => exp.category !== categoryId);
  saveState();
  return true;
}

export function addExpense(state, expense) {
  const amount = Math.max(0, Math.round(expense.amount) || 0);
  if (amount <= 0 || !expense.category || !expense.note.trim()) return null;
  const item = {
    id: 'e' + Date.now().toString(36),
    date: expense.date || '2026-11-27',
    category: expense.category,
    note: expense.note.trim(),
    amount,
  };
  state.expenses.push(item);
  saveState();
  return item;
}

export function removeExpense(state, id) {
  const before = state.expenses.length;
  state.expenses = state.expenses.filter((exp) => exp.id !== id);
  if (state.expenses.length !== before) saveState();
  return state.expenses.length !== before;
}

export function addMoneyToGoal(state, goalId, amount) {
  const goal = state.goals.find((item) => item.id === goalId);
  if (!goal) return false;
  const value = Math.max(0, Math.round(amount) || 0);
  if (value <= 0) return false;
  goal.saved = Math.min(goal.target, goal.saved + value);
  saveState();
  return true;
}

export function addGoal(state, goal) {
  const target = Math.max(1, Math.round(goal.target) || 0);
  const saved = Math.max(0, Math.min(target, Math.round(goal.saved) || 0));
  if (!goal.name.trim() || target <= 0) return null;
  const item = {
    id: 'g' + Date.now().toString(36),
    name: goal.name.trim(),
    target,
    saved,
    date: goal.date || '2027-12-31',
    note: goal.note || '',
  };
  state.goals.push(item);
  saveState();
  return item;
}

export function removeGoal(state, goalId) {
  const before = state.goals.length;
  state.goals = state.goals.filter((goal) => goal.id !== goalId);
  if (state.goals.length !== before) saveState();
  return state.goals.length !== before;
}

export function setTrendMonth(state, index, amount) {
  if (!state.trendMonths[index]) return false;
  state.trendMonths[index].amount = Math.max(0, Math.round(amount) || 0);
  saveState();
  return true;
}

export function toggleChecklistItem(state, index) {
  if (state.checklist[index] === undefined) return false;
  state.checklist[index] = !state.checklist[index];
  saveState();
  return true;
}

export function toggleBillPaid(state, billId) {
  const bill = state.bills.find((item) => item.id === billId);
  if (!bill) return false;
  bill.paid = !bill.paid;
  saveState();
  return true;
}

export function addBill(state, bill) {
  const amount = Math.max(0, Math.round(bill.amount) || 0);
  if (amount <= 0 || !bill.name.trim()) return null;
  const item = {
    id: 'b' + Date.now().toString(36),
    name: bill.name.trim(),
    amount,
    dueDay: Math.max(1, Math.min(31, Math.round(bill.dueDay) || 1)),
    paid: false,
  };
  state.bills.push(item);
  saveState();
  return item;
}

export function removeBill(state, billId) {
  const before = state.bills.length;
  state.bills = state.bills.filter((bill) => bill.id !== billId);
  if (state.bills.length !== before) saveState();
  return state.bills.length !== before;
}

export function unpaidBillTotal(state) {
  return state.bills
    .filter((bill) => !bill.paid)
    .reduce((sum, bill) => sum + bill.amount, 0);
}

export function categoryById(id) {
  return CATEGORIES.find((cat) => cat.id === id);
}
