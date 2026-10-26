const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const requestOptions = { ...options };
  if (requestOptions.body && typeof requestOptions.body !== 'string') {
    requestOptions.body = JSON.stringify(requestOptions.body);
    requestOptions.headers = { 'content-type': 'application/json', ...(requestOptions.headers || {}) };
  }

  const response = await fetch(`${API_BASE}${path}`, requestOptions);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || 'Request failed.');
    error.details = body.errors || {};
    throw error;
  }
  return body;
}

export const getTools = () => request('/api/tools');
export const createTool = (tool) => request('/api/tools', { method: 'POST', body: tool });
export const borrowTool = (id, borrower) => request(`/api/tools/${id}/borrow`, { method: 'PATCH', body: { borrower } });
export const returnTool = (id) => request(`/api/tools/${id}/return`, { method: 'PATCH' });
