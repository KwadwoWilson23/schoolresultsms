const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),

  // Dashboard
  getAdminDashboard: () => request('/dashboard/admin'),

  // Students
  getStudents: (search = '') => request(`/students?search=${encodeURIComponent(search)}`),
  getStudent: (id) => request(`/students/${id}`),
  createStudent: (data) => request('/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id, data) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),

  // Subjects
  getSubjects: () => request('/subjects'),
  createSubject: (data) => request('/subjects', { method: 'POST', body: JSON.stringify(data) }),
  updateSubject: (id, data) => request(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSubject: (id) => request(`/subjects/${id}`, { method: 'DELETE' }),

  // Grades
  getStudentGrades: (studentId) => request(`/grades/student/${studentId}`),
  saveGrade: (data) => request('/grades', { method: 'POST', body: JSON.stringify(data) }),
  saveGradesBulk: (grades) => request('/grades/bulk', { method: 'POST', body: JSON.stringify({ grades }) }),
  deleteGrade: (id) => request(`/grades/${id}`, { method: 'DELETE' }),
  getResultSheet: (studentId) => request(`/grades/result-sheet/${studentId}`),
};
