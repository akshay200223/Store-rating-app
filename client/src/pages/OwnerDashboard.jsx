import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { getMyStore, getStoreRatings, changePassword } from '../services/api'

export default function OwnerDashboard() {
  const [store,   setStore]   = useState(null)
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  // password change
  const [showPwForm, setShowPwForm] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', password: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' })

  // sorting
  const [sortConfig, setSortConfig] = useState({ key: 'user_name', direction: 'asc' })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storeRes, ratingsRes] = await Promise.all([getMyStore(), getStoreRatings()])
        setStore(storeRes.data)
        setRatings(ratingsRes.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load store data.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const avgRating = ratings.length
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : 'N/A'

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwMsg({ type: '', text: '' })

    if (pwForm.password !== pwForm.confirm) {
      setPwMsg({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    if (pwForm.password.length < 8 || pwForm.password.length > 16) {
      setPwMsg({ type: 'error', text: 'Password must be 8-16 characters.' })
      return
    }

    try {
      await changePassword({ currentPassword: pwForm.currentPassword, password: pwForm.password })
      setPwMsg({ type: 'success', text: 'Password updated!' })
      setPwForm({ currentPassword: '', password: '', confirm: '' })
      setTimeout(() => setShowPwForm(false), 1200)
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update password.' })
    }
  }

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const sortedRatings = [...ratings].sort((a, b) => {
    let aVal = a[sortConfig.key]
    let bVal = b[sortConfig.key]
    if (typeof aVal === 'string') aVal = aVal.toLowerCase()
    if (typeof bVal === 'string') bVal = bVal.toLowerCase()
    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const SortIcon = ({ field }) => {
    if (sortConfig.key !== field) return <span style={{ opacity: 0.3 }}> ↕</span>
    return <span> {sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        {loading && <p style={{ color: 'var(--clr-muted)' }}>Loading…</p>}
        {error   && <p className="error-msg">{error}</p>}

        {!loading && store && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div className="card" style={styles.storeCard}>
                <div>
                  <h1 style={styles.storeName}>{store.name}</h1>
                  <p style={styles.address}>📍 {store.address}</p>
                </div>
                <div style={styles.ratingBadge}>
                  <span style={styles.bigStar}>⭐</span>
                  <span style={styles.avgNum}>{avgRating}</span>
                  <span style={styles.totalRatings}>({ratings.length} {ratings.length === 1 ? 'rating' : 'ratings'})</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={styles.sectionTitle}>Customer Ratings</h2>
              <button className="btn-ghost" onClick={() => setShowPwForm(!showPwForm)}>
                {showPwForm ? 'Cancel' : 'Change Password'}
              </button>
            </div>

            {showPwForm && (
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '.75rem' }}>Change Password</h2>
                <form onSubmit={handleChangePassword} style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'end' }}>
                  <input type="password" placeholder="Current password" value={pwForm.currentPassword}
                    onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required style={{ flex: 1, minWidth: '150px' }} />
                  <input type="password" placeholder="New password (8-16 chars)" value={pwForm.password}
                    onChange={e => setPwForm({...pwForm, password: e.target.value})} required style={{ flex: 1, minWidth: '150px' }} />
                  <input type="password" placeholder="Confirm new password" value={pwForm.confirm}
                    onChange={e => setPwForm({...pwForm, confirm: e.target.value})} required style={{ flex: 1, minWidth: '150px' }} />
                  <button type="submit" className="btn-primary">Update</button>
                </form>
                {pwMsg.text && <p className={pwMsg.type === 'error' ? 'error-msg' : 'success-msg'} style={{ marginTop: '.5rem' }}>{pwMsg.text}</p>}
              </div>
            )}

            {ratings.length === 0 ? (
              <p style={{ color: 'var(--clr-muted)', marginTop: '1rem' }}>No ratings yet.</p>
            ) : (
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>#</th>
                      <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('user_name')}>Customer<SortIcon field="user_name" /></th>
                      <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('user_email')}>Email<SortIcon field="user_email" /></th>
                      <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('rating')}>Rating<SortIcon field="rating" /></th>
                      <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('created_at')}>Date<SortIcon field="created_at" /></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRatings.map((r, i) => (
                      <tr key={r.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                        <td style={styles.td}>{i + 1}</td>
                        <td style={styles.td}>{r.user_name || 'Anonymous'}</td>
                        <td style={styles.td}>{r.user_email || '—'}</td>
                        <td style={styles.td}>
                          <span style={{ color: 'var(--clr-warning)' }}>
                            {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                          </span>
                          <span style={{ marginLeft: '.5rem', color: 'var(--clr-muted)', fontSize: '.85rem' }}>
                            {r.rating}/5
                          </span>
                        </td>
                        <td style={styles.td}>
                          {r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

const styles = {
  storeCard:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', width: '100%' },
  storeName:    { fontSize: '1.8rem', fontWeight: 700, marginBottom: '.4rem' },
  address:      { color: 'var(--clr-muted)', fontSize: '.95rem' },
  ratingBadge:  { display: 'flex', alignItems: 'center', gap: '.5rem', background: 'var(--clr-bg)', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' },
  bigStar:      { fontSize: '1.75rem' },
  avgNum:       { fontSize: '2rem', fontWeight: 700, color: 'var(--clr-warning)' },
  totalRatings: { color: 'var(--clr-muted)', fontSize: '.85rem' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: 600, marginBottom: 0 },
  table:        { width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' },
  th:           { textAlign: 'left', padding: '.75rem 1rem', background: 'var(--clr-border)', color: 'var(--clr-muted)', fontWeight: 600, fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.05em', userSelect: 'none' },
  td:           { padding: '.75rem 1rem', borderBottom: '1px solid var(--clr-border)', verticalAlign: 'middle' },
  rowEven:      { background: 'var(--clr-surface)' },
  rowOdd:       { background: '#161821' },
}
