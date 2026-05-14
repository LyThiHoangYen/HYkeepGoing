const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

// ===== TASKS =====
app.get('/api/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY status, deadline, id DESC').all();
  res.json(rows);
});

app.post('/api/tasks', (req, res) => {
  const { title, description = '', priority = 'medium', deadline = null, status = 'todo' } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const info = db.prepare(
    'INSERT INTO tasks (title, description, priority, deadline, status) VALUES (?, ?, ?, ?, ?)'
  ).run(title, description, priority, deadline, status);
  res.json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/tasks/:id', (req, res) => {
  const { title, description, priority, deadline, status } = req.body;
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare(`UPDATE tasks SET
    title = ?, description = ?, priority = ?, deadline = ?, status = ?, updated_at = ?
    WHERE id = ?`).run(
    title ?? existing.title,
    description ?? existing.description,
    priority ?? existing.priority,
    deadline ?? existing.deadline,
    status ?? existing.status,
    now(),
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id));
});

app.delete('/api/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===== TRANSACTIONS =====
app.get('/api/transactions', (req, res) => {
  const rows = db.prepare('SELECT * FROM transactions ORDER BY date DESC, id DESC').all();
  res.json(rows);
});

app.get('/api/transactions/summary', (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const income = db.prepare(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE type = 'income' AND substr(date,1,7) = ?"
  ).get(month).total;
  const expense = db.prepare(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE type = 'expense' AND substr(date,1,7) = ?"
  ).get(month).total;
  const byCategory = db.prepare(
    "SELECT category, SUM(amount) AS total FROM transactions WHERE type = 'expense' AND substr(date,1,7) = ? GROUP BY category ORDER BY total DESC"
  ).all(month);
  res.json({ month, income, expense, balance: income - expense, byCategory });
});

app.post('/api/transactions', (req, res) => {
  const { type, amount, category = 'Khác', note = '', date } = req.body;
  if (!type || !amount || !date) return res.status(400).json({ error: 'type, amount, date required' });
  const info = db.prepare(
    'INSERT INTO transactions (type, amount, category, note, date) VALUES (?, ?, ?, ?, ?)'
  ).run(type, amount, category, note, date);
  res.json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/transactions/:id', (req, res) => {
  const { type, amount, category, note, date } = req.body;
  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare(`UPDATE transactions SET
    type = ?, amount = ?, category = ?, note = ?, date = ? WHERE id = ?`).run(
    type ?? existing.type,
    amount ?? existing.amount,
    category ?? existing.category,
    note ?? existing.note,
    date ?? existing.date,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id));
});

app.delete('/api/transactions/:id', (req, res) => {
  db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===== GOALS =====
app.get('/api/goals', (req, res) => {
  const goals = db.prepare('SELECT * FROM goals ORDER BY status, deadline, id DESC').all();
  const milestonesStmt = db.prepare('SELECT * FROM milestones WHERE goal_id = ? ORDER BY done, id');
  for (const g of goals) g.milestones = milestonesStmt.all(g.id);
  res.json(goals);
});

app.post('/api/goals', (req, res) => {
  const { title, description = '', deadline = null, progress = 0, status = 'active' } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const info = db.prepare(
    'INSERT INTO goals (title, description, deadline, progress, status) VALUES (?, ?, ?, ?, ?)'
  ).run(title, description, deadline, progress, status);
  res.json(db.prepare('SELECT * FROM goals WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/goals/:id', (req, res) => {
  const { title, description, deadline, progress, status } = req.body;
  const existing = db.prepare('SELECT * FROM goals WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare(`UPDATE goals SET
    title = ?, description = ?, deadline = ?, progress = ?, status = ?, updated_at = ?
    WHERE id = ?`).run(
    title ?? existing.title,
    description ?? existing.description,
    deadline ?? existing.deadline,
    progress ?? existing.progress,
    status ?? existing.status,
    now(),
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM goals WHERE id = ?').get(req.params.id));
});

app.delete('/api/goals/:id', (req, res) => {
  db.prepare('DELETE FROM goals WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===== MILESTONES =====
app.post('/api/goals/:goalId/milestones', (req, res) => {
  const { title, deadline = null } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const info = db.prepare(
    'INSERT INTO milestones (goal_id, title, deadline) VALUES (?, ?, ?)'
  ).run(req.params.goalId, title, deadline);
  res.json(db.prepare('SELECT * FROM milestones WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/milestones/:id', (req, res) => {
  const { title, done, deadline } = req.body;
  const existing = db.prepare('SELECT * FROM milestones WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare('UPDATE milestones SET title = ?, done = ?, deadline = ? WHERE id = ?').run(
    title ?? existing.title,
    done ?? existing.done,
    deadline ?? existing.deadline,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM milestones WHERE id = ?').get(req.params.id));
});

app.delete('/api/milestones/:id', (req, res) => {
  db.prepare('DELETE FROM milestones WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===== DASHBOARD =====
app.get('/api/dashboard', (req, res) => {
  const month = new Date().toISOString().slice(0, 7);
  const tasksOpen = db.prepare("SELECT COUNT(*) AS c FROM tasks WHERE status != 'done'").get().c;
  const tasksDone = db.prepare("SELECT COUNT(*) AS c FROM tasks WHERE status = 'done'").get().c;
  const goalsActive = db.prepare("SELECT COUNT(*) AS c FROM goals WHERE status = 'active'").get().c;
  const income = db.prepare(
    "SELECT COALESCE(SUM(amount),0) AS t FROM transactions WHERE type='income' AND substr(date,1,7) = ?"
  ).get(month).t;
  const expense = db.prepare(
    "SELECT COALESCE(SUM(amount),0) AS t FROM transactions WHERE type='expense' AND substr(date,1,7) = ?"
  ).get(month).t;
  res.json({ tasksOpen, tasksDone, goalsActive, income, expense, balance: income - expense, month });
});

app.listen(PORT, () => {
  console.log(`\n🌸 HYkeepgoing đang chạy: http://localhost:${PORT}\n`);
});
