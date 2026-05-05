/**
 * Scheduler Controller
 * Handles HTTP request/response lifecycle.
 * All business logic is delegated to the service layer.
 */

const { computeAllDepotSchedules, computeDepotSchedule } = require("../service/schedulerService");
const { info, warn, error } = require("../utils/logger");

/**
 * GET /api/v1/schedule
 * Returns optimized maintenance schedule for all depots.
 */
async function getAllDepotSchedules(req, res) {
  await info("controller", "GET /api/v1/schedule — computing schedules for all depots");

  try {
    const results = await computeAllDepotSchedules();

    await info("controller", `Returning schedules for ${results.length} depots`);

    return res.status(200).json({
      success: true,
      message: "Optimal maintenance schedules computed successfully for all depots",
      totalDepots: results.length,
      data: results
    });
  } catch (err) {
    await error("controller", `GET /api/v1/schedule failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: "Failed to compute maintenance schedules",
      error: err.message
    });
  }
}

/**
 * GET /api/v1/schedule/:depotId
 * Returns optimized maintenance schedule for a specific depot.
 */
async function getDepotSchedule(req, res) {
  const rawId = req.params.depotId;
  const depotId = parseInt(rawId, 10);

  if (isNaN(depotId) || depotId <= 0) {
    await warn("controller", `GET /api/v1/schedule/${rawId} — invalid depotId parameter`);
    return res.status(400).json({
      success: false,
      message: `Invalid depotId: "${rawId}". Must be a positive integer.`
    });
  }

  await info("controller", `GET /api/v1/schedule/${depotId} — computing schedule for single depot`);

  try {
    const result = await computeDepotSchedule(depotId);

    await info("controller", `Returning schedule for Depot ${depotId}`);

    return res.status(200).json({
      success: true,
      message: `Optimal maintenance schedule computed successfully for Depot ${depotId}`,
      data: result
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;

    if (statusCode === 404) {
      await warn("controller", `Depot ${depotId} not found`);
      return res.status(404).json({
        success: false,
        message: err.message
      });
    }

    await error("controller", `GET /api/v1/schedule/${depotId} failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: "Failed to compute maintenance schedule",
      error: err.message
    });
  }
}

/**
 * GET /api/v1/health
 * Simple health check endpoint.
 */
async function healthCheck(req, res) {
  await info("controller", "Health check requested");
  return res.status(200).json({
    success: true,
    service: "vehicle-maintenance-scheduler",
    status: "healthy",
    timestamp: new Date().toISOString()
  });
}

module.exports = { getAllDepotSchedules, getDepotSchedule, healthCheck };
