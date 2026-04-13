const express = require('express');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin dashboard stats
router.get('/admin', authenticateToken, requireAdmin, (req, res) => {
  const totalStudents = db.prepare('SELECT COUNT(*) as count FROM students').get().count;
  const totalSubjects = db.prepare('SELECT COUNT(*) as count FROM subjects').get().count;
  const totalGrades = db.prepare('SELECT COUNT(*) as count FROM grades').get().count;

  const avgScore = db.prepare('SELECT AVG(score) as avg FROM grades').get().avg || 0;

  const classDistribution = db.prepare(`
    SELECT class, COUNT(*) as count FROM students WHERE class IS NOT NULL GROUP BY class ORDER BY class
  `).all();

  const recentStudents = db.prepare(`
    SELECT * FROM students ORDER BY created_at DESC LIMIT 5
  `).all();

  const gradeDistribution = db.prepare(`
    SELECT
      CASE
        WHEN score >= 90 THEN 'A'
        WHEN score >= 80 THEN 'B'
        WHEN score >= 70 THEN 'C'
        WHEN score >= 60 THEN 'D'
        ELSE 'F'
      END as grade,
      COUNT(*) as count
    FROM grades
    GROUP BY grade
    ORDER BY grade
  `).all();

  res.json({
    totalStudents,
    totalSubjects,
    totalGrades,
    avgScore: parseFloat(avgScore.toFixed(1)),
    classDistribution,
    recentStudents,
    gradeDistribution,
  });
});

module.exports = router;
