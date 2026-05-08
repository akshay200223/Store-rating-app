import React from 'react'

/**
 * Generic sortable table for displaying stores.
 * Props:
 *   stores  – array of store objects
 *   onRate  – optional callback(store) when user clicks "Rate"
 *   onDelete– optional callback(id) for admin delete
 *   showRating – show average rating column
 */
export default function StoreTable({ stores = [], onRate, onDelete, showRating = true }) {
  if (!stores.length) {
    return <p style={{ color: 'var(--clr-muted)', marginTop: '1rem' }}>No stores found.</p>
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Name</th>
            <th style={styles.th}>Address</th>
            {showRating && <th style={styles.th}>Avg Rating</th>}
            {(onRate || onDelete) && <th style={styles.th}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {stores.map((store, idx) => (
            <tr key={store.id} style={idx % 2 === 0 ? styles.rowEven : styles.rowOdd}>
              <td style={styles.td}>{idx + 1}</td>
              <td style={styles.td}>{store.name}</td>
              <td style={styles.td}>{store.address}</td>
              {showRating && (
                <td style={styles.td}>
                  <StarRating value={store.avgRating} />
                </td>
              )}
              {(onRate || onDelete) && (
                <td style={styles.td}>
                  <div style={{ display: 'flex', gap: '.5rem' }}>
                    {onRate   && <button className="btn-primary" onClick={() => onRate(store)}>Rate</button>}
                    {onDelete && <button className="btn-danger"  onClick={() => onDelete(store.id)}>Delete</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StarRating({ value }) {
  const num = parseFloat(value) || 0
  return (
    <span title={`${num.toFixed(1)} / 5`} style={{ color: 'var(--clr-warning)', fontSize: '1rem' }}>
      {'★'.repeat(Math.round(num))}{'☆'.repeat(5 - Math.round(num))}
      <span style={{ marginLeft: '.4rem', color: 'var(--clr-muted)', fontSize: '.8rem' }}>
        {num.toFixed(1)}
      </span>
    </span>
  )
}

const styles = {
  table:   { width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' },
  th:      { textAlign: 'left', padding: '.75rem 1rem', background: 'var(--clr-border)', color: 'var(--clr-muted)', fontWeight: 600, fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.05em' },
  td:      { padding: '.75rem 1rem', borderBottom: '1px solid var(--clr-border)', verticalAlign: 'middle' },
  rowEven: { background: 'var(--clr-surface)' },
  rowOdd:  { background: '#161821' },
}
