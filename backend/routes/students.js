const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all students (admin)
router.get('/', authenticateToken, requireAdmin, (req, res) => {
  const { search } = req.query;
  let students;

  if (search) {
    students = db.prepare(`
      SELECT s.*, u.username
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.first_name LIKE ? OR s.last_name LIKE ? OR s.student_id LIKE ?
      ORDER BY s.created_at DESC
    `).all(`%${search}%`, `%${search}%`, `%${search}%`);
  } else {
    students = db.prepare(`
      SELECT s.*, u.username
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `).all();
  }

  res.json(students);
});

// Get single student
router.get('/:id', authenticateToken, (req, res) => {
  const student = db.prepare(`
    SELECT s.*, u.username
    FROM students s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.id = ?
  `).get(req.params.id);

  if (!student) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  // Students can only view their own data
  if (req.user.role === 'student' && req.user.studentId !== student.id) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  res.json(student);
});

// Create student (admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { student_id, first_name, last_name, email, date_of_birth, class: studentClass, enrollment_year } = req.body;

  if (!student_id || !first_name || !last_name) {
    return res.status(400).json({ error: 'Student ID, first name, and last name are required.' });
  }

  try {
    const result = db.transaction(() => {
      // Create user account for student (password = student_id lowercase)
      const hash = bcrypt.hashSync(student_id.toLowerCase(), 10);
      const userResult = db.prepare(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)'
      ).run(student_id.toLowerCase(), hash, 'student');

      const studentResult = db.prepare(
        'INSERT INTO students (user_id, student_id, first_name, last_name, email, date_of_birth, class, enrollment_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(userResult.lastInsertRowid, student_id, first_name, last_name, email || null, date_of_birth || null, studentClass || null, enrollment_year || null);

      return db.prepare('SELECT * FROM students WHERE id = ?').get(studentResult.lastInsertRowid);
    })();

    res.status(201).json(result);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Student ID already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update student (admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { first_name, last_name, email, date_of_birth, class: studentClass, enrollment_year } = req.body;

  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  try {
    db.prepare(`
      UPDATE students SET
        first_name = ?, last_name = ?, email = ?,
        date_of_birth = ?, class = ?, enrollment_year = ?
      WHERE id = ?
    `).run(
      first_name || existing.first_name,
      last_name || existing.last_name,
      email !== undefined ? email : existing.email,
      date_of_birth !== undefined ? date_of_birth : existing.date_of_birth,
      studentClass !== undefined ? studentClass : existing.class,
      enrollment_year !== undefined ? enrollment_year : existing.enrollment_year,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete student (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  db.transaction(() => {
    if (student.user_id) {
      db.prepare('DELETE FROM users WHERE id = ?').run(student.user_id);
    }
    db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  })();

  res.json({ message: 'Student deleted successfully.' });
});

module.exports = router;
