/**
 * Authentication Service
 * Handles obtaining and caching Bearer tokens from the evaluation service.
 */

const axios = require("axios");
const config = require("./config");

let _cachedToken = null;
let _tokenExpiresAt = 0;

/**
 * Fetches a new access token from the auth endpoint.
 * Caches the token until it expires (with a 60s safety margin).
 *
 * @returns {Promise<string>} Bearer access token
 */
async function getAccessToken() {
  const now = Date.now();

  // Return cached token if still valid
  if (_cachedToken && now < _tokenExpiresAt) {
    return _cachedToken;
  }

  const authUrl = `${config.api.baseUrl}${config.api.endpoints.auth}`;

  const payload = {
    email: config.auth.email,
    name: config.auth.name,
    rollNo: config.auth.rollNo,
    accessCode: config.auth.accessCode,
    clientID: config.auth.clientID,
    clientSecret: config.auth.clientSecret
  };

  const response = await axios.post(authUrl, payload, {
    headers: { "Content-Type": "application/json" },
    timeout: config.api.timeout
  });

  const { access_token, expires_in } = response.data;

  if (!access_token) {
    throw new Error("Auth response did not contain access_token");
  }

  _cachedToken = access_token;
  // Cache with 60-second safety margin
  _tokenExpiresAt = now + (expires_in ? expires_in * 1000 - 60000 : 300000);

  return _cachedToken;
}

/**
 * Invalidates the cached token, forcing a refresh on next call.
 */
function invalidateToken() {
  _cachedToken = null;
  _tokenExpiresAt = 0;
}

module.exports = { getAccessToken, invalidateToken };
