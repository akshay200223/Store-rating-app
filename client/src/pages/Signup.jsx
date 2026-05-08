import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../services/api'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm]     = useState({ name: '', email: '', address: '', password: '' })
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    if (form.name.length < 20) return 'Name must be at least 20 characters.'
    if (form.name.length > 60) return 'Name must be at most 60 characters.'
    if (form.address.length > 400) return 'Address must be at most 400 characters.'
    if (form.password.length < 8 || form.password.length > 16) return 'Password must be 8-16 characters.'
    if (!/[A-Z]/.test(form.password)) return 'Password must contain at least one uppercase letter.'
    if (!/[^a-zA-Z0-9]/.test(form.password)) return 'Password must contain at least one special character.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = validate()
    if (validationError) { setError(validationError); return }

    setError('')
    setLoading(true)
    try {
      await signup(form)
      setSuccess('Account created! Redirecting to login…')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card} className="card">
        <h1 style={styles.title}>⭐ StoreRate</h1>
        <p style={styles.subtitle}>Create your account</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input id="signup-name" type="text" name="name" value={form.name}
              onChange={handleChange} placeholder="Min 20 characters" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input id="signup-email" type="email" name="email" value={form.email}
              onChange={handleChange} placeholder="you@example.com" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Address</label>
            <textarea id="signup-address" name="address" value={form.address}
              onChange={handleChange} placeholder="Your address (max 400 chars)" rows={2}
              style={{ resize: 'vertical' }} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input id="signup-password" type="password" name="password" value={form.password}
              onChange={handleChange} placeholder="8-16 chars, 1 uppercase, 1 special" required />
          </div>

          {error   && <p className="error-msg">{error}</p>}
          {success && <p className="success-msg">{success}</p>}

          <button id="signup-submit" type="submit" className="btn-primary"
            style={{ width: '100%', padding: '.75rem', marginTop: '.5rem' }} disabled={loading}>
            {loading ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  wrapper:  { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' },
  card:     { width: '100%', maxWidth: '440px' },
  title:    { fontSize: '1.8rem', fontWeight: 700, color: 'var(--clr-primary)', textAlign: 'center', marginBottom: '.25rem' },
  subtitle: { color: 'var(--clr-muted)', textAlign: 'center', marginBottom: '1.75rem', fontSize: '.95rem' },
  form:     { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field:    { display: 'flex', flexDirection: 'column', gap: '.4rem' },
  label:    { fontSize: '.85rem', fontWeight: 500, color: 'var(--clr-muted)' },
  footer:   { marginTop: '1.5rem', textAlign: 'center', color: 'var(--clr-muted)', fontSize: '.9rem' },
}
