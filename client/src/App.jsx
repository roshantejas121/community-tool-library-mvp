import { useCallback, useEffect, useMemo, useState } from 'react';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || 'Request failed.');
    error.details = body.errors || {};
    throw error;
  }
  return body;
}

function App() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', description: '', owner: '' });
  const [borrowers, setBorrowers] = useState({});

  const loadTools = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api('/api/tools');
      setTools(data.tools);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTools(); }, [loadTools]);

  const availableCount = useMemo(() => tools.filter((tool) => tool.status === 'available').length, [tools]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function addTool(event) {
    event.preventDefault();
    setNotice('');
    setError('');
    try {
      await api('/api/tools', { method: 'POST', body: form });
      setForm({ name: '', description: '', owner: '' });
      setNotice('Tool added to the community library.');
      await loadTools();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function changeBorrowState(tool) {
    setBusyId(tool.id);
    setNotice('');
    setError('');
    try {
      if (tool.status === 'available') {
        const borrower = (borrowers[tool.id] || '').trim();
        if (!borrower) throw new Error('Enter a borrower name before borrowing this tool.');
        await api(`/api/tools/${tool.id}/borrow`, { method: 'PATCH', body: { borrower } });
        setBorrowers((current) => ({ ...current, [tool.id]: '' }));
        setNotice(`${tool.name} is now borrowed by ${borrower}.`);
      } else {
        await api(`/api/tools/${tool.id}/return`, { method: 'PATCH' });
        setNotice(`${tool.name} has been marked as returned.`);
      }
      await loadTools();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">NEIGHBORHOOD RESOURCE SHARING</p>
          <h1>Community Tool Library</h1>
          <p className="hero-copy">Share what you own. Borrow what you need. Keep useful tools moving through the neighborhood.</p>
        </div>
        <div className="hero-stat"><strong>{availableCount}</strong><span>available now</span></div>
      </header>

      <section className="content-grid">
        <section className="panel form-panel">
          <p className="section-label">01 / LIST A TOOL</p>
          <h2>Give a useful tool a second life.</h2>
          <p className="muted">Add the essentials so neighbors know what is available and who to contact.</p>
          <form onSubmit={addTool}>
            <label>Tool name<input name="name" value={form.name} onChange={updateForm} placeholder="e.g. Cordless drill" /></label>
            <label>Description<textarea name="description" value={form.description} onChange={updateForm} placeholder="What should a borrower know?" rows="4" /></label>
            <label>Owner name<input name="owner" value={form.owner} onChange={updateForm} placeholder="e.g. Asha" /></label>
            <button className="primary-button" type="submit">Add to library <span>→</span></button>
          </form>
        </section>

        <section className="panel library-panel">
          <div className="section-heading"><div><p className="section-label">02 / BROWSE THE LIBRARY</p><h2>Tools near you</h2></div><button className="refresh-button" onClick={loadTools} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button></div>
          {notice && <div className="notice success">{notice}</div>}
          {error && <div className="notice error">{error}</div>}
          {loading ? <div className="empty-state">Loading the community library…</div> : tools.length === 0 ? <div className="empty-state"><strong>No tools listed yet.</strong><span>Be the first neighbor to share one.</span></div> : <div className="tool-list">{tools.map((tool) => <article className="tool-card" key={tool.id}>
            <div className="tool-card-top"><div><span className={`status-pill ${tool.status}`}>{tool.status}</span><h3>{tool.name}</h3></div><span className="tool-owner">Owned by <strong>{tool.owner}</strong></span></div>
            <p className="tool-description">{tool.description || 'No description provided.'}</p>
            {tool.status === 'borrowed' && <p className="borrowed-note">Currently with <strong>{tool.borrowedBy}</strong></p>}
            <div className="tool-actions">{tool.status === 'available' && <input className="borrower-input" value={borrowers[tool.id] || ''} onChange={(event) => setBorrowers((current) => ({ ...current, [tool.id]: event.target.value }))} placeholder="Borrower name" aria-label={`Borrower name for ${tool.name}`} />}<button className={tool.status === 'available' ? 'secondary-button' : 'return-button'} onClick={() => changeBorrowState(tool)} disabled={busyId === tool.id}>{busyId === tool.id ? 'Saving…' : tool.status === 'available' ? 'Borrow tool' : 'Mark returned'}</button></div>
          </article>)}</div>}
        </section>
      </section>
      <footer>Built around the MVP: <strong>add</strong>, <strong>view</strong>, <strong>borrow</strong>, and <strong>return</strong>.</footer>
    </main>
  );
}

export default App;
