// HomeLedger bootstrap: hash routing, the month picker, and every control
// on every page. The state lives in data.js; the pages live in views.js.

import {
  CURRENT_MONTH, MONTHS, loadState, saveState, resetState,
} from './data.js';
import {
  renderDashboard, mountDashboard,
  renderTransactions,
  renderBudgets,
  renderGoals,
  renderReports, mountReports,
} from './views.js';

const app = document.getElementById('app');
const monthSelect = document.getElementById('monthSelect');
let state = loadState();
let month = CURRENT_MONTH;
const txFilter = { q: '', category: '' };

for (const m of MONTHS) {
  const opt = document.createElement('option');
  opt.value = m.id;
  opt.textContent = m.label;
  monthSelect.appendChild(opt);
}
monthSelect.value = month;
monthSelect.addEventListener('change', () => {
  month = monthSelect.value;
  render();
});

function route() {
  const hash = location.hash || '#/';
  return hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
}

function setActiveNav(page) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === page);
  }
}

function render() {
  const page = route();
  setActiveNav(page);
  if (page === 'transactions') {
    app.innerHTML = renderTransactions(state, month, txFilter);
    wireTransactions();
  } else if (page === 'budgets') {
    app.innerHTML = renderBudgets(state, month);
    wireBudgets();
  } else if (page === 'goals') {
    app.innerHTML = renderGoals(state);
    wireGoals();
  } else if (page === 'reports') {
    app.innerHTML = renderReports(state, month);
    mountReports(state, month);
  } else {
    app.innerHTML = renderDashboard(state, month);
    mountDashboard(state, month);
  }
  window.scrollTo(0, 0);
}

function wireTransactions() {
  const form = document.getElementById('addTxForm');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const amount = Math.abs(Number(data.get('amount')));
    if (!amount || amount <= 0) return;
    const kind = data.get('kind');
    const category = kind === 'income' ? 'income' : data.get('category');
    state.transactions.push({
      id: 't' + (state.nextId++),
      date: String(data.get('date')),
      description: String(data.get('description')).trim(),
      category,
      amount: kind === 'income' ? amount : -amount,
    });
    saveState(state);
    render();
  });

  const search = document.getElementById('filterQ');
  search.addEventListener('input', () => {
    txFilter.q = search.value;
    render();
    const again = document.getElementById('filterQ');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  const cat = document.getElementById('filterCat');
  cat.addEventListener('change', () => {
    txFilter.category = cat.value;
    render();
  });
}

function wireBudgets() {
  for (const form of document.querySelectorAll('[data-budget-form]')) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const id = form.dataset.budgetForm;
      const amount = Number(new FormData(form).get('amount'));
      if (Number.isFinite(amount) && amount >= 0) {
        state.budgets[id] = Math.round(amount);
        saveState(state);
        render();
      }
    });
  }
}

function wireGoals() {
  for (const form of document.querySelectorAll('[data-goal-add]')) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const id = form.dataset.goalAdd;
      const amount = Number(new FormData(form).get('amount'));
      const goal = state.goals.find((g) => g.id === id);
      if (goal && Number.isFinite(amount) && amount > 0) {
        goal.saved = Math.min(goal.target, goal.saved + Math.round(amount));
        saveState(state);
        render();
      }
    });
  }
  const form = document.getElementById('addGoalForm');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const target = Number(data.get('target'));
    const name = String(data.get('name')).trim();
    if (!name || !Number.isFinite(target) || target <= 0) return;
    state.goals.push({
      id: 'g' + (state.nextId++),
      name,
      target: Math.round(target),
      saved: 0,
      note: String(data.get('note')).trim() || 'A new goal for the household.',
    });
    saveState(state);
    render();
  });
}

// Delete buttons live on the transactions page; one listener covers them all.
app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-delete-tx]');
  if (!btn) return;
  const id = btn.dataset.deleteTx;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
  render();
});

// Double-click the brand to reset the sample data, after a confirmation.
// It is a deliberate escape hatch, not a control the household needs daily.
document.querySelector('.brand').addEventListener('dblclick', () => {
  if (window.confirm('Reset HomeLedger to the sample household data? Your edits will be lost.')) {
    state = resetState();
    render();
  }
});

window.addEventListener('hashchange', render);
render();
