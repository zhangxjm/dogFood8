const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const api = {
  getShips: () => request('/ships'),
  getShipStats: () => request('/ships/stats'),
  getShip: (id) => request(`/ships/${id}`),
  createShip: (d) => request('/ships', { method: 'POST', body: JSON.stringify(d) }),
  updateShip: (id, d) => request(`/ships/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  updateShipStatus: (id, status) => request(`/ships/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),

  getContainers: (query = {}) => {
    const params = new URLSearchParams(query).toString();
    return request('/containers' + (params ? `?${params}` : ''));
  },
  getContainerStats: () => request('/containers/stats'),
  getContainer: (id) => request(`/containers/${id}`),
  createContainer: (d) => request('/containers', { method: 'POST', body: JSON.stringify(d) }),
  updateContainer: (id, d) => request(`/containers/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  moveContainer: (id, x, y, z) => request(`/containers/${id}/move`, { method: 'POST', body: JSON.stringify({ x, y, z }) }),

  getCranes: () => request('/cranes'),
  getCraneStats: () => request('/cranes/stats'),
  getCrane: (id) => request(`/cranes/${id}`),
  updateCraneStatus: (id, status) => request(`/cranes/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),
  moveCrane: (id, x, z) => request(`/cranes/${id}/move`, { method: 'POST', body: JSON.stringify({ x, z }) }),

  getOperations: (query = {}) => {
    const params = new URLSearchParams(query).toString();
    return request('/operations' + (params ? `?${params}` : ''));
  },
  getOpStats: () => request('/operations/stats'),
  getOperation: (id) => request(`/operations/${id}`),
  createOperation: (d) => request('/operations', { method: 'POST', body: JSON.stringify(d) }),
  updateOperation: (id, d) => request(`/operations/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  updateOperationStatus: (id, status) => request(`/operations/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),

  getCongestionLatest: () => request('/congestion/latest'),
  getCongestionHistory: () => request('/congestion/history'),
  getCongestionPredictions: () => request('/congestion/predictions'),
};
