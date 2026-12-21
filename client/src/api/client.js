const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(message, details = []) {
    super(message);
    this.details = details;
  }
}

// Every API call goes through here, so errors are handled in one place.
async function request(path, { method = 'GET', body } = {}) {
  const isFile = body instanceof FormData;
  let response;

  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers: body && !isFile ? { 'Content-Type': 'application/json' } : undefined,
      body: isFile || !body ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Check that it is running, then try again.');
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(
      data?.error?.message ?? 'The server gave an unexpected answer. Try again in a minute.',
      data?.error?.details,
    );
  }
  return data;
}

export const api = {
  getDashboard: () => request('/dashboard'),
  getGraveyard: () => request('/graveyard'),
  loadSampleData: () => request('/sample-data', { method: 'POST' }),

  listResources: (filters = {}) => {
    const used = Object.entries(filters).filter(([, value]) => value);
    return request(`/resources?${new URLSearchParams(used)}`);
  },
  createResource: (body) => request('/resources', { method: 'POST', body }),
  updateResource: (id, body) => request(`/resources/${id}`, { method: 'PUT', body }),
  deleteResource: (id) => request(`/resources/${id}`, { method: 'DELETE' }),

  keep: (id, reason) => request(`/resources/${id}/keep`, { method: 'POST', body: { reason } }),
  bury: (id) => request(`/resources/${id}/bury`, { method: 'POST' }),
  resurrect: (id) => request(`/resources/${id}/resurrect`, { method: 'POST' }),

  importCsv: (file) => {
    const body = new FormData();
    body.append('file', file);
    return request('/resources/import', { method: 'POST', body });
  },
};
