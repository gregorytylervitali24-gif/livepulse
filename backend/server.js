import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

async function checkEndpoint(monitor) {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(monitor.url, { signal: controller.signal });
    clearTimeout(timeout);
    const latency = Date.now() - start;
    db.prepare('INSERT INTO pings (monitor_id, status_code, latency_ms, is_up) VALUES (?, ?, ?, ?)')
      .run(monitor.id, res.status, latency, res.ok ? 1 : 0);
  } catch (err) {
    const latency = Date.now() - start;
    db.prepare('INSERT INTO pings (monitor_id, status_code, latency_ms, is_up) VALUES (?, ?, ?, ?)')
      .run(monitor.id, 0, latency, 0);
  }
}

cron.schedule('* * * * *', async () => {
  const monitors = db.prepare('SELECT * FROM monitors').all();
  console.log(`[Worker] Pinging ${monitors.length} endpoints...`);
  await Promise.all(monitors.map(checkEndpoint));
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.get('/api/monitors', (req, res) => {
  const monitors = db.prepare('SELECT * FROM monitors ORDER BY id DESC').all();
  const withRecentPings = monitors.map((m) => {
    const pings = db.prepare(
      'SELECT status_code, latency_ms, is_up, checked_at FROM pings WHERE monitor_id = ? ORDER BY id DESC LIMIT 20'
    ).all(m.id);
    return { ...m, pings: pings.reverse() };
  });
  res.json(withRecentPings);
});

app.post('/api/monitors', async (req, res) => {
  const { name, url } = req.body;
  if (!name || !url) return res.status(400).json({ error: 'Name and URL required' });
  const info = db.prepare('INSERT INTO monitors (name, url) VALUES (?, ?)').run(name, url);
  const newMonitor = { id: info.lastInsertRowid, name, url };
  await checkEndpoint(newMonitor);
  res.status(201).json(newMonitor);
});

app.delete('/api/monitors/:id', (req, res) => {
  db.prepare('DELETE FROM monitors WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

app.listen(PORT, () => console.log(`LivePulse API running on port ${PORT}`));
