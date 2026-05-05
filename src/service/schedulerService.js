/**
 * Scheduler Service
 *
 * Orchestrates data fetching and optimization for vehicle maintenance scheduling.
 * For each depot, it determines the optimal set of maintenance tasks
 * that maximises operational impact within available mechanic-hours.
 */

const { fetchAllDepots }   = require("../repository/depotRepository");
const { fetchAllVehicles } = require("../repository/vehicleRepository");
const { solveKnapsack }    = require("../domain/knapsack");
const { info, warn, error, debug } = require("../utils/logger");

/**
 * Computes the optimal maintenance schedule for ALL depots.
 * Each depot independently optimizes against the full vehicle task list.
 *
 * @returns {Promise<Array<{
 *   depotId: number,
 *   mechanicHourBudget: number,
 *   schedule: {
 *     selectedTasks: Array,
 *     totalImpact: number,
 *     totalDuration: number,
 *     budgetUtilized: number,
 *     budgetRemaining: number
 *   }
 * }>>}
 */
async function computeAllDepotSchedules() {
  await info("service", "Starting full depot scheduling computation");

  // Fetch both datasets concurrently to reduce latency
  let depots, vehicles;

  try {
    await info("service", "Fetching depots and vehicles concurrently from evaluation service");
    [depots, vehicles] = await Promise.all([fetchAllDepots(), fetchAllVehicles()]);
  } catch (err) {
    await error("service", `Data fetch failed during schedule computation: ${err.message}`);
    throw err;
  }

  await info("service", `Fetched ${depots.length} depots and ${vehicles.length} vehicle tasks`);

  if (vehicles.length === 0) {
    await warn("service", "Vehicle task list is empty — all depots will return empty schedules");
  }

  // Compute schedule for each depot independently
  const results = [];

  for (const depot of depots) {
    await info("service", `Computing schedule for Depot ${depot.ID} (budget: ${depot.MechanicHours}h)`);

    try {
      const schedule = await solveKnapsack(vehicles, depot.MechanicHours);

      await debug(
        "service",
        `Depot ${depot.ID} scheduled ${schedule.selectedTasks.length} tasks — ` +
        `impact: ${schedule.totalImpact}, utilized: ${schedule.budgetUtilized}h`
      );

      results.push({
        depotId: depot.ID,
        mechanicHourBudget: depot.MechanicHours,
        schedule
      });
    } catch (err) {
      await error("service", `Knapsack failed for Depot ${depot.ID}: ${err.message}`);
      throw err;
    }
  }

  await info("service", `Scheduling complete for all ${depots.length} depots`);
  return results;
}

/**
 * Computes the optimal maintenance schedule for a SINGLE depot.
 *
 * @param {number} depotId
 * @returns {Promise<Object>}
 */
async function computeDepotSchedule(depotId) {
  await info("service", `Computing schedule for single depot ID: ${depotId}`);

  let depots, vehicles;

  try {
    [depots, vehicles] = await Promise.all([fetchAllDepots(), fetchAllVehicles()]);
  } catch (err) {
    await error("service", `Data fetch failed for depot ${depotId}: ${err.message}`);
    throw err;
  }

  const depot = depots.find(d => d.ID === depotId);

  if (!depot) {
    await warn("service", `Depot with ID ${depotId} not found in evaluation service response`);
    const notFoundErr = new Error(`Depot with ID ${depotId} not found`);
    notFoundErr.statusCode = 404;
    throw notFoundErr;
  }

  await info("service", `Found Depot ${depotId} with ${depot.MechanicHours}h budget`);

  try {
    const schedule = await solveKnapsack(vehicles, depot.MechanicHours);
    return {
      depotId: depot.ID,
      mechanicHourBudget: depot.MechanicHours,
      schedule
    };
  } catch (err) {
    await error("service", `Knapsack failed for Depot ${depotId}: ${err.message}`);
    throw err;
  }
}

module.exports = { computeAllDepotSchedules, computeDepotSchedule };
