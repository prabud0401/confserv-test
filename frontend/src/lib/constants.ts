/**
 * Central constants — single source of truth for environment config.
 *
 * Resolution order (same pattern as SalesProposal):
 *   1. window.__ENV__   (runtime injection in production builds)
 *   2. import.meta.env  (Vite build-time / local dev)
 *   3. hardcoded defaults
 */

interface RuntimeEnv {
  APP_ENV?: string;
  API_URL?: string;
  FRONTEND_URL?: string;
}

declare global {
  interface Window {
    __ENV__?: RuntimeEnv;
  }
}

const env: RuntimeEnv =
  (typeof window !== "undefined" && window.__ENV__) || {};
const vite = import.meta.env;

// ── Environment ────────────────────────────────────────────
export const IS_DEV = env.APP_ENV !== "PROD";
export const IS_PROD = env.APP_ENV === "PROD";

// ── URLs ───────────────────────────────────────────────────
export const API_URL =
  env.API_URL ||
  (vite.VITE_API_BASE_URL as string | undefined) ||
  "/api";

/** Back-compat alias (auth/MSAL branch used this name). */
export const API_BASE_URL = API_URL;

export const FRONTEND_URL =
  env.FRONTEND_URL ||
  (vite.VITE_FRONTEND_URL as string | undefined) ||
  "http://localhost:5180";

// ── Feature flags ──────────────────────────────────────────
/** @deprecated Prefer API + DB sample data; internal lab pages may still check this flag. */
export const USE_MOCKS = vite.VITE_USE_MOCKS === "true";

/**
 * Routes that rely on mock/demo content only (lab demos, admin/program, portal/program).
 * Set VITE_SHOW_PROTOTYPE_ROUTES=true in .env to expose them locally.
 */
export const SHOW_PROTOTYPE_ROUTES = vite.VITE_SHOW_PROTOTYPE_ROUTES === 'true';

/** @deprecated Conference UI always calls the API; use DB sample seed instead of mocks. */
export const CONFERENCE_USE_MOCKS = false;

/**
 * Absolute backend origin for full-page navigation (MSAL).
 * Local Vite uses :5173/:5174 with API on :8000. Hosted dev/prod use same host on 443.
 */
export function getBackendOrigin(): string {
  const v = vite.VITE_API_ORIGIN as string | undefined;
  if (v) {
    return v.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    const { protocol, hostname, port } = window.location;
    // Vite dev ports → local Django (when VITE_API_ORIGIN is unset, MSAL / absolute API)
    if (port === "5173" || port === "5174") {
      return `${protocol}//${hostname}:8000`;
    }
    if (port === "5180" || port === "5181") {
      return `${protocol}//${hostname}:8010`;
    }
    const p =
      port && port !== "80" && port !== "443" ? `:${port}` : "";
    return `${protocol}//${hostname}${p}`;
  }
  return "http://localhost:8010";
}

/** e.g. `http://127.0.0.1:8000/api` (no trailing slash) */
export function getApiBaseAbsolute(): string {
  const p = API_URL.startsWith("/") ? API_URL : `/${API_URL}`;
  return `${getBackendOrigin()}${p}`;
}

/**
 * Browser requests from Vite: prefer same-origin `/api` (proxy) when `VITE_API_ORIGIN` is unset
 * to avoid CORS. MSAL still needs {@link getApiBaseAbsolute} for full-page redirect.
 */
export function getApiRequestBase(): string {
  if (vite.VITE_API_ORIGIN) {
    return getApiBaseAbsolute();
  }
  return API_URL;
}
