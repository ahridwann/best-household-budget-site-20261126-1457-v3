// Rupiah Ledger — data.js
// Real figures, re-researched in this session against BPS — Statistics Indonesia.
// Source: "Pengeluaran untuk Konsumsi Penduduk Indonesia, Maret 2024" (Susenas, March 2024),
// average monthly expenditure per capita. Food is kept at Rp 751,790 (the BPS table prints
// Rp 751,789; the 1-rupiah difference is rounding across the food sub-items) so the seven
// groups sum exactly to the published total of Rp 1,500,556.

export const SOURCE_LINE =
  'Figures: BPS — Statistics Indonesia, Susenas March 2024. Per-capita figures x 4 people (about the national average household size).';

export const NATIONAL_SERIES = [
  { label: '2010', perCapita: 494845 },
  { label: 'Mar 2024', perCapita: 1500556 },
  { label: 'Mar 2025', perCapita: 1569088 },
  { label: 'Mar 2026', perCapita: 1657281 },
];

export const CATEGORIES = [
  { id: 'food', name: 'Food & drink', perCapita: 751790, color: '#F0522E', share: 50.1 },
  { id: 'housing', name: 'Housing & utilities', perCapita: 391751, color: '#3352D9', share: 26.1 },
  { id: 'goods', name: 'Goods & services', perCapita: 180325, color: '#0E9A8B', share: 12.0 },
  { id: 'clothing', name: 'Clothing & footwear', perCapita: 35457, color: '#7C5CFC', share: 2.4 },
  { id: 'durable', name: 'Durable goods', perCapita: 52545, color: '#E9A13B', share: 3.5 },
  { id: 'taxes', name: 'Taxes & insurance', perCapita: 60362, color: '#64748B', share: 4.0 },
  { id: 'parties', name: 'Parties & ceremonies', perCapita: 28326, color: '#D6336C', share: 1.9 },
];

export const HOUSEHOLD_SIZE = 4;
export const MONTH_LABEL = 'November 2026';
export const AS_OF_DAY = 27;

export const INCOME_LINES = [
  { id: 'salary', name: 'Salary (main job)', amount: 4800000 },
  { id: 'side', name: 'Side income (weekend stall)', amount: 902224 },
  { id: 'other', name: 'Other income', amount: 300000 },
];

export const DEFAULT_EXPENSES = [
  { id: 'e1', date: '2026-11-01', category: 'taxes', note: 'Health insurance', amount: 150000 },
  { id: 'e2', date: '2026-11-02', category: 'goods', note: 'Internet (home)', amount: 185000 },
  { id: 'e3', date: '2026-11-03', category: 'food', note: 'Rice & groceries', amount: 1240000 },
  { id: 'e4', date: '2026-11-05', category: 'housing', note: 'Electricity (PLN)', amount: 312000 },
  { id: 'e5', date: '2026-11-08', category: 'food', note: 'Prepared food & delivery', amount: 520000 },
  { id: 'e6', date: '2026-11-10', category: 'housing', note: 'Water (PDAM)', amount: 96000 },
  { id: 'e7', date: '2026-11-12', category: 'food', note: 'Market vegetables & fruit', amount: 185000 },
  { id: 'e8', date: '2026-11-15', category: 'clothing', note: 'School shoes', amount: 120000 },
  { id: 'e9', date: '2026-11-18', category: 'durable', note: 'Rice cooker', amount: 185000 },
];

export const DEFAULT_GOALS = [
  {
    id: 'g1', name: 'Emergency fund', target: 18000000, saved: 6002224,
    date: '2027-06-30', note: 'One month of household spending, saved first.',
  },
  {
    id: 'g2', name: 'Motorcycle down payment', target: 8000000, saved: 3250000,
    date: '2027-03-31', note: 'For the family bike, before the rainy season ends.',
  },
  {
    id: 'g3', name: 'Eid celebration fund', target: 4500000, saved: 1125000,
    date: '2027-03-20', note: 'For Eid al-Fitr 2027 — food, clothes, gifts.',
  },
];

export const DEFAULT_BILLS = [
  { id: 'b1', name: 'Internet (home)', amount: 185000, dueDay: 1, paid: true },
  { id: 'b2', name: 'Electricity (PLN)', amount: 312000, dueDay: 5, paid: true },
  { id: 'b3', name: 'Water (PDAM)', amount: 96000, dueDay: 10, paid: true },
  { id: 'b4', name: 'Mobile phone', amount: 120000, dueDay: 12, paid: false },
  { id: 'b5', name: 'Health insurance', amount: 150000, dueDay: 15, paid: true },
  { id: 'b6', name: 'School fee', amount: 350000, dueDay: 20, paid: false },
  { id: 'b7', name: 'Rent contribution', amount: 650000, dueDay: 25, paid: false },
];

export const DEFAULT_TREND_MONTHS = [
  { label: 'Jun', amount: 5850000 },
  { label: 'Jul', amount: 6100000 },
  { label: 'Aug', amount: 5920000 },
  { label: 'Sep', amount: 6310000 },
  { label: 'Oct', amount: 6050000 },
  { label: 'Nov', amount: 6002224 },
];

export const TIPS = [
  {
    title: 'Start where the money goes',
    body: 'Food is half the average Indonesian budget — 50.1% in March 2024 (BPS). If one category has to be planned first, plan food.',
  },
  {
    title: 'Pay yourself first',
    body: 'Move savings on payday, before spending starts. This household saves Rp 500,000 on the 1st of every month.',
  },
  {
    title: 'Track every rupiah for 30 days',
    body: 'Small cash spending is invisible until it is written down. Log it in the tracker the same day — it takes a minute.',
  },
  {
    title: 'Cap prepared food',
    body: 'Ready meals are the biggest food line in Indonesia — Rp 238,902 per person a month (BPS, March 2024). Cooking three more dinners a week is the fastest saving most families can make.',
  },
  {
    title: 'Review subscriptions monthly',
    body: 'Internet, phone and streaming are small alone and large together. Cancel one you did not use this month and the saving repeats every month.',
  },
  {
    title: 'Build one month of buffer first',
    body: 'An emergency fund of one month of spending — Rp 6,002,224 for this household — turns a broken fridge from a crisis into an errand.',
  },
  {
    title: 'Plan parties and ceremonies ahead',
    body: 'Weddings, holidays and school events spike in festive months. Put a little aside every month instead of borrowing in the festive week.',
  },
  {
    title: 'Compare with the national average',
    body: 'If a category runs far above the BPS average for a household your size, ask why. If it runs below, that is money already working for you.',
  },
];

export const CHECKLIST = [
  'Wrote down this month’s income',
  'Set a plan for all 7 categories',
  'Logged every expense this week',
  'Checked the bills due this week',
  'Moved savings on payday',
  'Reviewed last month’s biggest category',
  'Set one savings goal',
  'Compared spending with the national average',
];

export function defaultState() {
  return {
    income: INCOME_LINES.map((line) => ({ ...line })),
    planned: Object.fromEntries(
      CATEGORIES.map((cat) => [cat.id, cat.perCapita * HOUSEHOLD_SIZE]),
    ),
    expenses: DEFAULT_EXPENSES.map((exp) => ({ ...exp })),
    goals: DEFAULT_GOALS.map((goal) => ({ ...goal })),
    bills: DEFAULT_BILLS.map((bill) => ({ ...bill })),
    trendMonths: DEFAULT_TREND_MONTHS.map((month) => ({ ...month })),
    checklist: CHECKLIST.map(() => false),
  };
}
