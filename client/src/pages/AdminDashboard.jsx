import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { getAllUsers, getAllStores, getAllRatings, createStore, deleteUser, deleteStore } from '../services/api'
import API from '../services/api'

const TABS = ['Users', 'Stores', 'Ratings']

export default function AdminDashboard() {
  const [tab,    setTab]    = useState('Users')
  const [users,  setUsers]  = useState([])
  const [stores, setStores] = useState([])
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  const [showStoreForm, setShowStoreForm] = useState(false)
  const [showUserForm, setShowUserForm] = useState(false)
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', owner_id: '' })
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'user' })
  const [formMsg, setFormMsg] = useState({ type: '', text: '' })

  // filters
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' })

  // sorting
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' })

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [u, s, r] = await Promise.all([getAllUsers(), getAllStores(), getAllRatings()])
      setUsers(u.data)
      setStores(s.data)
      setRatings(r.data)
    } catch { setError('Failed to load data.') }
    finally  { setLoading(false) }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try { await deleteUser(id); setUsers(users.filter(u => u.id !== id)) }
    catch { alert('Failed to delete user.') }
  }

  const handleDeleteStore = async (id) => {
    if (!window.confirm('Delete this store?')) return
    try { await deleteStore(id); setStores(stores.filter(s => s.id !== id)) }
    catch { alert('Failed to delete store.') }
  }

  const handleCreateStore = async (e) => {
    e.preventDefault()
    setFormMsg({ type: '', text: '' })
    try {
      const { data } = await createStore(newStore)
      setStores([...stores, data])
      setNewStore({ name: '', email: '', address: '', owner_id: '' })
      setFormMsg({ type: 'success', text: 'Store created!' })
      setShowStoreForm(false)
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create store.' })
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setFormMsg({ type: '', text: '' })
    try {
      const { data } = await API.post('/admin/users', newUser)
      setUsers([...users, data])
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' })
      setFormMsg({ type: 'success', text: 'User created!' })
      setShowUserForm(false)
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create user.' })
    }
  }

  // Sorting helper
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const sortData = (data) => {
    const sorted = [...data].sort((a, b) => {
      let aVal = a[sortConfig.key]
      let bVal = b[sortConfig.key]
      if (typeof aVal === 'string') aVal = aVal.toLowerCase()
      if (typeof bVal === 'string') bVal = bVal.toLowerCase()
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
    return sorted
  }

  const SortIcon = ({ field }) => {
    if (sortConfig.key !== field) return <span style={{ opacity: 0.3 }}> ↕</span>
    return <span> {sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
  }

  // Filtering
  const filteredUsers = users.filter(u => {
    if (filters.name && !u.name.toLowerCase().includes(filters.name.toLowerCase())) return false
    if (filters.email && !u.email.toLowerCase().includes(filters.email.toLowerCase())) return false
    if (filters.address && !(u.address || '').toLowerCase().includes(filters.address.toLowerCase())) return false
    if (filters.role && u.role !== filters.role) return false
    return true
  })

  const filteredStores = stores.filter(s => {
    if (filters.name && !s.name.toLowerCase().includes(filters.name.toLowerCase())) return false
    if (filters.email && !(s.email || '').toLowerCase().includes(filters.email.toLowerCase())) return false
    if (filters.address && !(s.address || '').toLowerCase().includes(filters.address.toLowerCase())) return false
    return true
  })

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })
  const clearFilters = () => setFilters({ name: '', email: '', address: '', role: '' })

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div style={styles.header}>
          <div>
            <h1 style={styles.h1}>Admin Dashboard</h1>
            <p style={styles.sub}>Manage users, stores and ratings</p>
          </div>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            {tab === 'Users' && (
              <button className="btn-primary" onClick={() => { setShowUserForm(!showUserForm); setShowStoreForm(false) }}>
                {showUserForm ? 'Cancel' : '+ Add User'}
              </button>
            )}
            {tab === 'Stores' && (
              <button className="btn-primary" onClick={() => { setShowStoreForm(!showStoreForm); setShowUserForm(false) }}>
                {showStoreForm ? 'Cancel' : '+ Add Store'}
              </button>
            )}
          </div>
        </div>

        { }
        <div style={styles.statsRow}>
          {[
            { label: 'Total Users',   value: users.length,   color: 'var(--clr-primary)' },
            { label: 'Total Stores',  value: stores.length,  color: 'var(--clr-success)' },
            { label: 'Total Ratings', value: ratings.length, color: 'var(--clr-warning)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ color: 'var(--clr-muted)', fontSize: '.85rem', marginTop: '.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>

        { }
        {showUserForm && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Add New User</h2>
            <form onSubmit={handleCreateUser} style={styles.formGrid}>
              <input name="name" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Full Name (20-60 chars)" required />
              <input name="email" type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="Email" required />
              <input name="password" type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="Password" required />
              <input name="address" value={newUser.address} onChange={e => setNewUser({...newUser, address: e.target.value})} placeholder="Address" />
              <select name="role" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
                <option value="owner">Store Owner</option>
              </select>
              <button type="submit" className="btn-primary">Create</button>
            </form>
            {formMsg.text && <p className={formMsg.type === 'error' ? 'error-msg' : 'success-msg'} style={{ marginTop: '.5rem' }}>{formMsg.text}</p>}
          </div>
        )}

        { }
        {showStoreForm && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Add New Store</h2>
            <form onSubmit={handleCreateStore} style={styles.formGrid}>
              <input name="name" value={newStore.name} onChange={e => setNewStore({...newStore, name: e.target.value})} placeholder="Store name (20-60 chars)" required />
              <input name="email" type="email" value={newStore.email} onChange={e => setNewStore({...newStore, email: e.target.value})} placeholder="Store email" required />
              <input name="address" value={newStore.address} onChange={e => setNewStore({...newStore, address: e.target.value})} placeholder="Store address" required />
              <select value={newStore.owner_id} onChange={e => setNewStore({...newStore, owner_id: e.target.value})} required>
                <option value="">— Select Owner —</option>
                {users.filter(u => u.role === 'owner').map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
              <button type="submit" className="btn-primary">Create</button>
            </form>
            {formMsg.text && <p className={formMsg.type === 'error' ? 'error-msg' : 'success-msg'} style={{ marginTop: '.5rem' }}>{formMsg.text}</p>}
          </div>
        )}

        { }
        {(tab === 'Users' || tab === 'Stores') && (
          <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
            <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ color: 'var(--clr-muted)', fontWeight: 600, fontSize: '.85rem' }}>Filters:</span>
              <input name="name" value={filters.name} onChange={handleFilterChange} placeholder="Name" style={{ maxWidth: '160px' }} />
              <input name="email" value={filters.email} onChange={handleFilterChange} placeholder="Email" style={{ maxWidth: '180px' }} />
              <input name="address" value={filters.address} onChange={handleFilterChange} placeholder="Address" style={{ maxWidth: '180px' }} />
              {tab === 'Users' && (
                <select name="role" value={filters.role} onChange={handleFilterChange} style={{ maxWidth: '130px' }}>
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                  <option value="owner">Owner</option>
                </select>
              )}
              <button className="btn-ghost" onClick={clearFilters} style={{ fontSize: '.8rem' }}>Clear</button>
            </div>
          </div>
        )}

        { }
        <div style={styles.tabs}>
          {TABS.map(t => (
            <button key={t} id={`tab-${t.toLowerCase()}`}
              onClick={() => { setTab(t); clearFilters() }}
              style={{ ...styles.tabBtn, ...(tab === t ? styles.tabActive : {}) }}>
              {t}
            </button>
          ))}
        </div>

        <div className="card" style={{ marginTop: '1rem', overflowX: 'auto' }}>
          {loading && <p style={{ color: 'var(--clr-muted)' }}>Loading…</p>}
          {error   && <p className="error-msg">{error}</p>}

          {!loading && tab === 'Users' && (
            <table style={styles.table}>
              <thead><tr>
                <th style={styles.th}>#</th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('name')}>Name<SortIcon field="name" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('email')}>Email<SortIcon field="email" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('address')}>Address<SortIcon field="address" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('role')}>Role<SortIcon field="role" /></th>
                <th style={styles.th}>Actions</th>
              </tr></thead>
              <tbody>
                {sortData(filteredUsers).map((u, i) => (
                  <tr key={u.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={styles.td}>{i+1}</td>
                    <td style={styles.td}>{u.name}</td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={styles.td}>{u.address || '—'}</td>
                    <td style={styles.td}><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td style={styles.td}>
                      <button className="btn-danger" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && <tr><td colSpan="6" style={{...styles.td, textAlign:'center', color:'var(--clr-muted)'}}>No users match filters</td></tr>}
              </tbody>
            </table>
          )}

          {!loading && tab === 'Stores' && (
            <table style={styles.table}>
              <thead><tr>
                <th style={styles.th}>#</th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('name')}>Name<SortIcon field="name" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('email')}>Email<SortIcon field="email" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('address')}>Address<SortIcon field="address" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('avg_rating')}>Rating<SortIcon field="avg_rating" /></th>
                <th style={styles.th}>Actions</th>
              </tr></thead>
              <tbody>
                {sortData(filteredStores).map((s, i) => (
                  <tr key={s.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={styles.td}>{i+1}</td>
                    <td style={styles.td}>{s.name}</td>
                    <td style={styles.td}>{s.email || '—'}</td>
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
                      <button className="btn-danger" onClick={() => handleDeleteStore(s.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {filteredStores.length === 0 && <tr><td colSpan="6" style={{...styles.td, textAlign:'center', color:'var(--clr-muted)'}}>No stores match filters</td></tr>}
              </tbody>
            </table>
          )}

          {!loading && tab === 'Ratings' && (
            <table style={styles.table}>
              <thead><tr>
                <th style={styles.th}>#</th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('user_name')}>User<SortIcon field="user_name" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('store_name')}>Store<SortIcon field="store_name" /></th>
                <th style={{...styles.th, cursor:'pointer'}} onClick={() => handleSort('rating')}>Rating<SortIcon field="rating" /></th>
              </tr></thead>
              <tbody>
                {sortData(ratings).map((r, i) => (
                  <tr key={r.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={styles.td}>{i+1}</td>
                    <td style={styles.td}>{r.user_name}</td>
                    <td style={styles.td}>{r.store_name}</td>
                    <td style={styles.td}>
                      <span style={{ color: 'var(--clr-warning)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}

const styles = {
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' },
  h1:       { fontSize: '1.6rem', fontWeight: 700 },
  sub:      { color: 'var(--clr-muted)', marginTop: '.25rem', fontSize: '.9rem' },
  statsRow: { display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.75rem', alignItems: 'end' },
  tabs:     { display: 'flex', gap: '.5rem' },
  tabBtn:   { background: 'var(--clr-surface)', border: '1px solid var(--clr-border)', color: 'var(--clr-muted)', padding: '.5rem 1.25rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, fontSize: '.85rem', transition: 'var(--transition)' },
  tabActive:{ background: 'var(--clr-primary)', color: '#fff', border: '1px solid var(--clr-primary)' },
  table:    { width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' },
  th:       { textAlign: 'left', padding: '.75rem 1rem', background: 'var(--clr-border)', color: 'var(--clr-muted)', fontWeight: 600, fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.05em', userSelect: 'none' },
  td:       { padding: '.75rem 1rem', borderBottom: '1px solid var(--clr-border)', verticalAlign: 'middle' },
  rowEven:  { background: 'var(--clr-surface)' },
  rowOdd:   { background: '#161821' },
}
