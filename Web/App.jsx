import React, { useState, useEffect } from 'react';
import StoreList from './components/StoreList';
import ItemList from './components/ItemList';
import './App.css';

// Base URL for the PHP entry point
const BASE = 'http://localhost:8080/FinalProject/API/index.php';

// Helper: converts  /stores  or  /stores/1/items  →  index.php?path=stores/1/items
export function apiUrl(path) {
  return `${BASE}?path=${path.replace(/^\//, '')}`;
}

// Keep API export for backwards compat (not used directly anymore)
export const API = BASE;

function App() {
  const [stores, setStores]           = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [selectedName, setSelectedName]   = useState('');

  const fetchStores = async () => {
    try {
      const res = await fetch(apiUrl('stores'));
      const data = await res.json();
      setStores(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to fetch stores', e);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleSelect = (store) => {
    setSelectedStore(store.id);
    setSelectedName(store.name);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <span className="header-icon">🛒</span>
          <h1 className="header-title">Cart<span className="accent">Club</span></h1>
          <p className="header-sub">Your smart shopping organizer</p>
        </div>
      </header>

      <main className="app-body">
        <div className="panel store-panel">
          <div className="panel-label">📍 Stores</div>
          <StoreList
            stores={stores}
            refresh={fetchStores}
            select={handleSelect}
            selectedId={selectedStore}
          />
        </div>

        <div className="panel item-panel">
          {selectedStore ? (
            <>
              <div className="panel-label">🧺 {selectedName}</div>
              <ItemList storeId={selectedStore} />
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">👈</div>
              <p>Select a store to view its list</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;