const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
  } catch {
    throw new Error('Cannot reach the API. Confirm the backend is running on port 5000.');
  }

  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || 'Request failed.');
    error.fields = body.errors;
    throw error;
  }
  return body;
}

export const api = {
  listComplaints: () => request('/complaints'),
  createComplaint: (data) => request('/complaints', { method: 'POST', body: JSON.stringify(data) }),
  deleteComplaint: (id) => request(`/complaints/${id}`, { method: 'DELETE' })
};

