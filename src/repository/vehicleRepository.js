/**
 * Vehicle Repository
 * Responsible for fetching vehicle/task data from the evaluation service API.
 * No business logic — pure data access.
 */

const { authenticatedGet } = require("../utils/httpClient");
const { info, error, debug } = require("../utils/logger");
const config = require("../config/config");

/**
 * Fetches all vehicles (maintenance tasks) from the evaluation service.
 *
 * @returns {Promise<Array<{ TaskID: string, Duration: number, Impact: number }>>}
 */
async function fetchAllVehicles() {
  await info("repository", "Fetching all vehicle maintenance tasks from evaluation service");

  try {
    const data = await authenticatedGet(config.api.endpoints.vehicles);

    if (!data || !Array.isArray(data.vehicles)) {
      await error("repository", `Unexpected vehicle response structure: ${JSON.stringify(data)}`);
      throw new Error("Invalid vehicle response: missing 'vehicles' array");
    }

    await debug("repository", `Successfully fetched ${data.vehicles.length} vehicle tasks`);
    return data.vehicles;
  } catch (err) {
    await error("repository", `Failed to fetch vehicle tasks: ${err.message}`);
    throw err;
  }
}

module.exports = { fetchAllVehicles };
