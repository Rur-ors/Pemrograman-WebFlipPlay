import { API_BASE_URL } from './config.js';

export const session = {
  get token() { return localStorage.getItem('token'); },
  get role() { return localStorage.getItem('userRole'); },
  get name() { return localStorage.getItem('userName'); },
  save(result) {
    localStorage.setItem('token', result.token);
    this.saveUser(result.user);
  },
  saveUser(user) {
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('userName', user.name);
  },
  clear() {
    ['token', 'userRole', 'userName'].forEach(key => localStorage.removeItem(key));
  }
};

export function toLogin(message) {
  sessionStorage.setItem('notice', message);
  location.replace('login.html');
}

export function handleExpiredSession() {
  session.clear();
  toLogin('Sesi berakhir atau token tidak valid. Silakan login kembali.');
}

// Semua request API melalui fungsi ini. FormData tidak diberi Content-Type manual.
export async function apiFetch(endpoint, { protectedRoute = false, ...options } = {}) {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (protectedRoute && session.token) headers.set('Authorization', 'Bearer ' + session.token);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  let response;
  try {
    response = await fetch(API_BASE_URL.replace(/\/$/, '') + endpoint, { ...options, headers });
  } catch {
    throw new Error('Tidak dapat terhubung ke API. Pastikan server Laravel berjalan dan konfigurasi CORS benar.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 403 ? 'Akses ditolak (403). Akun creator diperlukan.' :
      response.status === 401 && protectedRoute ? 'Sesi berakhir. Silakan login kembali.' :
      data.message || 'Permintaan gagal (' + response.status + ').');
    error.status = response.status;
    error.errors = data.errors || {};
    if (response.status === 401 && protectedRoute) handleExpiredSession();
    throw error;
  }
  return response.status === 204 ? null : data;
}
