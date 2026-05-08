import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/api'

export default function Login() {
  const navigate       = useNavigate()
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await login(form)
      // Store user info + token
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify({ ...data.user, token: data.token }))

      const redirectMap = { admin: '/admin', user: '/dashboard', owner: '/owner' }
      navigate(redirectMap[data.user.role] || '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card} className="card">
        <h1 style={styles.title}>⭐ StoreRate</h1>
        <p style={styles.subtitle}>Sign in to your account</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button
            id="login-submit"
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '.75rem', marginTop: '.5rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  wrapper:  { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' },
  card:     { width: '100%', maxWidth: '420px' },
  title:    { fontSize: '1.8rem', fontWeight: 700, color: 'var(--clr-primary)', textAlign: 'center', marginBottom: '.25rem' },
  subtitle: { color: 'var(--clr-muted)', textAlign: 'center', marginBottom: '1.75rem', fontSize: '.95rem' },
  form:     { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field:    { display: 'flex', flexDirection: 'column', gap: '.4rem' },
  label:    { fontSize: '.85rem', fontWeight: 500, color: 'var(--clr-muted)' },
  footer:   { marginTop: '1.5rem', textAlign: 'center', color: 'var(--clr-muted)', fontSize: '.9rem' },
}
