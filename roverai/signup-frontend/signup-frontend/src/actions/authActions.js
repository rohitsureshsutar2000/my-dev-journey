import { API_ENDPOINTS } from '../config/apiConfig';

async function postJson(url, payload) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    const networkError = new Error('Unable to reach the server. Check your connection and try again.');
    networkError.kind = 'network';
    throw networkError;
  }
  let body;
  try { body = await response.json(); }
  catch { body = { success: false, message: 'The server returned an invalid response.' }; }
  if (!response.ok) {
    const error = new Error(body.message || 'Request failed.');
    error.kind = 'server'; error.status = response.status; error.details = body.errors || {};
    throw error;
  }
  return body;
}

export const checkUsername = (username) => postJson(API_ENDPOINTS.checkUsername, { username });
export const checkEmail = (email) => postJson(API_ENDPOINTS.checkEmail, { email });
export const registerUser = (payload) => postJson(API_ENDPOINTS.signup, payload);
