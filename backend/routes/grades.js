const express = require('express');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function getLetterGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function getGradePoint(score) {
  if (score >= 90) return 4.0;
  if (score >= 80) return 3.0;
  if (score >= 70) return 2.0;
  if (score >= 60) return 1.0;
  return 0.0;
}

// Get grades for a student
router.get('/student/:studentId', authenticateToken, (req, res) => {
  const studentId = parseInt(req.params.studentId);

  // Students can only view their own grades
  if (req.user.role === 'student' && req.user.studentId !== studentId) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const grades = db.prepare(`
    SELECT g.*, s.name as subject_name, s.code as subject_code, s.credit_hours
    FROM grades g
    JOIN subjects s ON g.subject_id = s.id
    WHERE g.student_id = ?
    ORDER BY g.academic_year DESC, g.semester, s.name
  `).all(studentId);

  // Calculate GPA
  let totalPoints = 0;
  let totalCredits = 0;

  const enrichedGrades = grades.map(g => {
    const letterGrade = getLetterGrade(g.score);
    const gradePoint = getGradePoint(g.score);
    totalPoints += gradePoint * g.credit_hours;
    totalCredits += g.credit_hours;

    return {
      ...g,
      letter_grade: letterGrade,
      grade_point: gradePoint,
      status: g.score >= 50 ? 'Pass' : 'Fail',
    };
  });

  const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';

  res.json({
    grades: enrichedGrades,
    summary: {
      gpa: parseFloat(gpa),
      total_credits: totalCredits,
      total_subjects: grades.length,
      passed: enrichedGrades.filter(g => g.status === 'Pass').length,
      failed: enrichedGrades.filter(g => g.status === 'Fail').length,
    },
  });
});

// Add/update grade (admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { student_id, subject_id, score, semester, academic_year } = req.body;

  if (!student_id || !subject_id || score === undefined || !semester || !academic_year) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  if (score < 0 || score > 100) {
    return res.status(400).json({ error: 'Score must be between 0 and 100.' });
  }

  try {
    // Upsert grade
    const existing = db.prepare(
      'SELECT id FROM grades WHERE student_id = ? AND subject_id = ? AND semester = ? AND academic_year = ?'
    ).get(student_id, subject_id, semester, academic_year);

    if (existing) {
      db.prepare('UPDATE grades SET score = ? WHERE id = ?').run(score, existing.id);
    } else {
      db.prepare(
        'INSERT INTO grades (student_id, subject_id, score, semester, academic_year) VALUES (?, ?, ?, ?, ?)'
      ).run(student_id, subject_id, score, semester, academic_year);
    }

    res.json({ message: 'Grade saved successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk add grades (admin)
router.post('/bulk', authenticateToken, requireAdmin, (req, res) => {
  const { grades } = req.body;

  if (!grades || !Array.isArray(grades)) {
    return res.status(400).json({ error: 'Grades array is required.' });
  }

  try {
    const upsert = db.transaction(() => {
      for (const g of grades) {
        const existing = db.prepare(
          'SELECT id FROM grades WHERE student_id = ? AND subject_id = ? AND semester = ? AND academic_year = ?'
        ).get(g.student_id, g.subject_id, g.semester, g.academic_year);

        if (existing) {
          db.prepare('UPDATE grades SET score = ? WHERE id = ?').run(g.score, existing.id);
        } else {
          db.prepare(
            'INSERT INTO grades (student_id, subject_id, score, semester, academic_year) VALUES (?, ?, ?, ?, ?)'
          ).run(g.student_id, g.subject_id, g.score, g.semester, g.academic_year);
        }
      }
    });
    upsert();
    res.json({ message: 'Grades saved successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete grade (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const grade = db.prepare('SELECT * FROM grades WHERE id = ?').get(req.params.id);
  if (!grade) {
    return res.status(404).json({ error: 'Grade not found.' });
  }

  db.prepare('DELETE FROM grades WHERE id = ?').run(req.params.id);
  res.json({ message: 'Grade deleted successfully.' });
});

// Get result sheet for a student (used for PDF)
router.get('/result-sheet/:studentId', authenticateToken, (req, res) => {
  const studentId = parseInt(req.params.studentId);

  if (req.user.role === 'student' && req.user.studentId !== studentId) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const student = db.prepare(`
    SELECT s.*, u.username
    FROM students s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.id = ?
  `).get(studentId);

  if (!student) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  const grades = db.prepare(`
    SELECT g.*, s.name as subject_name, s.code as subject_code, s.credit_hours
    FROM grades g
    JOIN subjects s ON g.subject_id = s.id
    WHERE g.student_id = ?
    ORDER BY g.academic_year DESC, g.semester, s.name
  `).all(studentId);

  let totalPoints = 0;
  let totalCredits = 0;

  const enrichedGrades = grades.map(g => {
    const letterGrade = getLetterGrade(g.score);
    const gradePoint = getGradePoint(g.score);
    totalPoints += gradePoint * g.credit_hours;
    totalCredits += g.credit_hours;

    return {
      ...g,
      letter_grade: letterGrade,
      grade_point: gradePoint,
      status: g.score >= 50 ? 'Pass' : 'Fail',
    };
  });

  const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';

  res.json({
    student,
    grades: enrichedGrades,
    summary: {
      gpa: parseFloat(gpa),
      total_credits: totalCredits,
      total_subjects: grades.length,
      passed: enrichedGrades.filter(g => g.status === 'Pass').length,
      failed: enrichedGrades.filter(g => g.status === 'Fail').length,
    },
  });
});

module.exports = router;
