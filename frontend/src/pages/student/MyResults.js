import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api';

export default function MyResults() {
  const { user } = useAuth();
  const [resultSheet, setResultSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    if (user?.student?.id) {
      api.getResultSheet(user.student.id)
        .then(setResultSheet)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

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
            .label { font-weight: 600; color: #555; min-width: 120px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
            th { background: #f5f5f5; padding: 10px 12px; text-align: left; border: 1px solid #ddd; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
            td { padding: 8px 12px; border: 1px solid #ddd; }
            .pass { color: #16a34a; font-weight: 600; }
            .fail { color: #dc2626; font-weight: 600; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 30px; }
            .summary-item { text-align: center; padding: 12px; border: 1px solid #ddd; border-radius: 6px; }
            .summary-item .value { font-size: 24px; font-weight: 700; }
            .summary-item .slabel { font-size: 11px; color: #666; text-transform: uppercase; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 11px; color: #999; }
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

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-500">Loading your results...</div>;
  }

  if (!resultSheet) {
    return <div className="flex items-center justify-center h-64 text-gray-500">No results available.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Welcome, {resultSheet.student.first_name}!
          </h2>
          <p className="text-sm text-gray-500">Here is your academic transcript.</p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 bg-gray-800 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-900 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
          </svg>
          Print / Download PDF
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-3xl font-bold text-blue-700">{resultSheet.summary.gpa}</p>
          <p className="text-xs text-gray-500 uppercase mt-1">GPA</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-3xl font-bold text-gray-700">{resultSheet.summary.total_subjects}</p>
          <p className="text-xs text-gray-500 uppercase mt-1">Subjects</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-3xl font-bold text-gray-700">{resultSheet.summary.total_credits}</p>
          <p className="text-xs text-gray-500 uppercase mt-1">Credits</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-3xl font-bold text-emerald-600">{resultSheet.summary.passed}</p>
          <p className="text-xs text-gray-500 uppercase mt-1">Passed</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-3xl font-bold text-red-600">{resultSheet.summary.failed}</p>
          <p className="text-xs text-gray-500 uppercase mt-1">Failed</p>
        </div>
      </div>

      {/* Result Sheet */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div ref={printRef}>
          <div className="header text-center p-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900">School Result Management System</h1>
            <p className="text-sm text-gray-500 mt-1">Official Academic Transcript</p>
          </div>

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
                <span className="label font-semibold text-gray-500 w-32">Email:</span>
                <span className="text-gray-900">{resultSheet.student.email || 'N/A'}</span>
              </div>
            </div>

            <div className="summary grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                <p className="value text-2xl font-bold text-blue-700">{resultSheet.summary.gpa}</p>
                <p className="slabel text-xs text-gray-500 uppercase mt-1">GPA</p>
              </div>
              <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                <p className="value text-2xl font-bold text-gray-700">{resultSheet.summary.total_credits}</p>
                <p className="slabel text-xs text-gray-500 uppercase mt-1">Total Credits</p>
              </div>
              <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                <p className="value text-2xl font-bold text-emerald-600">{resultSheet.summary.passed}</p>
                <p className="slabel text-xs text-gray-500 uppercase mt-1">Passed</p>
              </div>
              <div className="summary-item text-center p-4 border border-gray-200 rounded-lg">
                <p className="value text-2xl font-bold text-red-600">{resultSheet.summary.failed}</p>
                <p className="slabel text-xs text-gray-500 uppercase mt-1">Failed</p>
              </div>
            </div>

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
                    <tr key={grade.id}>
                      <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{grade.subject_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 font-mono">{grade.subject_code}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{grade.credit_hours}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{grade.score}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${getGradeColor(grade.score)}`}>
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
              <p className="text-center text-sm text-gray-500 py-8">No grades recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
