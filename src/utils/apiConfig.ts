/**
 * API Configuration
 * Automatically detects environment and routes requests to the correct backend
 */

// Determine the API base URL based on the environment
const getApiBaseUrl = (): string => {
  // Check for explicit VITE_API_BASE environment variable override
  // This allows local frontend dev to hit deployed backend
  // Usage: VITE_API_BASE=https://tristone.onrender.com npm run dev
  const viteApiBase = (import.meta as any).env?.VITE_API_BASE;
  if (viteApiBase) {
    console.log(`[API Config] Using VITE_API_BASE override: ${viteApiBase}`);
    return viteApiBase;
  }

  // Local development (Vite) should hit the local backend by default
  const isLocalDev = window.location.hostname === 'localhost' &&
                     (window.location.port === '5173' || window.location.port === '3000');

  if (isLocalDev) {
    return 'https://tristone.onrender.com';
  }

  // Detect Electron (renderer) via userAgent and detect production build (Vite)
  const isElectron = typeof navigator !== 'undefined' &&
                     !!navigator.userAgent &&
                     navigator.userAgent.toLowerCase().includes('electron');

  const isProdBuild = typeof (import.meta as any) !== 'undefined' &&
                      !!(import.meta as any).env &&
                      !!(import.meta as any).env.PROD;

  // If running in Electron or this is a production build, explicitly use the
  // hosted frontend/backend origin for API calls (the user requested the
  // production endpoint `https://tristone.onrender.com` for Electron/production).
  if (isElectron || isProdBuild) {
    return 'https://tristone.onrender.com';
  }

  // Otherwise prefer same-origin when available (e.g., when frontend is
  // served from the same host as the API). This helps when deploying both
  // frontend and backend under the same domain.
  try {
    const origin = window.location.origin;
    if (origin && origin !== 'null') {
      return origin;
    }
  } catch (e) {
    // ignore and fallback
  }

  // Last-resort fallback
  return 'https://tristonebackend.onrender.com';
};

export const API_BASE_URL = getApiBaseUrl();

/**
 * Fetch wrapper with automatic error handling
 */
export const apiFetch = async (
  endpoint: string,
  options?: RequestInit
): Promise<Response> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    return response;
  } catch (error) {
    console.error(`API Error (${url}):`, error);
    throw error;
  }
};

/**
 * Get Authorization header with token
 */
export const getAuthHeader = (): Record<string, string> => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default API_BASE_URL;
