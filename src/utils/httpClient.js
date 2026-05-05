/**
 * HTTP Client Utility
 * Wraps axios with automatic Bearer token injection and retry on 401.
 */

const axios = require("axios");
const { getAccessToken, invalidateToken } = require("../config/auth");
const { warn, error } = require("./logger");
const config = require("../config/config");

/**
 * Makes an authenticated GET request to the evaluation service.
 *
 * @param {string} endpoint - e.g. "/depots" or "/vehicles"
 * @returns {Promise<any>} parsed response data
 */
async function authenticatedGet(endpoint) {
  const url = `${config.api.baseUrl}${endpoint}`;
  let token;

  try {
    token = await getAccessToken();
  } catch (err) {
    await error("utils", `Failed to obtain access token before GET ${endpoint}: ${err.message}`);
    throw err;
  }

  try {
    await warn("utils", `Sending GET ${url}`);
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      timeout: config.api.timeout
    });
    return response.data;
  } catch (err) {
    // On 401 — invalidate token and retry once
    if (err.response && err.response.status === 401) {
      await warn("utils", `Received 401 on GET ${endpoint}, invalidating token and retrying`);
      invalidateToken();

      try {
        token = await getAccessToken();
        const retryResponse = await axios.get(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          timeout: config.api.timeout
        });
        return retryResponse.data;
      } catch (retryErr) {
        await error("utils", `Retry GET ${endpoint} failed: ${retryErr.message}`);
        throw retryErr;
      }
    }

    const statusCode = err.response ? err.response.status : "NETWORK_ERROR";
    await error("utils", `GET ${endpoint} failed with status ${statusCode}: ${err.message}`);
    throw err;
  }
}

module.exports = { authenticatedGet };
