// HomeLedger views: one render function per page. Each returns HTML for
// #app; main.js inserts it and wires up the page's controls afterwards.

import {
  CATEGORIES, HISTORY, categoryById, monthLabel, monthTotals,
  monthTransactions, budgetTotal, overBudgetCategories, money, shortDate,
} from './data.js';
import { drawDonut, drawMonthBars } from './charts.js';

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function statCard(label, value, sub, valueClass) {
  return '<section class="card stat"><div class="label">' + label + '</div>'
    + '<div class="value ' + (valueClass || '') + '">' + value + '</div>'
    + '<div class="sub">' + sub + '</div></section>';
}

function categoryBarRow(cat, spent, budget) {
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const cls = pct > 100 ? 'over' : pct >= 85 ? 'warn' : '';
  const left = budget - spent;
  const note = left >= 0 ? money(left) + ' left' : money(-left) + ' over';
  return '<div class="bar-row"><span class="cat">' + escapeHtml(cat.label) + '</span>'
    + '<span class="pct">' + money(spent) + ' of ' + money(budget) + ' · ' + pct + '%</span>'
    + '<div class="bar ' + cls + '" role="progressbar" aria-valuenow="' + Math.min(pct, 100) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(cat.label) + ' budget used"><span style="width:' + Math.min(pct, 100) + '%"></span></div>'
    + '<span class="small muted">' + note + '</span></div>';
}

function transactionRows(txs, withActions) {
  return txs.map((t) => {
    const cat = t.category === 'income' ? { label: 'Income', id: 'income' } : categoryById(t.category);
    const amountCls = t.amount >= 0 ? 'pos' : '';
    const actionCell = withActions
      ? '<td><button class="danger small" data-delete-tx="' + t.id + '">Delete</button></td>'
      : '';
    return '<tr><td>' + shortDate(t.date) + '</td>'
      + '<td>' + escapeHtml(t.description) + '</td>'
      + '<td><span class="tag ' + cat.id + '">' + escapeHtml(cat.label) + '</span></td>'
      + '<td class="amount money ' + amountCls + '">' + money(t.amount) + '</td>'
      + actionCell + '</tr>';
  }).join('');
}

// ---- Dashboard ----

export function renderDashboard(state, month) {
  const totals = monthTotals(state, month);
  const planned = budgetTotal(state);
  const rate = totals.income > 0 ? Math.round(((totals.income - totals.spent) / totals.income) * 100) : 0;
  const over = overBudgetCategories(state, month);
  const recent = monthTransactions(state, month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const slices = CATEGORIES
    .map((c) => ({ label: c.label, value: totals.byCategory[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0);
  const upcoming = state.bills.slice(0, 4);

  const notice = over.length
    ? '<p class="notice"><strong>Heads up:</strong> ' + over.map((x) => escapeHtml(x.cat.label) + ' is ' + money(x.over) + ' over its ' + money(x.budget) + ' budget').join('; ') + '. See <a href="#/budgets">Budgets</a> to adjust or trim spending.</p>'
    : '';

  return '<div class="page-head"><h1>' + monthLabel(month) + ' budget</h1>'
    + '<p class="muted">The Alvarez Family · ' + money(planned) + ' planned across ' + CATEGORIES.length + ' categories</p></div>'
    + notice
    + '<div class="grid stats">'
    + statCard('Income', money(totals.income), 'Paychecks + freelance')
    + statCard('Spent so far', money(totals.spent), 'of ' + money(planned) + ' planned')
    + statCard('Left to spend', money(totals.left), totals.left >= 0 ? 'On track for the month' : 'Over income — review spending', totals.left >= 0 ? 'pos' : 'neg')
    + statCard('Savings rate', rate + '%', 'Share of income not spent')
    + '</div>'
    + '<div class="grid two" style="margin-top:1rem">'
    + '<section class="card"><h2>Where the money went</h2>'
    + '<canvas id="spendDonut" class="chart" width="600" height="220" role="img" aria-label="Donut chart of spending by category"></canvas>'
    + '<ul class="legend">' + slices.map((s) => '<li><span class="swatch" style="background:' + s.color + '"></span>' + escapeHtml(s.label) + ' · ' + money(s.value) + '</li>').join('') + '</ul>'
    + '</section>'
    + '<section class="card"><h2>Budgets at a glance</h2>'
    + CATEGORIES.map((c) => categoryBarRow(c, totals.byCategory[c.id] || 0, state.budgets[c.id] || 0)).join('')
    + '<p style="margin-top:0.75rem"><a href="#/budgets">Change budgets →</a></p></section>'
    + '</div>'
    + '<div class="grid two" style="margin-top:1rem">'
    + '<section class="card"><h2>Recent transactions</h2>'
    + '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>'
    + transactionRows(recent, false)
    + '</tbody></table><p style="margin-top:0.75rem"><a href="#/transactions">All transactions →</a></p></section>'
    + '<section class="card"><h2>Upcoming bills</h2>'
    + upcoming.map((b) => '<div class="bill"><div><strong>' + escapeHtml(b.name) + '</strong><div class="due' + (b.due <= '2026-12-05' ? ' soon' : '') + '">Due ' + shortDate(b.due) + (b.autopay ? ' · autopay on' : ' · pay manually') + '</div></div><span class="money">' + money(b.amount) + '</span></div>').join('')
    + '<p style="margin-top:0.75rem">Total due in December: <strong class="money">' + money(state.bills.reduce((s, b) => s + b.amount, 0)) + '</strong></p></section>'
    + '</div>';
}

export function mountDashboard(state, month) {
  const totals = monthTotals(state, month);
  const slices = CATEGORIES
    .map((c) => ({ label: c.label, value: totals.byCategory[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0);
  const canvas = document.getElementById('spendDonut');
  if (canvas) drawDonut(canvas, slices);
}

// ---- Transactions ----

export function renderTransactions(state, month, filter) {
  const all = monthTransactions(state, month).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const q = (filter.q || '').toLowerCase();
  const shown = all.filter((t) => {
    const okCat = !filter.category || t.category === filter.category;
    const okQ = !q || t.description.toLowerCase().includes(q);
    return okCat && okQ;
  });
  const totals = monthTotals(state, month);
  const options = ['<option value="">All categories</option>']
    .concat(CATEGORIES.map((c) => '<option value="' + c.id + '"' + (filter.category === c.id ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>'))
    .join('');

  return '<div class="page-head"><h1>Transactions</h1>'
    + '<p class="muted">' + monthLabel(month) + ' · ' + shown.length + ' shown · ' + money(totals.income) + ' in, ' + money(totals.spent) + ' out</p></div>'
    + '<section class="card" style="margin-bottom:1rem"><h2>Add a transaction</h2>'
    + '<form id="addTxForm"><div class="form-row">'
    + '<div class="field"><label for="txDate">Date</label><input id="txDate" name="date" type="date" value="2026-11-27" required></div>'
    + '<div class="field"><label for="txAmount">Amount ($)</label><input id="txAmount" name="amount" type="number" min="0.01" step="0.01" placeholder="42.50" required></div>'
    + '</div><div class="form-row">'
    + '<div class="field"><label for="txDesc">Description</label><input id="txDesc" name="description" type="text" maxlength="80" placeholder="e.g. Trader Joe’s" required></div>'
    + '<div class="field"><label for="txCat">Category</label><select id="txCat" name="category">'
    + CATEGORIES.map((c) => '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>').join('')
    + '<option value="income">Income</option></select></div>'
    + '</div><div class="field"><label for="txKind">Type</label><select id="txKind" name="kind"><option value="expense">Expense (money out)</option><option value="income">Income (money in)</option></select></div>'
    + '<button type="submit">Add transaction</button></form></section>'
    + '<section class="card"><h2>All transactions</h2>'
    + '<div class="toolbar"><div class="field grow"><label for="filterQ">Search</label><input id="filterQ" type="search" placeholder="Search descriptions…" value="' + escapeHtml(filter.q || '') + '"></div>'
    + '<div class="field"><label for="filterCat">Category</label><select id="filterCat">' + options + '</select></div></div>'
    + (shown.length
      ? '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th><span class="hide-phone">Action</span></th></tr></thead><tbody>' + transactionRows(shown, true) + '</tbody></table>'
      : '<p class="empty">No transactions match. Try clearing the search or picking another category.</p>')
    + '</section>';
}

// ---- Budgets ----

export function renderBudgets(state, month) {
  const totals = monthTotals(state, month);
  const planned = budgetTotal(state);
  const rows = CATEGORIES.map((c) => {
    const spent = totals.byCategory[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const cls = pct > 100 ? 'over' : pct >= 85 ? 'warn' : '';
    const left = budget - spent;
    return '<div class="bar-row"><span class="cat">' + escapeHtml(c.label) + '</span>'
      + '<span class="pct">' + money(spent) + ' of ' + money(budget) + ' · ' + pct + '%</span>'
      + '<div class="bar ' + cls + '"><span style="width:' + Math.min(pct, 100) + '%"></span></div>'
      + '<form class="btn-row" data-budget-form="' + c.id + '" style="grid-column:1/-1">'
      + '<label class="small" for="budget-' + c.id + '">Monthly budget</label>'
      + '<input id="budget-' + c.id + '" name="amount" type="number" min="0" step="1" value="' + budget + '" style="max-width:130px" aria-label="' + escapeHtml(c.label) + ' monthly budget">'
      + '<button type="submit" class="secondary small">Update</button>'
      + '<span class="small ' + (left < 0 ? 'neg' : 'muted') + '">' + (left >= 0 ? money(left) + ' left' : money(-left) + ' over budget') + '</span>'
      + '</form></div>';
  }).join('');

  return '<div class="page-head"><h1>Budgets</h1>'
    + '<p class="muted">' + monthLabel(month) + ' · ' + money(planned) + ' planned in total · ' + money(totals.spent) + ' spent so far</p></div>'
    + '<section class="card"><h2>Monthly budget by category</h2>'
    + '<p class="muted">Set what each category may cost this month. Spending updates the bars as you add transactions.</p>'
    + rows + '</section>'
    + '<section class="card" style="margin-top:1rem"><h2>How to set a budget that sticks</h2>'
    + '<p>Start from last month, not from a wish. Take what you actually spent, keep the number you can live with, and move the rest to a goal. A budget that is too tight for groceries gets ignored by Thursday — the Alvarez family keeps groceries at $650 because that is what their shops actually cost, and trims dining out instead.</p>'
    + '<p>Review once a week: if a category is over by the 15th, move money from a category that is under, or move the purchase to next month. The bar turns amber at 85% and red over 100% so the warning comes before the overspend.</p></section>';
}

// ---- Goals ----

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    return '<section class="card"><div class="goal-head"><h2>' + escapeHtml(g.name) + '</h2>'
      + '<span class="goal-amount money">' + money(g.saved) + ' <span class="muted small">of ' + money(g.target) + '</span></span></div>'
      + '<p class="muted">' + escapeHtml(g.note) + '</p>'
      + '<div class="bar" role="progressbar" aria-valuenow="' + Math.min(pct, 100) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(g.name) + ' progress"><span style="width:' + Math.min(pct, 100) + '%"></span></div>'
      + '<p style="margin-top:0.5rem">' + pct + '% saved · ' + money(g.target - g.saved) + ' to go</p>'
      + '<form class="btn-row" data-goal-add="' + g.id + '">'
      + '<label class="small" for="goal-' + g.id + '">Add to this goal</label>'
      + '<input id="goal-' + g.id + '" name="amount" type="number" min="1" step="1" value="25" style="max-width:110px" aria-label="Amount to add to ' + escapeHtml(g.name) + '">'
      + '<button type="submit" class="small">Add money</button></form></section>';
  }).join('');

  return '<div class="page-head"><h1>Savings goals</h1>'
    + '<p class="muted">' + money(totalSaved) + ' saved toward ' + money(totalTarget) + ' in goals</p></div>'
    + '<div class="grid three">' + cards + '</div>'
    + '<section class="card" style="margin-top:1rem"><h2>Start a new goal</h2>'
    + '<form id="addGoalForm"><div class="form-row">'
    + '<div class="field"><label for="goalName">Goal name</label><input id="goalName" name="name" type="text" maxlength="60" placeholder="e.g. New bikes for the kids" required></div>'
    + '<div class="field"><label for="goalTarget">Target amount ($)</label><input id="goalTarget" name="target" type="number" min="1" step="1" placeholder="500" required></div>'
    + '</div><div class="field"><label for="goalNote">Why it matters</label><input id="goalNote" name="note" type="text" maxlength="120" placeholder="One line about what this goal is for"></div>'
    + '<button type="submit">Add goal</button></form></section>';
}

// ---- Reports ----

export function renderReports(state, month) {
  const totals = monthTotals(state, month);
  const points = HISTORY.map((h) => ({ label: h.month.slice(5) + '/' + h.month.slice(2, 4), spent: h.spent, income: h.income }));
  points.push({ label: '11/26', spent: Math.round(totals.spent), income: Math.round(totals.income) });
  const avgDaily = totals.spent / 26;
  const top = CATEGORIES
    .map((c) => ({ cat: c, spent: totals.byCategory[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)[0];
  const biggest = monthTransactions(state, month)
    .filter((t) => t.amount < 0)
    .sort((a, b) => a.amount - b.amount)[0];
  const sixMonthSpent = HISTORY.reduce((s, h) => s + h.spent, 0) + totals.spent;
  const sixMonthAvg = Math.round(sixMonthSpent / 6);
  const rows = CATEGORIES.map((c) => {
    const spent = totals.byCategory[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const diff = budget - spent;
    return '<tr><td><span class="tag ' + c.id + '">' + escapeHtml(c.label) + '</span></td>'
      + '<td class="amount money">' + money(spent) + '</td><td class="amount money">' + money(budget) + '</td>'
      + '<td class="amount money ' + (diff < 0 ? 'neg' : 'pos') + '">' + money(diff) + '</td></tr>';
  }).join('');

  return '<div class="page-head"><h1>Reports</h1>'
    + '<p class="muted">Six months of the household, June to November 2026</p></div>'
    + '<section class="card"><h2>Spending vs income, by month</h2>'
    + '<canvas id="monthBars" class="chart" width="900" height="240" role="img" aria-label="Bar chart of monthly spending with income levels"></canvas>'
    + '<p class="small muted">Green bars are what the household spent; the amber tick marks what came in. November is still open — 26 days so far.</p></section>'
    + '<div class="grid two" style="margin-top:1rem">'
    + '<section class="card"><h2>' + monthLabel(month) + ' by category</h2>'
    + '<table><thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Budget</th><th class="amount">Diff</th></tr></thead><tbody>' + rows + '</tbody></table></section>'
    + '<section class="card"><h2>What the numbers say</h2>'
    + '<div class="insight"><strong>Biggest single expense</strong>' + escapeHtml(biggest.description) + ' — ' + money(-biggest.amount) + ' on ' + shortDate(biggest.date) + '. Rent is the household’s largest fixed cost every month.</div>'
    + '<div class="insight"><strong>Top spending category</strong>' + escapeHtml(top.cat.label) + ' at ' + money(top.spent) + ' this month. Housing is fixed; groceries is the category the family can actually steer.</div>'
    + '<div class="insight"><strong>Average day</strong>The household spends about ' + money(avgDaily) + ' a day in November. At that pace the month lands near ' + money(Math.round(avgDaily * 30)) + '.</div>'
    + '<div class="insight"><strong>Six-month average</strong>Average monthly spending is ' + money(sixMonthAvg) + '. October was the lightest month at ' + money(2890) + '; August the heaviest at ' + money(3310) + ', when the car needed new tires.</div>'
    + '<div class="insight"><strong>Savings rate</strong>' + Math.round(((totals.income - totals.spent) / totals.income) * 100) + '% of November income is unspent so far. The family sweeps what is left into the emergency fund at month end.</div>'
    + '</section></div>';
}

export function mountReports(state, month) {
  const totals = monthTotals(state, month);
  const points = HISTORY.map((h) => ({ label: h.month.slice(5) + '/' + h.month.slice(2, 4), spent: h.spent, income: h.income }));
  points.push({ label: '11/26', spent: Math.round(totals.spent), income: Math.round(totals.income) });
  const canvas = document.getElementById('monthBars');
  if (canvas) drawMonthBars(canvas, points);
}
