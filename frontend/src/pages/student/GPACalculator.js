import React, { useState } from 'react';

const gradeOptions = [
  { label: 'A (90-100)', value: 4.0 },
  { label: 'B (80-89)', value: 3.0 },
  { label: 'C (70-79)', value: 2.0 },
  { label: 'D (60-69)', value: 1.0 },
  { label: 'F (0-59)', value: 0.0 },
];

export default function GPACalculator() {
  const [courses, setCourses] = useState([
    { name: '', credits: 3, grade: '' },
    { name: '', credits: 3, grade: '' },
    { name: '', credits: 3, grade: '' },
    { name: '', credits: 3, grade: '' },
  ]);

  const addCourse = () => {
    setCourses([...courses, { name: '', credits: 3, grade: '' }]);
  };

  const removeCourse = (index) => {
    if (courses.length <= 1) return;
    setCourses(courses.filter((_, i) => i !== index));
  };

  const updateCourse = (index, field, value) => {
    const updated = [...courses];
    updated[index] = { ...updated[index], [field]: value };
    setCourses(updated);
  };

  const calculateGPA = () => {
    let totalPoints = 0;
    let totalCredits = 0;

    courses.forEach((course) => {
      if (course.grade !== '' && course.credits > 0) {
        totalPoints += parseFloat(course.grade) * parseInt(course.credits);
        totalCredits += parseInt(course.credits);
      }
    });

    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  };

  const getFilledCourses = () => courses.filter(c => c.grade !== '');
  const gpa = calculateGPA();
  const totalCredits = getFilledCourses().reduce((sum, c) => sum + parseInt(c.credits || 0), 0);

  const getGPAStatus = (gpa) => {
    const g = parseFloat(gpa);
    if (g >= 3.5) return { label: 'Excellent', color: 'text-emerald-600' };
    if (g >= 3.0) return { label: 'Good', color: 'text-blue-600' };
    if (g >= 2.0) return { label: 'Average', color: 'text-amber-600' };
    if (g >= 1.0) return { label: 'Below Average', color: 'text-orange-600' };
    return { label: 'Failing', color: 'text-red-600' };
  };

  const status = getGPAStatus(gpa);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* GPA Display */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Calculated GPA</h3>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-5xl font-bold text-gray-900">{gpa}</span>
              <span className="text-4xl text-gray-300">/</span>
              <span className="text-2xl text-gray-400">4.00</span>
            </div>
            <p className={`text-sm font-medium mt-2 ${status.color}`}>{status.label}</p>
          </div>
          <div className="text-right space-y-2">
            <div className="px-4 py-2 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Courses</p>
              <p className="text-lg font-semibold text-gray-900">{getFilledCourses().length}</p>
            </div>
            <div className="px-4 py-2 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Credits</p>
              <p className="text-lg font-semibold text-gray-900">{totalCredits}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Course Entries */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Course Grades</h3>
          <button
            onClick={addCourse}
            className="inline-flex items-center gap-1.5 text-blue-600 text-sm font-medium hover:text-blue-700"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Course
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {courses.map((course, index) => (
            <div key={index} className="px-5 py-3 flex items-center gap-3">
              <span className="text-xs text-gray-400 w-6">{index + 1}</span>
              <input
                type="text"
                placeholder="Course name (optional)"
                value={course.name}
                onChange={(e) => updateCourse(index, 'name', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={course.credits}
                onChange={(e) => updateCourse(index, 'credits', e.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1, 2, 3, 4, 5, 6].map((c) => (
                  <option key={c} value={c}>{c} cr</option>
                ))}
              </select>
              <select
                value={course.grade}
                onChange={(e) => updateCourse(index, 'grade', e.target.value)}
                className="w-36 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Grade...</option>
                {gradeOptions.map((g) => (
                  <option key={g.label} value={g.value}>{g.label}</option>
                ))}
              </select>
              <button
                onClick={() => removeCourse(index)}
                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                title="Remove"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Grade Scale Reference */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Grade Scale Reference</h3>
        <div className="grid grid-cols-5 gap-3">
          {[
            { grade: 'A', range: '90-100', points: '4.0', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            { grade: 'B', range: '80-89', points: '3.0', color: 'bg-blue-50 text-blue-700 border-blue-200' },
            { grade: 'C', range: '70-79', points: '2.0', color: 'bg-amber-50 text-amber-700 border-amber-200' },
            { grade: 'D', range: '60-69', points: '1.0', color: 'bg-orange-50 text-orange-700 border-orange-200' },
            { grade: 'F', range: '0-59', points: '0.0', color: 'bg-red-50 text-red-700 border-red-200' },
          ].map((item) => (
            <div key={item.grade} className={`text-center p-3 rounded-lg border ${item.color}`}>
              <p className="text-lg font-bold">{item.grade}</p>
              <p className="text-xs mt-0.5">{item.range}</p>
              <p className="text-xs font-semibold mt-1">{item.points} pts</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
