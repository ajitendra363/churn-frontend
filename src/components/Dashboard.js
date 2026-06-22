import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import './Dashboard.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const COLORS = { churned: '#e24b4a', retained: '#378add' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/stats`)
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => { setError('API se connect nahi ho pa raha. FastAPI server chal raha hai?'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">⏳ Loading dashboard...</div>;
  if (error)   return <div className="error-msg">❌ {error}</div>;

  const pieData = [
    { name: 'Churned',  value: stats.churned },
    { name: 'Retained', value: stats.total_customers - stats.churned },
  ];

  const contractData = Object.entries(stats.churn_by_contract).map(([name, value]) => ({
    name, churn: value, retain: parseFloat((100 - value).toFixed(1))
  }));

  const kpis = [
    { label: 'Total Customers', value: stats.total_customers.toLocaleString(), cls: 'primary' },
    { label: 'Churned',         value: stats.churned.toLocaleString(),          cls: 'danger'  },
    { label: 'Churn Rate',      value: `${stats.churn_rate_pct}%`,              cls: 'danger'  },
    { label: 'Avg Tenure',      value: `${stats.avg_tenure_months} mo`,         cls: 'success' },
    { label: 'Avg Monthly',     value: `$${stats.avg_monthly_charges}`,         cls: 'warning' },
    { label: 'Avg Total',       value: `$${stats.avg_total_charges}`,           cls: 'primary' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title">📊 Analytics Dashboard</div>
        <div className="page-sub">Telco Customer Churn — Live stats from database</div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map(k => (
          <div className="kpi-card" key={k.label}>
            <div className="kpi-label">{k.label}</div>
            <div className={`kpi-value ${k.cls}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-grid">

        {/* Pie chart */}
        <div className="card">
          <div className="card-title">Churn vs Retained</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95}
                   paddingAngle={3} dataKey="value" label={({ name, percent }) =>
                     `${name} ${(percent * 100).toFixed(1)}%`}>
                <Cell fill={COLORS.churned} />
                <Cell fill={COLORS.retained} />
              </Pie>
              <Tooltip formatter={v => v.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Contract bar chart */}
        <div className="card">
          <div className="card-title">Churn Rate by Contract Type</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={contractData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis unit="%" tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => `${v}%`} />
              <Legend />
              <Bar dataKey="churn"  name="Churn %"  fill={COLORS.churned}  radius={[4,4,0,0]} />
              <Bar dataKey="retain" name="Retain %" fill={COLORS.retained} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Insights */}
      <div className="card insights-card">
        <div className="card-title">🔍 Key Insights</div>
        <div className="insights-grid">
          {[
            { icon: '🔴', text: 'Month-to-month customers churn at 42.7% — highest risk segment' },
            { icon: '💳', text: 'Electronic check users churn 3x more than auto-pay customers' },
            { icon: '📅', text: 'First 12 months are critical — 47.7% churn window' },
            { icon: '🌐', text: 'Fiber optic users pay more but churn more — service issue?' },
          ].map((ins, i) => (
            <div className="insight-item" key={i}>
              <span className="insight-icon">{ins.icon}</span>
              <span className="insight-text">{ins.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
