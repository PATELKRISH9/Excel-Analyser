import React, { useMemo } from 'react';

const AnalysisHistory = ({ history = [] }) => {
  const combined = useMemo(() => {
    const user = (() => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } })();
    const keyPrefix = user ? `${user.email || 'anon'}_${user.role || 'user'}` : 'anon_user';
    const localKey = `analysisHistory:${keyPrefix}`;
    const local = JSON.parse(localStorage.getItem(localKey) || '[]');
    const arr = Array.isArray(history) ? history : [];
    const key = (h) => `${h.name || h.fileName}-${h.createdAt || h.uploadDate}`;
    const map = new Map();
    [...local, ...arr].forEach((h) => map.set(key(h), h));
    return Array.from(map.values()).sort((a, b) => new Date(b.createdAt || b.uploadDate) - new Date(a.createdAt || a.uploadDate));
  }, [history]);

  return (
    <div className="analysis-history">
      <h3>Analysis History</h3>
      {combined.length === 0 ? (
        <div>No analysis history yet.</div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>File</th>
                <th>Uploaded At</th>
                <th>Sheets</th>
              </tr>
            </thead>
            <tbody>
              {combined.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td>{item.name || item.fileName || 'Unnamed.xlsx'}</td>
                  <td>{item.createdAt || item.uploadDate ? new Date(item.createdAt || item.uploadDate).toLocaleString() : '-'}</td>
                  <td>{Array.isArray(item.sheets) ? item.sheets.join(', ') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AnalysisHistory;


