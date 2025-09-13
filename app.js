// Personal Finance Dashboard - Frontend-only (LocalStorage powered)
(function () {
  'use strict';

  // ---------- Utilities ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatCurrency = (value, currency) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value || 0);

  const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  const storage = {
    get(key, fallback) {
      try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
    del(key) { localStorage.removeItem(key); }
  };

  // ---------- Demo Data (First run) ----------
  const DEFAULT_DATA = {
    settings: { currency: 'USD', theme: 'light' },
    categories: [
      { id: 'cat_groceries', name: 'Groceries', type: 'expense' },
      { id: 'cat_rent', name: 'Rent', type: 'expense' },
      { id: 'cat_util', name: 'Utilities', type: 'expense' },
      { id: 'cat_eating', name: 'Dining', type: 'expense' },
      { id: 'cat_travel', name: 'Travel', type: 'expense' },
      { id: 'cat_shopping', name: 'Shopping', type: 'expense' },
      { id: 'cat_salary', name: 'Salary', type: 'income' },
      { id: 'cat_bonus', name: 'Bonus', type: 'income' },
      { id: 'cat_invest', name: 'Investments', type: 'income' }
    ],
    accounts: [
      { id: 'acc_checking', name: 'Chase Checking', institution: 'Chase', type: 'bank', balance: 3560.12, url: 'https://www.chase.com' },
      { id: 'acc_card', name: 'Amex Platinum', institution: 'American Express', type: 'card', balance: -420.57, url: 'https://www.americanexpress.com' },
      { id: 'acc_broker', name: 'Vanguard Brokerage', institution: 'Vanguard', type: 'brokerage', balance: 12450.35, url: 'https://www.vanguard.com' }
    ],
    budgets: [
      { id: 'bud_grocery', name: 'Groceries', categoryId: 'cat_groceries', limit: 500 },
      { id: 'bud_dining', name: 'Dining Out', categoryId: 'cat_eating', limit: 200 },
      { id: 'bud_shopping', name: 'Shopping', categoryId: 'cat_shopping', limit: 300 },
      { id: 'bud_util', name: 'Utilities', categoryId: 'cat_util', limit: 220 }
    ],
    goals: [
      { id: 'goal_emergency', name: 'Emergency Fund', target: 5000, current: 1800 },
      { id: 'goal_trip', name: 'Japan Trip', target: 3500, current: 1200 },
      { id: 'goal_pc', name: 'New Laptop', target: 1800, current: 450 }
    ],
    transactions: [
      { id: uid(), date: isoDaysAgo(2), type: 'expense', description: 'Groceries - Walmart', accountId: 'acc_checking', categoryId: 'cat_groceries', amount: 86.23, tag: 'household' },
      { id: uid(), date: isoDaysAgo(4), type: 'expense', description: 'Rent', accountId: 'acc_checking', categoryId: 'cat_rent', amount: 1400.00, tag: 'home' },
      { id: uid(), date: isoDaysAgo(7), type: 'income', description: 'Salary - ACME Corp', accountId: 'acc_checking', categoryId: 'cat_salary', amount: 3800.00, tag: 'payroll' },
      { id: uid(), date: isoDaysAgo(8), type: 'expense', description: 'Dinner - McDonald\'s', accountId: 'acc_card', categoryId: 'cat_eating', amount: 18.54, tag: 'food' },
      { id: uid(), date: isoDaysAgo(10), type: 'expense', description: 'Electric Bill', accountId: 'acc_checking', categoryId: 'cat_util', amount: 92.10, tag: 'utilities' },
      { id: uid(), date: isoDaysAgo(12), type: 'income', description: 'ETF Dividends', accountId: 'acc_broker', categoryId: 'cat_invest', amount: 45.75, tag: 'dividend' }
    ]
  };

  function isoDaysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function initData() {
    if (!storage.get('pf_data')) {
      storage.set('pf_data', DEFAULT_DATA);
    }
    return storage.get('pf_data');
  }

  let data = initData();

  // ---------- Routing ----------
  function setRoute(route) {
    $$('.route').forEach(r => r.classList.remove('visible'));
    $(`#route-${route}`).classList.add('visible');
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.route === route));
    if (route === 'overview') renderOverview();
    if (route === 'transactions') renderTransactions();
    if (route === 'accounts') renderAccounts();
  }

  // ---------- Derived helpers ----------
  const findCategory = (id) => data.categories.find(c => c.id === id);
  const findAccount = (id) => data.accounts.find(a => a.id === id);

  function totalsInRange(rangeKey) {
    const now = new Date();
    const from = new Date(now);
    if (rangeKey === 'this-month') { from.setDate(1); }
    if (rangeKey === 'last-30') { from.setDate(from.getDate() - 30); }
    if (rangeKey === 'last-90') { from.setDate(from.getDate() - 90); }
    if (rangeKey === 'ytd') { from.setMonth(0, 1); }

    const tx = data.transactions.filter(t => new Date(t.date) >= from);
    const income = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expenses };
  }

  // ---------- Overview ----------
  let spendingChart;
  function renderOverview() {
    const currency = data.settings.currency;
    const balances = data.accounts.reduce((s, a) => s + a.balance, 0);
    const { income, expenses } = totalsInRange('this-month');

    $('#stat-total-balance').textContent = formatCurrency(balances, currency);
    $('#stat-income').textContent = formatCurrency(income, currency);
    $('#stat-expenses').textContent = formatCurrency(expenses, currency);
    $('#stat-net-worth').textContent = 'Net worth across all accounts';

    // Spending by category (current range)
    const rangeFrom = (() => {
      const now = new Date();
      const from = new Date(now);
      from.setDate(1);
      return from;
    })();

    const expensesTx = data.transactions.filter(t => t.type === 'expense' && new Date(t.date) >= rangeFrom);
    const byCategoryMap = new Map();
    for (const t of expensesTx) {
      const name = findCategory(t.categoryId)?.name || 'Other';
      byCategoryMap.set(name, (byCategoryMap.get(name) || 0) + t.amount);
    }
    const labels = [...byCategoryMap.keys()];
    const amounts = [...byCategoryMap.values()];

    const donutColors = labels.map((_, i) => `hsl(${(i * 47) % 360} 70% 55%)`);
    const ctxDonut = $('#chart-spending');
    if (spendingChart) spendingChart.destroy();
    spendingChart = new Chart(ctxDonut, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: amounts, backgroundColor: donutColors, borderWidth: 0 }] },
      options: { 
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
          legend: { 
            position: 'bottom', 
            labels: { 
              color: getTextColor(),
              padding: 15,
              usePointStyle: true,
              font: { size: 12 }
            } 
          } 
        },
        elements: {
          arc: {
            borderWidth: 2,
            borderColor: getComputedStyle(document.documentElement).getPropertyValue('--panel').trim()
          }
        }
      }
    });

  }

  function sumForMonth(dateObj, type) {
    const y = dateObj.getFullYear();
    const m = dateObj.getMonth();
    return data.transactions
      .filter(t => new Date(t.date).getFullYear() === y && new Date(t.date).getMonth() === m && t.type === type)
      .reduce((s, t) => s + t.amount, 0);
  }

  function getTextColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#111827';
  }

  // ---------- Transactions ----------
  let txSort = { key: 'date', dir: 'desc' };
  function renderTransactions() {
    const tbody = $('#transactionsTable tbody');
    tbody.innerHTML = '';

    // Populate filter category options
    const filterCategory = $('#filterCategory');
    const prevCat = filterCategory.value || 'all';
    filterCategory.innerHTML = '<option value="all">All Categories</option>' +
      data.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    filterCategory.value = prevCat;

    const typeFilter = $('#filterType').value;
    const categoryFilter = filterCategory.value;
    const search = $('#globalSearch').value?.toLowerCase() || '';

    let filtered = data.transactions
      .filter(t => (typeFilter === 'all' || t.type === typeFilter))
      .filter(t => (categoryFilter === 'all' || t.categoryId === categoryFilter))
      .filter(t => `${t.description} ${findAccount(t.accountId)?.name}`.toLowerCase().includes(search))
    ;

    // Sort
    filtered = filtered.sort((a, b) => {
      if (txSort.key === 'date') {
        const diff = new Date(a.date) - new Date(b.date);
        return txSort.dir === 'asc' ? diff : -diff;
      }
      if (txSort.key === 'amount') {
        const av = a.amount * (a.type === 'expense' ? -1 : 1);
        const bv = b.amount * (b.type === 'expense' ? -1 : 1);
        const diff = av - bv;
        return txSort.dir === 'asc' ? diff : -diff;
      }
      return 0;
    });

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="6" style="text-align:center;color:var(--muted);padding:14px;">No transactions found</td>`;
      tbody.appendChild(tr);
      return;
    }

    for (const t of filtered) {
      const tr = document.createElement('tr');
      const signed = t.type === 'expense' ? -t.amount : t.amount;
      tr.innerHTML = `
        <td>${t.date}</td>
        <td>${escapeHtml(t.description)}</td>
        <td>${escapeHtml(findAccount(t.accountId)?.name || '')}</td>
        <td><span class="pill">${escapeHtml(findCategory(t.categoryId)?.name || '')}</span></td>
        <td class="right amount ${t.type}" data-value="${signed}">${formatCurrency(signed, data.settings.currency)}</td>
        <td class="right">
          <button class="icon-btn" data-edit="${t.id}"><i class="ti ti-pencil"></i></button>
          <button class="icon-btn" data-del="${t.id}"><i class="ti ti-trash"></i></button>
        </td>`;
      tbody.appendChild(tr);
    }

  }

  function onTxTableClick(e) {
    const editId = e.target.closest('button')?.dataset?.edit;
    const delId = e.target.closest('button')?.dataset?.del;
    if (editId) openTxModal(editId);
    if (delId) deleteTransaction(delId);
  }

  function openTxModal(id) {
    const isEdit = Boolean(id);
    $('#txModal').setAttribute('aria-hidden', 'false');
    $('#txForm').reset();
    $('#txId').value = id || '';
    $('#txModalTitle').innerHTML = isEdit ? '<i class="ti ti-pencil"></i> Edit Transaction' : '<i class="ti ti-plus"></i> Add Transaction';

    // Populate accounts and categories
    $('#txAccount').innerHTML = data.accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    $('#txCategory').innerHTML = data.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    if (isEdit) {
      const t = data.transactions.find(x => x.id === id);
      if (!t) return;
      $('#txDate').value = t.date;
      $('#txType').value = t.type;
      $('#txDesc').value = t.description;
      $('#txAccount').value = t.accountId;
      $('#txCategory').value = t.categoryId;
      $('#txAmount').value = t.amount;
      $('#txTag').value = t.tag || '';
    } else {
      $('#txDate').valueAsDate = new Date();
    }
  }

  function closeModal() { $('#txModal').setAttribute('aria-hidden', 'true'); }

  $('#txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#txId').value || uid();
    const isEdit = Boolean($('#txId').value);
    const tx = {
      id,
      date: $('#txDate').value,
      type: $('#txType').value,
      description: $('#txDesc').value.trim(),
      accountId: $('#txAccount').value,
      categoryId: $('#txCategory').value,
      amount: parseFloat($('#txAmount').value),
      tag: $('#txTag').value.trim()
    };
    if (isNaN(tx.amount) || !tx.date) return;
    if (isEdit) {
      data.transactions = data.transactions.map(t => t.id === id ? tx : t);
    } else {
      data.transactions.push(tx);
    }
    persist();
    closeModal();
    renderAll();
  });

  function deleteTransaction(id) {
    data.transactions = data.transactions.filter(t => t.id !== id);
    persist();
    renderAll();
  }


  // ---------- Accounts ----------
  function renderAccounts() {
    const grid = $('#accountsGrid');
    grid.innerHTML = '';
    for (const a of data.accounts) {
      const el = document.createElement('a');
      el.href = a.url; el.target = '_blank'; el.rel = 'noopener';
      el.className = 'account';
      el.innerHTML = `
        <div class="row"><div class="card-title"><i class="ti ti-building-bank"></i> ${escapeHtml(a.name)}</div><span class="pill">${escapeHtml(a.institution)}</span></div>
        <div class="balance">${formatCurrency(a.balance, data.settings.currency)}</div>
        <div class="stat-sub">${escapeHtml(a.type)}</div>
      `;
      grid.appendChild(el);
    }
  }

  // removed settings/budgets/goals for simplicity

  // ---------- Global controls ----------
  $('#toggleSidebar').addEventListener('click', () => {
    $('#sidebar').classList.toggle('open');
  });

  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    data.settings.theme = next;
    applyTheme(); persist();
  });

  $('#globalSearch').addEventListener('input', () => { renderTransactions(); });
  $('#filterType').addEventListener('change', () => { renderTransactions(); });
  $('#filterCategory').addEventListener('change', () => { renderTransactions(); });
  $('#btnAddTransaction').addEventListener('click', () => openTxModal());
  $('#transactionsTable tbody').addEventListener('click', onTxTableClick);

  // Sort handlers
  $$('#transactionsTable thead th[data-sort]').forEach(th => th.addEventListener('click', () => {
    const key = th.getAttribute('data-sort');
    if (txSort.key === key) {
      txSort.dir = txSort.dir === 'asc' ? 'desc' : 'asc';
    } else {
      txSort.key = key; txSort.dir = 'desc';
    }
    renderTransactions();
  }));

  $$('.nav-item').forEach(btn => btn.addEventListener('click', () => setRoute(btn.dataset.route)));

  // ---------- Persist ----------
  function persist() { storage.set('pf_data', data); }

  // ---------- Theme ----------
  function applyTheme() {
    const theme = data.settings.theme;
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    updateThemeIcon();
  }
  applyTheme();

  function updateThemeIcon() {
    const btn = $('#themeToggle i');
    if (!btn) return;
    const theme = document.documentElement.getAttribute('data-theme');
    btn.className = theme === 'light' ? 'ti ti-sun' : 'ti ti-moon';
  }

  // ---------- Helpers ----------
  function escapeHtml(str) {
    return String(str || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  // ---------- Initial Render ----------
  function renderAll() {
    renderOverview();
    renderTransactions();
    renderAccounts();
  }
  renderAll();

  // Modal global close bindings
  document.addEventListener('DOMContentLoaded', () => {
    $$('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  });
  $('#txModal .modal-backdrop').addEventListener('click', closeModal);
})();


