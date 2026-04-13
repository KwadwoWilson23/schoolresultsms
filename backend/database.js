const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, 'school.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    student_id TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    date_of_birth TEXT,
    class TEXT,
    enrollment_year INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    credit_hours INTEGER DEFAULT 3,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    score REAL NOT NULL CHECK(score >= 0 AND score <= 100),
    semester TEXT,
    academic_year TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, subject_id, semester, academic_year),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
  );
`);

// Seed default admin
const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run('admin', hash, 'admin');
}

// Seed sample data
const studentCount = db.prepare('SELECT COUNT(*) as count FROM students').get().count;
if (studentCount === 0) {
  const sampleStudents = [
    { sid: 'STU001', first: 'John', last: 'Doe', email: 'john@school.edu', dob: '2002-05-15', class: 'CS-400', year: 2022 },
    { sid: 'STU002', first: 'Jane', last: 'Smith', email: 'jane@school.edu', dob: '2003-01-20', class: 'CS-400', year: 2022 },
    { sid: 'STU003', first: 'Michael', last: 'Johnson', email: 'michael@school.edu', dob: '2002-11-08', class: 'CS-300', year: 2023 },
    { sid: 'STU004', first: 'Emily', last: 'Brown', email: 'emily@school.edu', dob: '2003-07-12', class: 'CS-300', year: 2023 },
    { sid: 'STU005', first: 'David', last: 'Wilson', email: 'david@school.edu', dob: '2002-03-25', class: 'CS-200', year: 2024 },
  ];

  const sampleSubjects = [
    { name: 'Mathematics', code: 'MATH101', credits: 4 },
    { name: 'English Language', code: 'ENG101', credits: 3 },
    { name: 'Computer Science', code: 'CS101', credits: 4 },
    { name: 'Physics', code: 'PHY101', credits: 3 },
    { name: 'Chemistry', code: 'CHE101', credits: 3 },
    { name: 'History', code: 'HIS101', credits: 2 },
  ];

  const insertUser = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
  const insertStudent = db.prepare('INSERT INTO students (user_id, student_id, first_name, last_name, email, date_of_birth, class, enrollment_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const insertSubject = db.prepare('INSERT INTO subjects (name, code, credit_hours) VALUES (?, ?, ?)');
  const insertGrade = db.prepare('INSERT INTO grades (student_id, subject_id, score, semester, academic_year) VALUES (?, ?, ?, ?, ?)');

  const transaction = db.transaction(() => {
    for (const s of sampleStudents) {
      const hash = bcrypt.hashSync(s.sid.toLowerCase(), 10);
      const userResult = insertUser.run(s.sid.toLowerCase(), hash, 'student');
      insertStudent.run(userResult.lastInsertRowid, s.sid, s.first, s.last, s.email, s.dob, s.class, s.year);
    }

    for (const sub of sampleSubjects) {
      insertSubject.run(sub.name, sub.code, sub.credits);
    }

    // Add sample grades
    const scores = [85, 72, 90, 68, 95, 78, 88, 65, 92, 74, 81, 70, 93, 87, 76, 69, 84, 91, 77, 82, 73, 86, 79, 94, 67, 88, 71, 96, 80, 75];
    let scoreIdx = 0;
    for (let studentDbId = 1; studentDbId <= 5; studentDbId++) {
      for (let subjectId = 1; subjectId <= 6; subjectId++) {
        insertGrade.run(studentDbId, subjectId, scores[scoreIdx % scores.length], 'Fall', '2024-2025');
        scoreIdx++;
      }
    }
  });

  transaction();
}

module.exports = db;
