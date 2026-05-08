import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login           from './pages/Login.jsx'
import Signup          from './pages/Signup.jsx'
import AdminDashboard  from './pages/AdminDashboard.jsx'
import UserDashboard   from './pages/UserDashboard.jsx'
import OwnerDashboard  from './pages/OwnerDashboard.jsx'
import ProtectedRoute  from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"        element={<Navigate to="/login" replace />} />
        <Route path="/login"   element={<Login />} />
        <Route path="/signup"  element={<Signup />} />

        {/* Protected by role */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin"  element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['user']} />}>
          <Route path="/dashboard" element={<UserDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
          <Route path="/owner"  element={<OwnerDashboard />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
