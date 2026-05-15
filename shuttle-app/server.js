const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ride_requests (
      id SERIAL PRIMARY KEY,
      ref_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      student_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      apartment TEXT NOT NULL,
      travel_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      notes TEXT,
      status TEXT DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT NOW(),
      dispatched_at TIMESTAMP
    );
  `);
  console.log('Database ready');
}

function getVehicle(count) {
  if (count <= 6) return 'Minivan / SUV';
  if (count <= 20) return 'Minibus';
  return 'Coach bus';
}

function genRefId() {
  return 'REQ-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase();
}

app.post('/api/requests', async (req, res) => {
  const { name, studentId, phone, apartment, travelDate, timeSlot, notes } = req.body;
  if (!name || !studentId || !phone || !apartment || !travelDate || !timeSlot) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }
  try {
    const refId = genRefId();
    const result = await pool.query(
      `INSERT INTO ride_requests (ref_id, name, student_id, phone, apartment, travel_date, time_slot, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [refId, name, studentId, phone, apartment, travelDate, timeSlot, notes || '']
    );
    res.json({ success: true, request: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save request.' });
  }
});

app.get('/api/requests', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM ride_requests ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch requests.' });
  }
});

app.get('/api/requests/pending', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM ride_requests WHERE status='pending' ORDER BY created_at ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pending requests.' });
  }
});

app.post('/api/dispatch/:apartment', async (req, res) => {
  const apt = decodeURIComponent(req.params.apartment);
  try {
    const pending = await pool.query(
      `SELECT * FROM ride_requests WHERE apartment=$1 AND status='pending'`, [apt]
    );
    const count = pending.rows.length;
    if (count === 0) return res.json({ success: false, message: 'No pending requests for this route.' });

    await pool.query(
      `UPDATE ride_requests SET status='dispatched', dispatched_at=NOW() WHERE apartment=$1 AND status='pending'`,
      [apt]
    );
    const vehicle = getVehicle(count);
    res.json({ success: true, count, vehicle, apartment: apt });
  } catch (err) {
    res.status(500).json({ error: 'Dispatch failed.' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const pending = await pool.query(`SELECT COUNT(*) FROM ride_requests WHERE status='pending'`);
    const dispatched = await pool.query(`SELECT COUNT(*) FROM ride_requests WHERE status='dispatched'`);
    const routes = await pool.query(`SELECT COUNT(DISTINCT apartment) FROM ride_requests WHERE status='pending'`);
    res.json({
      pending: parseInt(pending.rows[0].count),
      dispatched: parseInt(dispatched.rows[0].count),
      activeRoutes: parseInt(routes.rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

initDB().then(() => {
  app.listen(PORT, () => console.log(`Shuttle app running on port ${PORT}`));
}).catch(err => {
  console.error('DB init failed:', err);
  process.exit(1);
});
