const express = require('express');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all subjects
router.get('/', authenticateToken, (req, res) => {
  const subjects = db.prepare('SELECT * FROM subjects ORDER BY name').all();
  res.json(subjects);
});

// Create subject (admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, code, credit_hours } = req.body;

  if (!name || !code) {
    return res.status(400).json({ error: 'Subject name and code are required.' });
  }

  try {
    const result = db.prepare(
      'INSERT INTO subjects (name, code, credit_hours) VALUES (?, ?, ?)'
    ).run(name, code, credit_hours || 3);

    const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(subject);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Subject code already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update subject (admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { name, code, credit_hours } = req.body;

  const existing = db.prepare('SELECT * FROM subjects WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Subject not found.' });
  }

  try {
    db.prepare('UPDATE subjects SET name = ?, code = ?, credit_hours = ? WHERE id = ?')
      .run(name || existing.name, code || existing.code, credit_hours || existing.credit_hours, req.params.id);

    const updated = db.prepare('SELECT * FROM subjects WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete subject (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(req.params.id);
  if (!subject) {
    return res.status(404).json({ error: 'Subject not found.' });
  }

  db.prepare('DELETE FROM subjects WHERE id = ?').run(req.params.id);
  res.json({ message: 'Subject deleted successfully.' });
});

module.exports = router;
