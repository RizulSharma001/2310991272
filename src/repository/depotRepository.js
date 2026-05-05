/**
 * Depot Repository
 * Responsible for fetching depot data from the evaluation service API.
 * No business logic — pure data access.
 */

const { authenticatedGet } = require("../utils/httpClient");
const { info, error, debug } = require("../utils/logger");
const config = require("../config/config");

/**
 * Fetches all depots from the evaluation service.
 *
 * @returns {Promise<Array<{ ID: number, MechanicHours: number }>>}
 */
async function fetchAllDepots() {
  await info("repository", "Fetching all depots from evaluation service");

  try {
    const data = await authenticatedGet(config.api.endpoints.depots);

    if (!data || !Array.isArray(data.depots)) {
      await error("repository", `Unexpected depot response structure: ${JSON.stringify(data)}`);
      throw new Error("Invalid depot response: missing 'depots' array");
    }

    await debug("repository", `Successfully fetched ${data.depots.length} depots`);
    return data.depots;
  } catch (err) {
    await error("repository", `Failed to fetch depots: ${err.message}`);
    throw err;
  }
}

module.exports = { fetchAllDepots };
