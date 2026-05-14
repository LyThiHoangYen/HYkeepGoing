// HYkeepgoing — frontend
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

const fmtVND = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n || 0);

const fmtVNDShort = (n) => {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'tr';
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + 'k';
  return n.toString();
};

const fmtDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

const fmtDateFull = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const todayISO = () => new Date().toISOString().slice(0, 10);
const daysUntil = (d) => {
  if (!d) return null;
  const t = new Date(); t.setHours(0,0,0,0);
  const dt = new Date(d); dt.setHours(0,0,0,0);
  return Math.round((dt - t) / 86400000);
};

const QUOTES = [
  'Đi chậm cũng được, miễn là không dừng lại.',
  'Mỗi ngày một chút, Yến nhé!',
  'Việc khó nhất là bắt đầu — bạn đang làm rồi đó.',
  'Không cần hoàn hảo, chỉ cần tiến lên.',
  'Tương lai được xây từ những hôm nay nhỏ bé.',
  'Yêu thương bản thân là một mục tiêu chính đáng.',
  'Bình tĩnh. Có kế hoạch. Có Yến.',
  'Bạn đang làm tốt hơn bạn nghĩ đó.',
];

const HERO_SUBS = [
  'Hôm nay là cơ hội để bắt đầu lại — hoặc tiếp tục.',
  'Một bước nhỏ hôm nay tốt hơn nhiều bước lớn ngày mai.',
  'Yến đang xây cuộc sống mình muốn, từng ngày một.',
  'Chậm cũng được, hãy cứ đi.',
  'Sự kiên trì đẹp hơn sự hoàn hảo.',
  'Mọi điều tốt đẹp đều cần thời gian.',
];

const CAT_ICONS = {
  'Ăn uống': '🍱', 'Đi lại': '🚗', 'Nhà cửa': '🏠', 'Mua sắm': '🛍️',
  'Giải trí': '🎮', 'Sức khỏe': '💊', 'Học tập': '📚',
  'Lương': '💼', 'Thưởng': '🎁', 'Khác': '💫',
};
const catIcon = (c) => CAT_ICONS[c] || '💫';

const CHART_COLORS = ['#f48fb1', '#b4a7d6', '#ffb59e', '#a5e1c8', '#f4b961', '#7ec4e1', '#d4b8e8', '#ff9eb0', '#9fd8b8', '#c9b1f4'];

const api = {
  async get(url) { return (await fetch(url)).json(); },
  async post(url, data) {
    return (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).json();
  },
  async put(url, data) {
    return (await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).json();
  },
  async del(url) { return (await fetch(url, { method: 'DELETE' })).json(); },
};

// ===== NAV =====
$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

$$('[data-view-link]').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.viewLink));
});

function switchView(view) {
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
  if (view === 'dashboard') loadDashboard();
  if (view === 'tasks') loadTasks();
  if (view === 'finance') loadFinance();
  if (view === 'goals') loadGoals();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== MODAL HELPERS =====
function openModal(id) { $(`#${id}`).classList.add('open'); }
function closeModal(id) { $(`#${id}`).classList.remove('open'); }

$$('.modal').forEach(m => {
  m.addEventListener('click', (e) => {
    if (e.target === m || e.target.dataset.close !== undefined) m.classList.remove('open');
  });
});

// ===== HERO =====
function setHero() {
  const now = new Date();
  const h = now.getHours();
  let greet = 'Chào Yến';
  let emoji = '🌸';
  if (h < 11) { greet = 'Chào buổi sáng, Yến'; emoji = '☀️'; }
  else if (h < 14) { greet = 'Chào buổi trưa, Yến'; emoji = '🌼'; }
  else if (h < 18) { greet = 'Chào buổi chiều, Yến'; emoji = '🌷'; }
  else { greet = 'Chào buổi tối, Yến'; emoji = '🌙'; }
  $('#hero-greeting').textContent = `${greet} ${emoji}`;
  $('#hero-date').textContent = now.toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  });
  $('#hero-sub').textContent = HERO_SUBS[Math.floor(Math.random() * HERO_SUBS.length)];
}

// ===== DASHBOARD =====
let chartCategories = null;

async function loadDashboard() {
  setHero();
  const [d, tasks, goals, sum] = await Promise.all([
    api.get('/api/dashboard'),
    api.get('/api/tasks'),
    api.get('/api/goals'),
    api.get('/api/transactions/summary'),
  ]);

  $('#stat-tasks-open').textContent = d.tasksOpen;
  $('#stat-tasks-done').textContent = `Đã xong: ${d.tasksDone}`;
  $('#stat-goals-active').textContent = d.goalsActive;
  $('#stat-income').textContent = fmtVND(d.income);
  $('#stat-balance').textContent = fmtVND(d.balance);
  $('#stat-expense').textContent = `Chi: ${fmtVND(d.expense)}`;

  // Today tasks (top 5 not-done, sorted by deadline/priority)
  const priorityRank = { high: 0, medium: 1, low: 2 };
  const today = tasks.filter(t => t.status !== 'done')
    .sort((a, b) => {
      const ad = a.deadline ? new Date(a.deadline) : Infinity;
      const bd = b.deadline ? new Date(b.deadline) : Infinity;
      if (ad !== bd) return ad - bd;
      return priorityRank[a.priority] - priorityRank[b.priority];
    })
    .slice(0, 5);

  const todayEl = $('#today-tasks');
  todayEl.innerHTML = today.length ? today.map(t => `
    <div class="mini-item">
      <span class="mini-dot ${t.priority}"></span>
      <span class="mini-title">${escape(t.title)}</span>
      ${t.deadline ? `<span class="mini-meta">📅 ${fmtDate(t.deadline)}</span>` : ''}
    </div>
  `).join('') : `<div class="empty"><div class="empty-icon">✨</div>Chưa có việc nào đang chờ!</div>`;

  // Active goals (top 4)
  const activeGoals = goals.filter(g => g.status === 'active').slice(0, 4);
  const goalEl = $('#active-goals');
  goalEl.innerHTML = activeGoals.length ? activeGoals.map(g => `
    <div class="goal-mini">
      <div class="goal-mini-info">
        <div class="goal-mini-title">${escape(g.title)}</div>
        <div class="goal-mini-bar"><div class="goal-mini-fill" style="width: ${g.progress}%"></div></div>
      </div>
      <div class="goal-mini-pct">${g.progress}%</div>
    </div>
  `).join('') : `<div class="empty"><div class="empty-icon">🌟</div>Đặt một mục tiêu đầu tiên nhé!</div>`;

  // Category chart
  renderCategoriesChart(sum.byCategory);
}

function renderCategoriesChart(cats) {
  const canvas = $('#chart-categories');
  if (!canvas) return;
  const legend = $('#category-legend');

  if (!cats.length) {
    if (chartCategories) { chartCategories.destroy(); chartCategories = null; }
    canvas.style.display = 'none';
    legend.innerHTML = `<div class="empty"><div class="empty-icon">💸</div>Chưa có chi tiêu nào tháng này</div>`;
    return;
  }
  canvas.style.display = '';

  const data = {
    labels: cats.map(c => c.category),
    datasets: [{
      data: cats.map(c => c.total),
      backgroundColor: cats.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  if (chartCategories) {
    chartCategories.data = data;
    chartCategories.update();
  } else {
    chartCategories = new Chart(canvas, {
      type: 'doughnut',
      data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '68%',
        plugins: { legend: { display: false }, tooltip: {
          callbacks: { label: (ctx) => `${ctx.label}: ${fmtVND(ctx.parsed)}` }
        }},
      },
    });
  }

  const total = cats.reduce((s, c) => s + c.total, 0);
  legend.innerHTML = cats.map((c, i) => `
    <div class="legend-item">
      <span class="legend-color" style="background: ${CHART_COLORS[i % CHART_COLORS.length]}"></span>
      <span class="legend-name">${catIcon(c.category)} ${escape(c.category)}</span>
      <span class="legend-value">${Math.round(c.total / total * 100)}%</span>
    </div>
  `).join('');
}

// ===== TASKS (KANBAN) =====
let taskFilter = 'all';
let allTasks = [];

$('#btn-add-task').addEventListener('click', () => openTaskModal());

$$('.filter-btn').forEach(b => {
  b.addEventListener('click', () => {
    $$('.filter-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    taskFilter = b.dataset.filter;
    renderTasks();
  });
});

async function loadTasks() {
  allTasks = await api.get('/api/tasks');
  renderTasks();
}

function renderTasks() {
  const board = $('#task-board');

  const cols = [
    { id: 'todo', label: 'Chưa làm', emoji: '📌' },
    { id: 'doing', label: 'Đang làm', emoji: '⚡' },
    { id: 'done', label: 'Đã xong', emoji: '✅' },
  ];

  let visible = allTasks;
  if (taskFilter !== 'all') {
    visible = allTasks.filter(t => t.status === taskFilter);
  }

  board.innerHTML = cols.map(col => {
    if (taskFilter !== 'all' && taskFilter !== col.id) return '';
    const items = visible.filter(t => t.status === col.id);
    return `
      <div class="kanban-col ${col.id}">
        <div class="kanban-col-header">
          <span class="kanban-title">${col.emoji} ${col.label}</span>
          <span class="kanban-count">${items.length}</span>
        </div>
        <div class="kanban-list">
          ${items.length ? items.map(taskCardHTML).join('') : `<div class="kanban-empty">— trống —</div>`}
        </div>
      </div>
    `;
  }).join('');

  board.querySelectorAll('[data-done]').forEach(b =>
    b.addEventListener('click', () => quickDoneTask(b.dataset.done)));
  board.querySelectorAll('[data-move]').forEach(b =>
    b.addEventListener('click', () => moveTask(b.dataset.move, b.dataset.target)));
  board.querySelectorAll('[data-edit-task]').forEach(b =>
    b.addEventListener('click', () => openTaskModal(allTasks.find(t => t.id == b.dataset.editTask))));
  board.querySelectorAll('[data-del-task]').forEach(b =>
    b.addEventListener('click', () => deleteTask(b.dataset.delTask)));
}

function taskCardHTML(t) {
  const dl = daysUntil(t.deadline);
  const dlCls = dl !== null ? (dl < 0 ? 'overdue' : dl <= 2 ? 'soon' : '') : '';
  const dlText = dl !== null ? (dl < 0 ? `Trễ ${-dl} ngày` : dl === 0 ? 'Hôm nay' : dl === 1 ? 'Mai' : `Còn ${dl} ngày`) : '';
  const moveBtns = t.status === 'todo'
    ? `<button class="task-btn" data-move="${t.id}" data-target="doing" title="Bắt đầu">▶</button>`
    : t.status === 'doing'
    ? `<button class="task-btn" data-move="${t.id}" data-target="done" title="Xong">✓</button>`
    : `<button class="task-btn" data-move="${t.id}" data-target="todo" title="Mở lại">↺</button>`;
  return `
    <div class="task-card priority-${t.priority} status-${t.status}">
      <div class="task-title">${escape(t.title)}</div>
      ${t.description ? `<div class="task-desc">${escape(t.description)}</div>` : ''}
      <div class="task-meta">
        ${t.deadline ? `<span class="task-deadline ${dlCls}">📅 ${dlText}</span>` : '<span></span>'}
        <div class="task-actions">
          ${moveBtns}
          <button class="task-btn" data-edit-task="${t.id}" title="Sửa">✎</button>
          <button class="task-btn del" data-del-task="${t.id}" title="Xóa">×</button>
        </div>
      </div>
    </div>
  `;
}

function openTaskModal(task = null) {
  const form = $('#form-task');
  form.reset();
  $('#modal-task-title').textContent = task ? 'Sửa việc' : 'Thêm việc';
  if (task) {
    form.id.value = task.id;
    form.title.value = task.title;
    form.description.value = task.description || '';
    form.priority.value = task.priority;
    form.deadline.value = task.deadline || '';
    form.status.value = task.status;
  }
  openModal('modal-task');
  setTimeout(() => form.title.focus(), 100);
}

$('#form-task').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = {
    title: f.title.value,
    description: f.description.value,
    priority: f.priority.value,
    deadline: f.deadline.value || null,
    status: f.status.value,
  };
  if (f.id.value) await api.put(`/api/tasks/${f.id.value}`, data);
  else await api.post('/api/tasks', data);
  closeModal('modal-task');
  loadTasks();
});

async function quickDoneTask(id) {
  await api.put(`/api/tasks/${id}`, { status: 'done' });
  loadTasks();
}

async function moveTask(id, target) {
  await api.put(`/api/tasks/${id}`, { status: target });
  loadTasks();
}

async function deleteTask(id) {
  if (!confirm('Xóa việc này?')) return;
  await api.del(`/api/tasks/${id}`);
  loadTasks();
}

// ===== FINANCE =====
let chartFinDonut = null;
let chartTrend = null;

$('#btn-add-tx').addEventListener('click', () => openTxModal());

async function loadFinance() {
  const [txs, sum] = await Promise.all([api.get('/api/transactions'), api.get('/api/transactions/summary')]);
  $('#fin-income').textContent = fmtVND(sum.income);
  $('#fin-expense').textContent = fmtVND(sum.expense);
  $('#fin-balance').textContent = fmtVND(sum.balance);

  // Donut
  renderFinDonut(sum.byCategory);

  // 30-day trend
  renderTrend(txs);

  // Transaction list
  $('#tx-list').innerHTML = txs.length ? txs.map(t => `
    <div class="tx-row">
      <div class="tx-icon">${catIcon(t.category)}</div>
      <div class="tx-info">
        <div class="tx-category">${escape(t.category)}</div>
        ${t.note ? `<div class="tx-note">${escape(t.note)}</div>` : ''}
        <div class="tx-date">${fmtDateFull(t.date)}</div>
      </div>
      <div class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '−'} ${fmtVND(t.amount)}</div>
      <div class="tx-actions">
        <button class="task-btn" data-edit-tx="${t.id}">✎</button>
        <button class="task-btn del" data-del-tx="${t.id}">×</button>
      </div>
    </div>
  `).join('') : `<div class="empty"><div class="empty-icon">💸</div>Chưa có giao dịch nào</div>`;

  $$('[data-edit-tx]').forEach(b =>
    b.addEventListener('click', () => openTxModal(txs.find(t => t.id == b.dataset.editTx))));
  $$('[data-del-tx]').forEach(b =>
    b.addEventListener('click', () => deleteTx(b.dataset.delTx)));
}

function renderFinDonut(cats) {
  const canvas = $('#chart-fin-donut');
  const legend = $('#fin-by-category');
  if (!cats.length) {
    if (chartFinDonut) { chartFinDonut.destroy(); chartFinDonut = null; }
    canvas.style.display = 'none';
    legend.innerHTML = `<div class="empty"><div class="empty-icon">💸</div>Chưa có chi tiêu tháng này</div>`;
    return;
  }
  canvas.style.display = '';

  const data = {
    labels: cats.map(c => c.category),
    datasets: [{
      data: cats.map(c => c.total),
      backgroundColor: cats.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  if (chartFinDonut) {
    chartFinDonut.data = data;
    chartFinDonut.update();
  } else {
    chartFinDonut = new Chart(canvas, {
      type: 'doughnut',
      data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '68%',
        plugins: { legend: { display: false }, tooltip: {
          callbacks: { label: (ctx) => `${ctx.label}: ${fmtVND(ctx.parsed)}` }
        }},
      },
    });
  }

  const total = cats.reduce((s, c) => s + c.total, 0);
  legend.innerHTML = cats.map((c, i) => `
    <div class="legend-item">
      <span class="legend-color" style="background: ${CHART_COLORS[i % CHART_COLORS.length]}"></span>
      <span class="legend-name">${catIcon(c.category)} ${escape(c.category)}</span>
      <span class="legend-value">${fmtVND(c.total)}</span>
    </div>
  `).join('');
}

function renderTrend(txs) {
  const canvas = $('#chart-trend');
  if (!canvas) return;
  const days = [];
  const today = new Date(); today.setHours(0,0,0,0);
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  const incomeByDay = Object.fromEntries(days.map(d => [d, 0]));
  const expenseByDay = Object.fromEntries(days.map(d => [d, 0]));

  for (const t of txs) {
    if (!(t.date in incomeByDay)) continue;
    if (t.type === 'income') incomeByDay[t.date] += t.amount;
    else expenseByDay[t.date] += t.amount;
  }

  const labels = days.map(d => {
    const dt = new Date(d);
    return `${dt.getDate()}/${dt.getMonth() + 1}`;
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Thu',
        data: days.map(d => incomeByDay[d]),
        borderColor: '#5cc491',
        backgroundColor: 'rgba(92, 196, 145, 0.15)',
        tension: 0.35,
        fill: true,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Chi',
        data: days.map(d => expenseByDay[d]),
        borderColor: '#ef7faf',
        backgroundColor: 'rgba(239, 127, 175, 0.15)',
        tension: 0.35,
        fill: true,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
    ],
  };

  if (chartTrend) {
    chartTrend.data = data;
    chartTrend.update();
  } else {
    chartTrend = new Chart(canvas, {
      type: 'line',
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11, weight: '600' } } },
          tooltip: {
            callbacks: { label: (ctx) => `${ctx.dataset.label}: ${fmtVND(ctx.parsed.y)}` }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#a795a0' } },
          y: { grid: { color: '#fce4ec' }, ticks: { font: { size: 10 }, color: '#a795a0', callback: (v) => fmtVNDShort(v) + '₫' } },
        },
      },
    });
  }
}

function openTxModal(tx = null) {
  const f = $('#form-tx');
  f.reset();
  $('#modal-tx-title').textContent = tx ? 'Sửa giao dịch' : 'Thêm giao dịch';
  if (tx) {
    f.id.value = tx.id;
    f.type.value = tx.type;
    [...f.type].forEach(r => r.checked = r.value === tx.type);
    f.amount.value = tx.amount;
    f.category.value = tx.category;
    f.note.value = tx.note || '';
    f.date.value = tx.date;
  } else {
    f.date.value = todayISO();
  }
  openModal('modal-tx');
  setTimeout(() => f.amount.focus(), 100);
}

$('#form-tx').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = {
    type: f.type.value,
    amount: parseFloat(f.amount.value),
    category: f.category.value || 'Khác',
    note: f.note.value,
    date: f.date.value,
  };
  if (f.id.value) await api.put(`/api/transactions/${f.id.value}`, data);
  else await api.post('/api/transactions', data);
  closeModal('modal-tx');
  loadFinance();
});

async function deleteTx(id) {
  if (!confirm('Xóa giao dịch này?')) return;
  await api.del(`/api/transactions/${id}`);
  loadFinance();
}

// ===== GOALS =====
$('#btn-add-goal').addEventListener('click', () => openGoalModal());

async function loadGoals() {
  const goals = await api.get('/api/goals');
  const el = $('#goal-list');
  if (!goals.length) {
    el.innerHTML = `<div class="empty"><div class="empty-icon">🌟</div>Chưa có mục tiêu nào.<br/>Bắt đầu một giấc mơ đi nào!</div>`;
    return;
  }
  el.innerHTML = goals.map(g => goalCardHTML(g)).join('');

  $$('[data-edit-goal]').forEach(b =>
    b.addEventListener('click', () => openGoalModal(goals.find(g => g.id == b.dataset.editGoal))));
  $$('[data-del-goal]').forEach(b =>
    b.addEventListener('click', () => deleteGoal(b.dataset.delGoal)));
  $$('[data-ms-toggle]').forEach(c =>
    c.addEventListener('change', () => toggleMilestone(c.dataset.msToggle, c.checked)));
  $$('[data-ms-del]').forEach(b =>
    b.addEventListener('click', () => deleteMilestone(b.dataset.msDel)));
  $$('[data-add-ms]').forEach(b =>
    b.addEventListener('click', () => openMilestoneModal(b.dataset.addMs)));
}

function goalCardHTML(g) {
  const R = 32;
  const C = 2 * Math.PI * R;
  const offset = C - (g.progress / 100) * C;
  const dl = daysUntil(g.deadline);
  const dlText = dl !== null ? (dl < 0 ? `Trễ ${-dl} ngày` : dl === 0 ? 'Hôm nay' : `Còn ${dl} ngày`) : '';
  return `
    <div class="goal-card">
      <div class="goal-top">
        <div class="progress-ring">
          <svg viewBox="0 0 72 72">
            <defs>
              <linearGradient id="ring-gradient-${g.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffb6c1"/>
                <stop offset="100%" stop-color="#d4b8e8"/>
              </linearGradient>
            </defs>
            <circle cx="36" cy="36" r="${R}" class="progress-ring-bg" />
            <circle cx="36" cy="36" r="${R}"
              stroke="url(#ring-gradient-${g.id})"
              class="progress-ring-fg"
              stroke-dasharray="${C}"
              stroke-dashoffset="${offset}" />
          </svg>
          <div class="progress-ring-text">${g.progress}%</div>
        </div>
        <div class="goal-info">
          <div class="goal-title">${escape(g.title)}</div>
          ${g.description ? `<div class="goal-desc">${escape(g.description)}</div>` : ''}
          <div class="goal-meta">
            <span class="chip status-${g.status}">${goalStatusLabel(g.status)}</span>
            ${g.deadline ? `<span class="chip deadline">📅 ${fmtDateFull(g.deadline)} ${dlText ? `· ${dlText}` : ''}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="goal-actions">
        <button class="btn small" data-edit-goal="${g.id}">✎ Sửa</button>
        <button class="btn small danger" data-del-goal="${g.id}">× Xóa</button>
      </div>
      <div class="milestones-title">Cột mốc (${g.milestones.filter(m => m.done).length}/${g.milestones.length})</div>
      <div class="milestones">
        ${g.milestones.map(m => `
          <div class="milestone ${m.done ? 'done' : ''}">
            <input type="checkbox" ${m.done ? 'checked' : ''} data-ms-toggle="${m.id}" />
            <span class="milestone-title">${escape(m.title)}</span>
            ${m.deadline ? `<span class="deadline">${fmtDateFull(m.deadline)}</span>` : ''}
            <button class="ms-delete" data-ms-del="${m.id}" title="Xóa">×</button>
          </div>
        `).join('')}
        <button class="add-milestone" data-add-ms="${g.id}">+ Thêm cột mốc</button>
      </div>
    </div>
  `;
}

function openGoalModal(goal = null) {
  const f = $('#form-goal');
  f.reset();
  $('#modal-goal-title').textContent = goal ? 'Sửa mục tiêu' : 'Thêm mục tiêu';
  if (goal) {
    f.id.value = goal.id;
    f.title.value = goal.title;
    f.description.value = goal.description || '';
    f.deadline.value = goal.deadline || '';
    f.progress.value = goal.progress;
    f.status.value = goal.status;
  } else {
    f.progress.value = 0;
  }
  openModal('modal-goal');
  setTimeout(() => f.title.focus(), 100);
}

$('#form-goal').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = {
    title: f.title.value,
    description: f.description.value,
    deadline: f.deadline.value || null,
    progress: parseInt(f.progress.value || 0),
    status: f.status.value,
  };
  if (f.id.value) await api.put(`/api/goals/${f.id.value}`, data);
  else await api.post('/api/goals', data);
  closeModal('modal-goal');
  loadGoals();
});

async function deleteGoal(id) {
  if (!confirm('Xóa mục tiêu và các cột mốc?')) return;
  await api.del(`/api/goals/${id}`);
  loadGoals();
}

function openMilestoneModal(goalId) {
  const f = $('#form-milestone');
  f.reset();
  f.goal_id.value = goalId;
  openModal('modal-milestone');
  setTimeout(() => f.title.focus(), 100);
}

$('#form-milestone').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  await api.post(`/api/goals/${f.goal_id.value}/milestones`, {
    title: f.title.value,
    deadline: f.deadline.value || null,
  });
  closeModal('modal-milestone');
  loadGoals();
});

async function toggleMilestone(id, done) {
  await api.put(`/api/milestones/${id}`, { done: done ? 1 : 0 });
  loadGoals();
}

async function deleteMilestone(id) {
  await api.del(`/api/milestones/${id}`);
  loadGoals();
}

function goalStatusLabel(s) { return { active: '✨ Đang theo đuổi', paused: '⏸ Tạm dừng', done: '🎉 Đã đạt' }[s] || s; }

// ===== UTILS =====
function escape(str) {
  return String(str ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ===== INIT =====
$('#quote').textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
loadDashboard();
