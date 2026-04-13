import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import Subjects from './pages/admin/Subjects';
import Grades from './pages/admin/Grades';
import Results from './pages/admin/Results';
import MyResults from './pages/student/MyResults';
import GPACalculator from './pages/student/GPACalculator';

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />;
  }

  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/student'} /> : <Login />}
      />

      {/* Admin Routes */}
      <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/students" element={<PrivateRoute role="admin"><Students /></PrivateRoute>} />
      <Route path="/admin/subjects" element={<PrivateRoute role="admin"><Subjects /></PrivateRoute>} />
      <Route path="/admin/grades" element={<PrivateRoute role="admin"><Grades /></PrivateRoute>} />
      <Route path="/admin/results" element={<PrivateRoute role="admin"><Results /></PrivateRoute>} />

      {/* Student Routes */}
      <Route path="/student" element={<PrivateRoute role="student"><MyResults /></PrivateRoute>} />
      <Route path="/student/gpa" element={<PrivateRoute role="student"><GPACalculator /></PrivateRoute>} />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
