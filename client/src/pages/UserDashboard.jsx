import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { getStores, submitRating, updateRating, changePassword } from '../services/api'

export default function UserDashboard() {
  const [stores,  setStores]  = useState([])
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  const [modal,   setModal]   = useState(null)
  const [star,    setStar]    = useState(0)
  const [hover,   setHover]   = useState(0)
  const [msg,     setMsg]     = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  // password change
  const [showPwForm, setShowPwForm] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', password: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' })

  // sorting
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' })

  useEffect(() => { fetchStores() }, [])

  const fetchStores = async (q = '') => {
    setLoading(true)
    try {
      const { data } = await getStores(q ? { search: q } : {})
      setStores(data)
    } catch { setError('Failed to load stores.') }
    finally  { setLoading(false) }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchStores(search)
  }

  const openModal = (store) => {
    setStar(store.user_rating || 0)
    setHover(0)
    setMsg({ type: '', text: '' })
    setModal(store)
  }

  const handleSubmitRating = async () => {
    if (!star) { setMsg({ type: 'error', text: 'Please select a star rating.' }); return }
    setSubmitting(true)
    try {
      if (modal.user_rating) {
        await updateRating(modal.user_rating_id, { rating: star })
      } else {
        await submitRating({ storeId: modal.id, rating: star })
      }
      setMsg({ type: 'success', text: 'Rating submitted!' })
      setTimeout(() => { setModal(null); fetchStores(search) }, 800)
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to submit rating.' })
    } finally {
      setSubmitting(false)
    }
  }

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

  const sortedStores = [...stores].sort((a, b) => {
    let aVal = a[sortConfig.key]
    let bVal = b[sortConfig.key]
    if (typeof aVal === 'string') aVal = aVal.toLowerCase()
    if (typeof bVal === 'string') bVal = bVal.toLowerCase()
    if (aVal == null) aVal = ''
    if (bVal == null) bVal = ''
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={styles.h1}>Browse Stores</h1>
            <p style={styles.sub}>Search stores and leave your rating</p>
          </div>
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

        <form onSubmit={handleSearch} style={styles.searchRow}>
          <input
            id="store-search"
            type="text"
            placeholder="Search by name or address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <button id="search-submit" type="submit" className="btn-primary">Search</button>
          {search && (
            <button type="button" className="btn-ghost" onClick={() => { setSearch(''); fetchStores() }}>
              Clear
            </button>
          )}
        </form>

        <div className="card" style={{ marginTop: '1rem', overflowX: 'auto' }}>
          {loading && <p style={{ color: 'var(--clr-muted)' }}>Loading stores…</p>}
          {error   && <p className="error-msg">{error}</p>}
          {!loading && stores.length === 0 && <p style={{ color: 'var(--clr-muted)' }}>No stores found.</p>}
          {!loading && stores.length > 0 && (
            <table style={styles.table}>
              <thead><tr>
                <th style={styles.th}>#</th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('name')}>Store Name<SortIcon field="name" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('address')}>Address<SortIcon field="address" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('avg_rating')}>Overall Rating<SortIcon field="avg_rating" /></th>
                <th style={styles.th}>Your Rating</th>
                <th style={styles.th}>Action</th>
              </tr></thead>
              <tbody>
                {sortedStores.map((s, i) => (
                  <tr key={s.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={styles.td}>{i+1}</td>
                    <td style={styles.td}>{s.name}</td>
                    <td style={styles.td}>{s.address || '—'}</td>
                    <td style={styles.td}>
                      <span style={{ color: 'var(--clr-warning)' }}>
                        {'★'.repeat(Math.round(parseFloat(s.avg_rating) || 0))}
                        {'☆'.repeat(5 - Math.round(parseFloat(s.avg_rating) || 0))}
                      </span>
                      <span style={{ marginLeft: '.4rem', color: 'var(--clr-muted)', fontSize: '.8rem' }}>
                        {parseFloat(s.avg_rating || 0).toFixed(1)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {s.user_rating ? (
                        <span style={{ color: 'var(--clr-warning)' }}>
                          {'★'.repeat(s.user_rating)}{'☆'.repeat(5 - s.user_rating)}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--clr-muted)', fontSize: '.85rem' }}>Not rated</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <button className="btn-primary" onClick={() => openModal(s)}>
                        {s.user_rating ? 'Modify' : 'Rate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <div style={styles.overlay} onClick={() => setModal(null)}>
          <div style={styles.modalCard} className="card" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: '.5rem' }}>Rate "{modal.name}"</h2>
            <p style={{ color: 'var(--clr-muted)', marginBottom: '1.25rem', fontSize: '.9rem' }}>
              {modal.address}
            </p>

            <div style={styles.stars}>
              {[1, 2, 3, 4, 5].map(n => (
                <span
                  key={n}
                  id={`star-${n}`}
                  style={{ ...styles.star, color: n <= (hover || star) ? 'var(--clr-warning)' : 'var(--clr-border)' }}
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setStar(n)}
                >★</span>
              ))}
            </div>
            <p style={{ color: 'var(--clr-muted)', fontSize: '.85rem', marginBottom: '1rem' }}>
              {star ? `You selected ${star} star${star > 1 ? 's' : ''}` : 'Click a star to rate'}
            </p>

            {msg.text && <p className={msg.type === 'error' ? 'error-msg' : 'success-msg'} style={{ marginBottom: '.75rem' }}>{msg.text}</p>}

            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button id="submit-rating" className="btn-primary" onClick={handleSubmitRating} disabled={submitting}>
                {submitting ? 'Submitting…' : modal.user_rating ? 'Update Rating' : 'Submit Rating'}
              </button>
              <button className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const styles = {
  h1:        { fontSize: '1.6rem', fontWeight: 700, marginBottom: '.25rem' },
  sub:       { color: 'var(--clr-muted)', marginBottom: 0, fontSize: '.9rem' },
  searchRow: { display: 'flex', gap: '.75rem', alignItems: 'center' },
  table:     { width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' },
  th:        { textAlign: 'left', padding: '.75rem 1rem', background: 'var(--clr-border)', color: 'var(--clr-muted)', fontWeight: 600, fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.05em', userSelect: 'none' },
  td:        { padding: '.75rem 1rem', borderBottom: '1px solid var(--clr-border)', verticalAlign: 'middle' },
  rowEven:   { background: 'var(--clr-surface)' },
  rowOdd:    { background: '#161821' },
  overlay:   { position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modalCard: { width: '100%', maxWidth: '440px' },
  stars:     { display: 'flex', gap: '.35rem', marginBottom: '.5rem' },
  star:      { fontSize: '2.5rem', cursor: 'pointer', transition: 'color .15s', userSelect: 'none' },
}
