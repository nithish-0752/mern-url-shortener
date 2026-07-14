import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { DailyClicksChart, MonthlyClicksChart } from '../components/UrlChart';

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [form, setForm] = useState({ originalUrl: '', title: '', customCode: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  const fetchUrls = useCallback(async () => {
    try {
      const { data } = await api.get('/urls');
      setUrls(data.urls);
    } catch (err) {
      setError('Failed to load your URLs');
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const { data } = await api.get('/urls/analytics/summary');
      setAnalytics(data);
    } catch (err) {
      // non-blocking
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchUrls(), fetchAnalytics()]);
      setLoading(false);
    };
    load();
  }, [fetchUrls, fetchAnalytics]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);
    try {
      await api.post('/urls', {
        originalUrl: form.originalUrl,
        title: form.title,
        customCode: form.customCode || undefined,
      });
      setSuccess('Short URL created successfully!');
      setForm({ originalUrl: '', title: '', customCode: '' });
      await Promise.all([fetchUrls(), fetchAnalytics()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create short URL');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this short URL? This cannot be undone.')) return;
    try {
      await api.delete(`/urls/${id}`);
      await Promise.all([fetchUrls(), fetchAnalytics()]);
    } catch (err) {
      setError('Failed to delete URL');
    }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/urls/${id}/toggle`);
      await fetchUrls();
    } catch (err) {
      setError('Failed to update URL status');
    }
  };

  const handleCopy = (shortUrl, id) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="container my-4">
      <h2 className="fw-bold mb-4">Dashboard</h2>

      {/* Stats cards */}
      {analytics && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card shadow-sm text-center h-100">
              <div className="card-body">
                <div className="fs-3 fw-bold text-primary">{analytics.totalUrls}</div>
                <div className="text-muted small">Total URLs</div>
              </div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card shadow-sm text-center h-100">
              <div className="card-body">
                <div className="fs-3 fw-bold text-success">{analytics.totalClicks}</div>
                <div className="text-muted small">Total Clicks</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create URL form */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title fw-bold mb-3">Create Short URL</h5>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}
          <form onSubmit={handleCreate} className="row g-2">
            <div className="col-12 col-md-5">
              <input
                type="url"
                name="originalUrl"
                className="form-control"
                placeholder="https://example.com/very-long-url"
                value={form.originalUrl}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6 col-md-3">
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="Title (optional)"
                value={form.title}
                onChange={handleChange}
              />
            </div>
            <div className="col-6 col-md-2">
              <input
                type="text"
                name="customCode"
                className="form-control"
                placeholder="Custom code"
                value={form.customCode}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 col-md-2">
              <button type="submit" className="btn btn-primary w-100" disabled={creating}>
                {creating ? 'Creating...' : 'Shorten'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Charts */}
      {analytics && analytics.totalClicks > 0 && (
        <div className="row g-3 mb-4">
          <div className="col-12 col-lg-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <DailyClicksChart daily={analytics.daily} />
              </div>
            </div>
          </div>
          <div className="col-12 col-lg-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <MonthlyClicksChart monthly={analytics.monthly} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* URLs table */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title fw-bold mb-3">Your URLs</h5>
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status" />
            </div>
          ) : urls.length === 0 ? (
            <p className="text-muted mb-0">You haven't created any short URLs yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Short URL</th>
                    <th className="d-none d-md-table-cell">Original URL</th>
                    <th>Clicks</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {urls.map((url) => (
                    <tr key={url._id}>
                      <td>
                        <a href={url.shortUrl} target="_blank" rel="noopener noreferrer">
                          {url.shortUrl}
                        </a>
                        {url.title && <div className="small text-muted">{url.title}</div>}
                      </td>
                      <td className="d-none d-md-table-cell text-truncate" style={{ maxWidth: 250 }}>
                        {url.originalUrl}
                      </td>
                      <td>
                        <span className="badge bg-primary">{url.clicks}</span>
                      </td>
                      <td>
                        <span className={`badge ${url.isActive ? 'bg-success' : 'bg-secondary'}`}>
                          {url.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => handleCopy(url.shortUrl, url._id)}
                          >
                            {copiedId === url._id ? 'Copied!' : 'Copy'}
                          </button>
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => handleToggle(url._id)}
                          >
                            {url.isActive ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleDelete(url._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
