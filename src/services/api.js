/**
 * Veltora Pharmacy — API Service Layer
 * Ready for future REST / MySQL backend integration.
 * Replace mock implementations below with fetch() calls against VITE_API_BASE_URL.
 */

const STORAGE_KEY = 'veltora_pharmacy_state_v1';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePersistedState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export async function apiRequest(endpoint, options = {}) {
  if (!API_BASE) {
    await delay(100);
    return { ok: true, endpoint, mocked: true };
  }
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API error (${response.status})`);
  }
  return response.json();
}

export const pharmacyApi = {
  getProducts: () => apiRequest('/api/products'),
  createOrder: (payload) => apiRequest('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  submitPrescription: (payload) =>
    apiRequest('/api/prescriptions', { method: 'POST', body: JSON.stringify(payload) }),
  updatePrescriptionStatus: (id, status, note) =>
    apiRequest(`/api/prescriptions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),
  submitContact: (payload) =>
    apiRequest('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
};
