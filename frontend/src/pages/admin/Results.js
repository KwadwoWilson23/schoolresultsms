import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../api';

export default function Results() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [resultSheet, setResultSheet] = useState(null);
  const [loading, setLoading] = useState(false);
  const printRef = useRef();

  useEffect(() => {
    api.getStudents().then(setStudents).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedStudent) { setResultSheet(null); return; }
    setLoading(true);
    api.getResultSheet(selectedStudent)
      .then(setResultSheet)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedStudent]);

  const handlePrint = () => {
    const content = printRef.current;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Result Sheet - ${resultSheet.student.first_name} ${resultSheet.student.last_name}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1a1a1a; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1a1a1a; padding-bottom: 20px; }
            .header h1 { font-size: 22px; margin-bottom: 4px; }
            .header p { font-size: 13px; color: #666; }
            .student-info { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 24px; font-size: 13px; }
            .student-info div { display: flex; gap: 8px; }
            .student-info .label { font-weight: 600; color: #555; min-width: 120px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
            th { background: #f5f5f5; padding: 10px 12px; text-align: left; border: 1px solid #ddd; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
            td { padding: 8px 12px; border: 1px solid #ddd; }
            .pass { color: #16a34a; font-weight: 600; }
            .fail { color: #dc2626; font-weight: 600; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 30px; }
            .summary-item { text-align: center; padding: 12px; border: 1px solid #ddd; border-radius: 6px; }
            .summary-item .value { font-size: 24px; font-weight: 700; }
            .summary-item .label { font-size: 11px; color: #666; text-transform: uppercase; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 11px; color: #999; }
            .grade-badge { font-weight: 700; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          ${content.innerHTML}
          <div class="footer">
            <p>This is a computer-generated document. Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 250);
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
      {/* Student Selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Student</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a student...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name} ({s.student_id})
                </option>
              ))}
            </select>
          </div>
          {resultSheet && (
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-gray-800 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
              </svg>
              Print / Download PDF
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center h-32 text-gray-500">Loading result sheet...</div>
      )}

      {resultSheet && !loading && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div ref={printRef}>
            {/* Header */}
            <div className="header text-center p-6 border-b border-gray-200">
              <h1 className="text-xl font-bold text-gray-900">School Result Management System</h1>
              <p className="text-sm text-gray-500 mt-1">Official Academic Result Sheet</p>
            </div>

            {/* Student Info */}
            <div className="p-6">
              <div className="student-info grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-sm">
                <div className="flex gap-2">
                  <span className="label font-semibold text-gray-500 w-32">Student Name:</span>
                  <span className="text-gray-900 font-medium">{resultSheet.student.first_name} {resultSheet.student.last_name}</span>
                </div>
                <div className="flex gap-2">
                  <span className="label font-semibold text-gray-500 w-32">Student ID:</span>
                  <span className="text-gray-900 font-mono">{resultSheet.student.student_id}</span>
                </div>
                <div className="flex gap-2">
                  <span className="label font-semibold text-gray-500 w-32">Class:</span>
                  <span className="text-gray-900">{resultSheet.student.class || 'N/A'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="label font-semibold text-gray-500 w-32">Enrollment Year:</span>
                  <span className="text-gray-900">{resultSheet.student.enrollment_year || 'N/A'}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="summary grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                  <p className="value text-2xl font-bold text-blue-700">{resultSheet.summary.gpa}</p>
                  <p className="label text-xs text-gray-500 uppercase mt-1">GPA</p>
                </div>
                <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                  <p className="value text-2xl font-bold text-gray-700">{resultSheet.summary.total_credits}</p>
                  <p className="label text-xs text-gray-500 uppercase mt-1">Total Credits</p>
                </div>
                <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                  <p className="value text-2xl font-bold text-emerald-600">{resultSheet.summary.passed}</p>
                  <p className="label text-xs text-gray-500 uppercase mt-1">Passed</p>
                </div>
                <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                  <p className="value text-2xl font-bold text-red-600">{resultSheet.summary.failed}</p>
                  <p className="label text-xs text-gray-500 uppercase mt-1">Failed</p>
                </div>
              </div>

              {/* Grades Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-y border-gray-200">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Subject</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Code</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Credits</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Grade</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Points</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Semester</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {resultSheet.grades.map((grade, idx) => (
                      <tr key={grade.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{grade.subject_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-500 font-mono">{grade.subject_code}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{grade.credit_hours}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">{grade.score}</td>
                        <td className="px-4 py-3">
                          <span className={`grade-badge inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${getGradeColor(grade.score)}`}>
                            {grade.letter_grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">{grade.grade_point.toFixed(1)}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{grade.semester} {grade.academic_year}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold ${grade.status === 'Pass' ? 'pass text-emerald-600' : 'fail text-red-600'}`}>
                            {grade.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {resultSheet.grades.length === 0 && (
                <p className="text-center text-sm text-gray-500 py-8">No grades recorded for this student.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
