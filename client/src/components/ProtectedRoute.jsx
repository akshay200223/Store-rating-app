import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

/**
 * Wraps routes that require authentication and a specific role.
 * Reads user info from localStorage (set on login).
 */
export default function ProtectedRoute({ allowedRoles }) {
  const raw  = localStorage.getItem('user')
  const user = raw ? JSON.parse(raw) : null

  if (!user || !user.token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to the correct dashboard for the logged-in role
    const redirectMap = { admin: '/admin', user: '/dashboard', owner: '/owner' }
    return <Navigate to={redirectMap[user.role] || '/login'} replace />
  }

  return <Outlet />
}
