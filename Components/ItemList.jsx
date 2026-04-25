import React, { useEffect, useState } from 'react';
import { apiUrl } from '../App';

export default function ItemList({ storeId }) {
  const [items, setItems]     = useState([]);
  const [newItem, setNewItem] = useState({ name: '', quantity: 1 });
  const [editId, setEditId]   = useState(null);
  const [editData, setEditData] = useState({});
  const [error, setError]     = useState('');

  const fetchItems = async () => {
    try {
      const res = await fetch(apiUrl(`stores/${storeId}/items`));
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    setItems([]);
    setEditId(null);
    fetchItems();
  }, [storeId]);

  // Add new item
  const addItem = async () => {
    if (!newItem.name.trim()) { setError('Enter an item name.'); return; }
    setError('');
    const res = await fetch(apiUrl(`stores/${storeId}/items`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newItem.name.trim(), quantity: parseInt(newItem.quantity) || 1 })
    });
    if (res.ok) {
      setNewItem({ name: '', quantity: 1 });
      fetchItems();
    }
  };

  // Toggle checked
  const toggle = async (item) => {
    await fetch(apiUrl(`items/${item.id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, checked: item.checked == 1 ? 0 : 1 })
    });
    fetchItems();
  };

  // Delete item
  const remove = async (id) => {
    await fetch(apiUrl(`items/${id}`), { method: 'DELETE' });
    fetchItems();
  };

  // Start editing
  const startEdit = (item) => {
    setEditId(item.id);
    setEditData({ name: item.name, quantity: item.quantity });
  };

  // Save edit
  const saveEdit = async (item) => {
    if (!editData.name.trim()) return;
    await fetch(apiUrl(`items/${item.id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, name: editData.name.trim(), quantity: parseInt(editData.quantity) || 1 })
    });
    setEditId(null);
    fetchItems();
  };

  const handleKey = (e) => { if (e.key === 'Enter') addItem(); };

  const unchecked = items.filter(i => i.checked == 0);
  const checked   = items.filter(i => i.checked == 1);

  const renderItem = (item) => (
    <li key={item.id} className={`item-row ${item.checked == 1 ? 'checked' : ''}`}>
      {/* Check circle */}
      <div className="item-check" onClick={() => toggle(item)}>
        {item.checked == 1 ? '✓' : ''}
      </div>

      {editId === item.id ? (
        /* Inline edit mode */
        <div className="item-edit-row">
          <input
            type="text"
            value={editData.name}
            onChange={e => setEditData({ ...editData, name: e.target.value })}
            onKeyDown={e => { if (e.key === 'Enter') saveEdit(item); if (e.key === 'Escape') setEditId(null); }}
            autoFocus
          />
          <input
            type="number"
            min="1"
            value={editData.quantity}
            onChange={e => setEditData({ ...editData, quantity: e.target.value })}
          />
          <button className="btn btn-save" onClick={() => saveEdit(item)}>Save</button>
          <button className="btn btn-cancel" onClick={() => setEditId(null)}>✕</button>
        </div>
      ) : (
        /* Normal view */
        <>
          <div className="item-info">
            <div className="item-name" onClick={() => startEdit(item)}>{item.name}</div>
            <div className="item-qty">qty: {item.quantity}</div>
          </div>
          <div className="item-actions">
            <button className="btn btn-icon" title="Edit" onClick={() => startEdit(item)}>✏️</button>
            <button className="btn btn-danger" onClick={() => remove(item.id)}>Del</button>
          </div>
        </>
      )}
    </li>
  );

  return (
    <>
      {/* Add new item */}
      <div className="add-item-form">
        <div className="add-item-row">
          <input
            type="text"
            placeholder="Item name…"
            value={newItem.name}
            onChange={e => { setNewItem({ ...newItem, name: e.target.value }); setError(''); }}
            onKeyDown={handleKey}
            style={{ flex: 1 }}
          />
          <input
            type="number"
            min="1"
            value={newItem.quantity}
            onChange={e => setNewItem({ ...newItem, quantity: e.target.value })}
          />
          <button className="btn btn-success" onClick={addItem}>+ Add</button>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '.8rem', marginTop: 4 }}>{error}</p>}
      </div>

      <hr className="divider" />

      {items.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>No items yet. Add something above!</p>
      ) : (
        <>
          {unchecked.length > 0 && (
            <ul className="item-list">{unchecked.map(renderItem)}</ul>
          )}

          {checked.length > 0 && (
            <>
              <p style={{ fontSize: '.75rem', color: 'var(--text-muted)', margin: '14px 0 6px', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '.06em' }}>
                ✓ Got it ({checked.length})
              </p>
              <ul className="item-list">{checked.map(renderItem)}</ul>
            </>
          )}
        </>
      )}
    </>
  );
}