import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function App() {
  const [monitors, setMonitors] = useState([]);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchMonitors = async () => {
    const res = await fetch(`${API_URL}/api/monitors`);
    const data = await res.json();
    setMonitors(data);
  };

  useEffect(() => {
    fetchMonitors();
    const interval = setInterval(fetchMonitors, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch(`${API_URL}/api/monitors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, url }),
    });
    setName('');
    setUrl('');
    setLoading(false);
    fetchMonitors();
  };

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/monitors/${id}`, { method: 'DELETE' });
    fetchMonitors();
  };

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', fontFamily: 'system-ui, sans-serif', padding: '0 20px' }}>
      <h1>LivePulse Uptime Monitor</h1>
      <p style={{ color: '#666' }}>Backend worker pinging endpoints every 60s</p>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, marginBottom: 30 }}>
        <input
          placeholder="Service Name (e.g. GitHub API)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: 10, flex: 1 }}
        />
        <input
          placeholder="https://api.github.com"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          style={{ padding: 10, flex: 2 }}
        />
        <button type="submit" disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {loading ? 'Adding...' : 'Add Monitor'}
        </button>
      </form>

      <div style={{ display: 'grid', gap: 16 }}>
        {monitors.map((m) => {
          const latest = m.pings[m.pings.length - 1];
          return (
            <div key={m.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{m.name}</strong> — <span style={{ color: '#555', fontSize: 14 }}>{m.url}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {latest && (
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 'bold',
                      background: latest.is_up ? '#dcfce7' : '#fee2e2',
                      color: latest.is_up ? '#166534' : '#991b1b'
                    }}>
                      {latest.is_up ? `UP (${latest.latency_ms}ms)` : 'DOWN'}
                    </span>
                  )}
                  <button onClick={() => handleDelete(m.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>
                    Delete
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 4, marginTop: 14, alignItems: 'flex-end', height: 32 }}>
                {m.pings.map((p, idx) => (
                  <div
                    key={idx}
                    title={`Status: ${p.status_code} | ${p.latency_ms}ms`}
                    style={{
                      flex: 1,
                      height: `${Math.min(100, Math.max(20, (p.latency_ms / 500) * 100))}%`,
                      background: p.is_up ? '#22c55e' : '#ef4444',
                      borderRadius: 2
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
