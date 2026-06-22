import React, { useEffect, useState } from 'react';
import './TopRisk.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function TopRisk() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [search, setSearch]   = useState('');
  const [sortBy, setSortBy]   = useState('MonthlyCharges');

  useEffect(() => {
    fetch(`${API}/top-risk?limit=50`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { setError('API connect nahi ho pa raha.'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">⏳ Loading risk data...</div>;
  if (error)   return <div className="error-msg">❌ {error}</div>;

  const filtered = (data?.customers || [])
    .filter(c =>
      c.customerID.toLowerCase().includes(search.toLowerCase()) ||
      c.Contract.toLowerCase().includes(search.toLowerCase()) ||
      c.InternetService.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b[sortBy] - a[sortBy]);

  const getRiskBadge = (monthly, tenure) => {
    if (monthly > 80 && tenure < 12) return { label: '🔴 Critical', cls: 'critical' };
    if (monthly > 65 || tenure < 18) return { label: '🟠 High',     cls: 'high' };
    return                                   { label: '🟡 Medium',   cls: 'medium' };
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">⚠️ Top Risk Customers</div>
        <div className="page-sub">High-spending month-to-month customers — most likely to churn</div>
      </div>

      {/* Summary cards */}
      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label">At-Risk Customers</div>
          <div className="kpi-value danger">{data.count}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monthly Revenue Risk</div>
          <div className="kpi-value warning">
            ${data.customers.reduce((s, c) => s + c.MonthlyCharges, 0).toLocaleString(undefined, {maximumFractionDigits:0})}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Monthly Charge</div>
          <div className="kpi-value primary">
            ${(data.customers.reduce((s, c) => s + c.MonthlyCharges, 0) / data.customers.length).toFixed(0)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">All Month-to-Month</div>
          <div className="kpi-value danger">100%</div>
        </div>
      </div>

      {/* Table card */}
      <div className="card">
        {/* Toolbar */}
        <div className="table-toolbar">
          <input className="search-input" placeholder="🔍 Search by ID, contract, service..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <div className="sort-group">
            <label>Sort by:</label>
            <select className="field-input" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="MonthlyCharges">Monthly Charges</option>
              <option value="tenure">Tenure</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="risk-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer ID</th>
                <th>Tenure</th>
                <th>Monthly $</th>
                <th>Internet</th>
                <th>Payment</th>
                <th>Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const risk = getRiskBadge(c.MonthlyCharges, c.tenure);
                return (
                  <tr key={c.customerID}>
                    <td className="row-num">{i + 1}</td>
                    <td className="customer-id">{c.customerID}</td>
                    <td>{c.tenure} mo</td>
                    <td className="monthly-charge">${c.MonthlyCharges.toFixed(0)}</td>
                    <td>{c.InternetService}</td>
                    <td className="payment">{c.PaymentMethod}</td>
                    <td><span className={`risk-badge ${risk.cls}`}>{risk.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="loading">No results found for "{search}"</div>
          )}
        </div>
        <div className="table-footer">Showing {filtered.length} of {data.count} customers</div>
      </div>
    </div>
  );
}
