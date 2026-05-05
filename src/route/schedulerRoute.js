/**
 * Scheduler Routes
 * Defines all HTTP routes for the vehicle maintenance scheduling API.
 */

const { Router } = require("express");
const {
  getAllDepotSchedules,
  getDepotSchedule,
  healthCheck
} = require("../controller/schedulerController");
const { info } = require("../utils/logger");

const router = Router();

// Log route registration on startup (called once at import time)
(async () => {
  await info("route", "Registering vehicle maintenance scheduler routes");
})();

/**
 * @route  GET /api/v1/health
 * @desc   Service health check
 * @access Public
 */
router.get("/health", healthCheck);

/**
 * @route  GET /api/v1/schedule
 * @desc   Compute optimal maintenance schedule for all depots
 * @access Protected (bearer token on internal calls handled by service)
 */
router.get("/schedule", getAllDepotSchedules);

/**
 * @route  GET /api/v1/schedule/:depotId
 * @desc   Compute optimal maintenance schedule for a specific depot
 * @access Protected
 */
router.get("/schedule/:depotId", getDepotSchedule);

module.exports = router;
