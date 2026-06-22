import React, { useState } from 'react';
import './PredictForm.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const DEFAULTS = {
  gender: 'Male', SeniorCitizen: 'No', Partner: 'No', Dependents: 'No',
  tenure: 6, PhoneService: 'Yes', MultipleLines: 'No',
  InternetService: 'Fiber optic', OnlineSecurity: 'No', OnlineBackup: 'No',
  DeviceProtection: 'No', TechSupport: 'No', StreamingTV: 'No', StreamingMovies: 'No',
  Contract: 'Month-to-month', PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check', MonthlyCharges: 70, TotalCharges: 420,
};

const FIELDS = [
  {
    section: '👤 Personal Info',
    fields: [
      { key: 'gender',        label: 'Gender',         type: 'select', options: ['Male','Female'] },
      { key: 'SeniorCitizen', label: 'Senior Citizen', type: 'select', options: ['No','Yes'] },
      { key: 'Partner',       label: 'Partner',        type: 'select', options: ['No','Yes'] },
      { key: 'Dependents',    label: 'Dependents',     type: 'select', options: ['No','Yes'] },
    ]
  },
  {
    section: '📦 Services',
    fields: [
      { key: 'PhoneService',    label: 'Phone Service',    type: 'select', options: ['Yes','No'] },
      { key: 'MultipleLines',   label: 'Multiple Lines',   type: 'select', options: ['No','Yes','No phone service'] },
      { key: 'InternetService', label: 'Internet Service', type: 'select', options: ['Fiber optic','DSL','No'] },
      { key: 'OnlineSecurity',  label: 'Online Security',  type: 'select', options: ['No','Yes','No internet service'] },
      { key: 'OnlineBackup',    label: 'Online Backup',    type: 'select', options: ['No','Yes','No internet service'] },
      { key: 'DeviceProtection',label: 'Device Protection',type: 'select', options: ['No','Yes','No internet service'] },
      { key: 'TechSupport',     label: 'Tech Support',     type: 'select', options: ['No','Yes','No internet service'] },
      { key: 'StreamingTV',     label: 'Streaming TV',     type: 'select', options: ['No','Yes','No internet service'] },
      { key: 'StreamingMovies', label: 'Streaming Movies', type: 'select', options: ['No','Yes','No internet service'] },
    ]
  },
  {
    section: '💰 Billing',
    fields: [
      { key: 'Contract',        label: 'Contract',         type: 'select', options: ['Month-to-month','One year','Two year'] },
      { key: 'PaperlessBilling',label: 'Paperless Billing',type: 'select', options: ['Yes','No'] },
      { key: 'PaymentMethod',   label: 'Payment Method',   type: 'select', options: ['Electronic check','Mailed check','Bank transfer (automatic)','Credit card (automatic)'] },
      { key: 'tenure',          label: 'Tenure (months)',  type: 'number', min: 0, max: 72 },
      { key: 'MonthlyCharges',  label: 'Monthly Charges ($)', type: 'number', min: 0 },
      { key: 'TotalCharges',    label: 'Total Charges ($)', type: 'number', min: 0 },
    ]
  },
];

const RISK_CONFIG = {
  'High Risk':    { color: '#e24b4a', bg: '#fff1f0', border: '#fca5a5', emoji: '🔴' },
  'Medium Risk':  { color: '#f59e0b', bg: '#fffbeb', border: '#fcd34d', emoji: '🟡' },
  'Low Risk':     { color: '#1d9e75', bg: '#f0fdf4', border: '#6ee7b7', emoji: '🟢' },
};

export default function PredictForm() {
  const [form, setForm]       = useState(DEFAULTS);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    // Auto-calculate TotalCharges
    if (key === 'tenure' || key === 'MonthlyCharges') {
      const tenure  = key === 'tenure'         ? Number(value) : Number(form.tenure);
      const monthly = key === 'MonthlyCharges' ? Number(value) : Number(form.MonthlyCharges);
      setForm(prev => ({ ...prev, [key]: value, TotalCharges: tenure * monthly }));
    }
  };

  const handleSubmit = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch(`${API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, tenure: Number(form.tenure),
          MonthlyCharges: Number(form.MonthlyCharges),
          TotalCharges: Number(form.TotalCharges) }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setError('API se connect nahi ho pa raha. FastAPI server check karo.');
    } finally {
      setLoading(false);
    }
  };

  const risk = result ? RISK_CONFIG[result.risk_level] : null;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">🔮 Predict Customer Churn</div>
        <div className="page-sub">Customer ki details bharo — ML model predict karega</div>
      </div>

      <div className="predict-layout">

        {/* Form */}
        <div className="form-panel">
          {FIELDS.map(section => (
            <div className="card form-section" key={section.section}>
              <div className="card-title">{section.section}</div>
              <div className="fields-grid">
                {section.fields.map(f => (
                  <div className="field-group" key={f.key}>
                    <label className="field-label">{f.label}</label>
                    {f.type === 'select' ? (
                      <select className="field-input"
                        value={form[f.key]}
                        onChange={e => handleChange(f.key, e.target.value)}>
                        {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input className="field-input" type="number"
                        value={form[f.key]} min={f.min} max={f.max}
                        onChange={e => handleChange(f.key, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button className="predict-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Predicting...' : '🔮 Predict Churn'}
          </button>
          {error && <div className="error-msg" style={{marginTop:12}}>{error}</div>}
        </div>

        {/* Result panel */}
        <div className="result-panel">
          {!result ? (
            <div className="card result-empty">
              <div className="empty-icon">🔮</div>
              <div className="empty-text">Form bharo aur predict karo</div>
              <div className="empty-sub">ML model customer ke churn hone ki probability batayega</div>
            </div>
          ) : (
            <div className="card result-card"
              style={{ borderTop: `4px solid ${risk.color}`, background: risk.bg }}>

              <div className="result-header">
                <span className="result-emoji">{risk.emoji}</span>
                <div>
                  <div className="result-risk" style={{ color: risk.color }}>{result.risk_level}</div>
                  <div className="result-label">Churn Prediction: <strong>{result.churn_prediction}</strong></div>
                </div>
              </div>

              {/* Probability bar */}
              <div className="prob-section">
                <div className="prob-label">
                  <span>Churn Probability</span>
                  <span style={{ color: risk.color, fontWeight: 700 }}>
                    {(result.churn_probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="prob-bar-bg">
                  <div className="prob-bar-fill"
                    style={{ width: `${result.churn_probability * 100}%`, background: risk.color }} />
                </div>
              </div>

              {/* Priority badge */}
              <div className="priority-badge" style={{ background: risk.color }}>
                Retention Priority: {result.retention_priority}
              </div>

              {/* Tips */}
              <div className="tips-section">
                <div className="tips-title">💡 Retention Tips</div>
                {result.risk_level === 'High Risk' && (
                  <ul className="tips-list">
                    <li>Annual contract upgrade offer karo — discount ke saath</li>
                    <li>Auto-payment switch karne par cashback do</li>
                    <li>Dedicated customer support assign karo</li>
                  </ul>
                )}
                {result.risk_level === 'Medium Risk' && (
                  <ul className="tips-list">
                    <li>Loyalty points ya rewards program mein enroll karo</li>
                    <li>Online security / tech support bundle offer karo</li>
                  </ul>
                )}
                {result.risk_level === 'Low Risk' && (
                  <ul className="tips-list">
                    <li>Customer satisfied hai — referral program offer karo</li>
                    <li>Premium services upsell kar sakte ho</li>
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Model info */}
          <div className="card model-info">
            <div className="card-title">🤖 Model Info</div>
            <div className="model-rows">
              <div className="model-row"><span>Algorithm</span><strong>Logistic Regression</strong></div>
              <div className="model-row"><span>AUC Score</span><strong style={{color:'#1d9e75'}}>0.840</strong></div>
              <div className="model-row"><span>Training Data</span><strong>5,634 customers</strong></div>
              <div className="model-row"><span>Features</span><strong>19 features</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
