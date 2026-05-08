import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate  = useNavigate()
  const raw       = localStorage.getItem('user')
  const user      = raw ? JSON.parse(raw) : null

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/login')
  }

  const dashboardLink = () => {
    if (!user) return '/login'
    return user.role === 'admin' ? '/admin' : user.role === 'owner' ? '/owner' : '/dashboard'
  }

  return (
    <nav style={styles.nav}>
      <Link to={dashboardLink()} style={styles.brand}>
        ⭐ StoreRate
      </Link>
      <div style={styles.right}>
        {user && (
          <>
            <span style={styles.greeting}>Hi, {user.name}</span>
            <span className={`badge badge-${user.role}`}>{user.role}</span>
            <button className="btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '.9rem 2rem',
    background: 'var(--clr-surface)',
    borderBottom: '1px solid var(--clr-border)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--clr-primary)',
    textDecoration: 'none',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  greeting: {
    color: 'var(--clr-muted)',
    fontSize: '.9rem',
  },
}
