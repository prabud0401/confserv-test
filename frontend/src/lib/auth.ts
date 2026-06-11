import { jwtDecode } from 'jwt-decode';
import { getApiBaseAbsolute, getBackendOrigin, API_BASE_URL } from './constants';

function logoutUrl(): string {
  if (import.meta.env.VITE_API_ORIGIN) {
    return `${getApiBaseAbsolute()}/user/logout`;
  }
  if (API_BASE_URL.startsWith('http')) {
    return `${API_BASE_URL.replace(/\/$/, '')}/user/logout`;
  }
  if (typeof window !== 'undefined') {
    return `${getBackendOrigin()}${API_BASE_URL.startsWith('/') ? API_BASE_URL : `/${API_BASE_URL}`}/user/logout`.replace(
      /([^:])\/\//g,
      '$1/'
    );
  }
  return `${getApiBaseAbsolute()}/user/logout`;
}

export function isAuthenticated(): boolean {
  const token = localStorage.getItem('access_token');
  if (!token) return false;
  try {
    const { exp } = jwtDecode<{ exp: number }>(token);
    return Date.now() < exp * 1000;
  } catch {
    return false;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem('access_token');
}

export function setAuthTokens(access: string, refresh: string): void {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}

export function clearAuthTokens(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

export async function logoutApi(): Promise<void> {
  const token = getAuthToken();
  const refresh = localStorage.getItem('refresh_token');
  if (token && refresh) {
    try {
      await fetch(logoutUrl(), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh }),
      });
    } catch {
      /* ignore */
    }
  }
  clearAuthTokens();
}
