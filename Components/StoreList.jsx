import React, { useState } from 'react';
import { apiUrl } from '../App';

export default function StoreList({ stores, refresh, select, selectedId }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addStore = async () => {
    if (!name.trim()) { setError('Enter a store name.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(apiUrl('stores'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to add store'); return; }
      setName('');
      refresh();
    } catch (e) {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  const deleteStore = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this store and all its items?')) return;
    await fetch(apiUrl(`stores/${id}`), { method: 'DELETE' });
    refresh();
  };

  const handleKey = (e) => { if (e.key === 'Enter') addStore(); };

  return (
    <>
      <div className="input-row">
        <input
          type="text"
          placeholder="New store name…"
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          onKeyDown={handleKey}
        />
        <button className="btn btn-primary" onClick={addStore} disabled={loading}>
          {loading ? '…' : 'Add'}
        </button>
      </div>
      {error && <p style={{ color: 'var(--danger)', fontSize: '.8rem', marginBottom: 8 }}>{error}</p>}

      <hr className="divider" />

      {stores.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>No stores yet. Add one above!</p>
      ) : (
        <ul className="store-list">
          {stores.map(s => (
            <li
              key={s.id}
              className={`store-item ${selectedId === s.id ? 'active' : ''}`}
              onClick={() => select(s)}
            >
              <span className="store-item-name">{s.name}</span>
              <button
                className="btn btn-icon store-delete-btn"
                title="Delete store"
                onClick={(e) => deleteStore(e, s.id)}
              >🗑</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}