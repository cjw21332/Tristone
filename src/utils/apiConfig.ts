/**
 * API Configuration
 * Automatically detects environment and routes requests to the correct backend
 */

// Determine the API base URL based on the environment
const getApiBaseUrl = (): string => {
  // Local development (Vite) should hit the local backend
  const isLocalDev = window.location.hostname === 'localhost' &&
                     (window.location.port === '5173' || window.location.port === '3000');

  if (isLocalDev) {
    return 'http://localhost:5000';
  }

  // In production, prefer same-origin API so frontend and backend share the host
  // (e.g. if frontend is served at https://tristone.onrender.com, use that origin)
  try {
    const origin = window.location.origin;
    if (origin && origin !== 'null') {
      return origin;
    }
  } catch (e) {
    // ignore and fallback
  }

  // Fallback to the known backend hostname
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
