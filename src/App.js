import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import PredictForm from './components/PredictForm';
import TopRisk from './components/TopRisk';
import './App.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'predict',   label: 'Predict Churn', icon: '🔮' },
  { id: 'toprisk',   label: 'Top Risk', icon: '⚠️' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">📡</span>
          <div>
            <div className="brand-title">ChurnGuard</div>
            <div className="brand-sub">Telco Analytics</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="api-status">
            <span className="status-dot"></span>
            API Connected
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {page === 'dashboard' && <Dashboard />}
        {page === 'predict'   && <PredictForm />}
        {page === 'toprisk'   && <TopRisk />}
      </main>
    </div>
  );
}
