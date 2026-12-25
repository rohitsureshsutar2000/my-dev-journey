const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const API_BASE_URL = configuredBaseUrl.replace(/\/$/, '');
export const API_ENDPOINTS = {
  checkUsername: `${API_BASE_URL}/api/auth/check-username`,
  checkEmail: `${API_BASE_URL}/api/auth/check-email`,
  signup: `${API_BASE_URL}/api/auth/signup`
};
