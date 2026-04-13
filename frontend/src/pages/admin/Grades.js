import React, { useState, useEffect } from 'react';
import { api } from '../../api';

export default function Grades() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [grades, setGrades] = useState(null);
  const [semester, setSemester] = useState('Fall');
  const [academicYear, setAcademicYear] = useState('2024-2025');
  const [gradeInputs, setGradeInputs] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.getStudents(), api.getSubjects()])
      .then(([s, sub]) => { setStudents(s); setSubjects(sub); })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedStudent) { setGrades(null); return; }
    api.getStudentGrades(selectedStudent)
      .then((data) => {
        setGrades(data);
        const inputs = {};
        data.grades.forEach((g) => {
          if (g.semester === semester && g.academic_year === academicYear) {
            inputs[g.subject_id] = g.score;
          }
        });
        setGradeInputs(inputs);
      })
      .catch(console.error);
  }, [selectedStudent, semester, academicYear]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const gradesToSave = Object.entries(gradeInputs)
        .filter(([, score]) => score !== '' && score !== undefined)
        .map(([subjectId, score]) => ({
          student_id: parseInt(selectedStudent),
          subject_id: parseInt(subjectId),
          score: parseFloat(score),
          semester,
          academic_year: academicYear,
        }));

      if (gradesToSave.length === 0) {
        setMessage('No grades to save.');
        setSaving(false);
        return;
      }

      await api.saveGradesBulk(gradesToSave);
      setMessage('Grades saved successfully!');
      // Refresh
      const data = await api.getStudentGrades(selectedStudent);
      setGrades(data);
    } catch (err) {
      setMessage('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const getLetterGrade = (score) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  const getGradeColor = (score) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-50';
    if (score >= 80) return 'text-blue-600 bg-blue-50';
    if (score >= 70) return 'text-amber-600 bg-amber-50';
    if (score >= 60) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a student...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name} ({s.student_id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Summer">Summer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="2024-2025">2024-2025</option>
              <option value="2023-2024">2023-2024</option>
              <option value="2025-2026">2025-2026</option>
            </select>
          </div>
        </div>
      </div>

      {selectedStudent && (
        <>
          {/* Grade Entry */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">
                Enter Grades &mdash; {semester} {academicYear}
              </h3>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Grades'}
              </button>
            </div>

            {message && (
              <div className={`mx-5 mt-4 px-4 py-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {message}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Subject</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Code</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Credits</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Score (0-100)</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {subjects.map((subject) => {
                    const score = gradeInputs[subject.id];
                    return (
                      <tr key={subject.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-sm font-medium text-gray-900">{subject.name}</td>
                        <td className="px-5 py-3 text-sm text-gray-500 font-mono">{subject.code}</td>
                        <td className="px-5 py-3 text-sm text-gray-500">{subject.credit_hours}</td>
                        <td className="px-5 py-3">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={score ?? ''}
                            onChange={(e) => setGradeInputs({ ...gradeInputs, [subject.id]: e.target.value })}
                            className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="--"
                          />
                        </td>
                        <td className="px-5 py-3">
                          {score !== '' && score !== undefined && (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${getGradeColor(parseFloat(score))}`}>
                              {getLetterGrade(parseFloat(score))}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Current Grades Summary */}
          {grades && grades.grades.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Current GPA Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-700">{grades.summary.gpa}</p>
                  <p className="text-xs text-blue-600">GPA</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-700">{grades.summary.total_subjects}</p>
                  <p className="text-xs text-gray-500">Subjects</p>
                </div>
                <div className="text-center p-3 bg-emerald-50 rounded-lg">
                  <p className="text-2xl font-bold text-emerald-700">{grades.summary.passed}</p>
                  <p className="text-xs text-emerald-600">Passed</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-700">{grades.summary.failed}</p>
                  <p className="text-xs text-red-600">Failed</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
