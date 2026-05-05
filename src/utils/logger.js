/**
 * Logger Utility — thin wrapper around the shared logging_middleware.
 * Provides pre-bound stack="backend" helpers so each module
 * only needs to pass (level, package, message).
 */

const { Log, configure, httpLoggerMiddleware } = require("../../../logging_middleware/src/index");

const STACK = "backend";

/**
 * Bootstrap the logger with the current access token.
 * Call this once after obtaining the bearer token during startup.
 *
 * @param {string} accessToken
 * @param {boolean} [enableLocalLog=true]
 */
function initLogger(accessToken, enableLocalLog = true) {
  configure({ accessToken, enableLocalLog });
}

/**
 * Core log dispatcher. All packages in the service must use this.
 *
 * @param {string} level   - debug | info | warn | error | fatal
 * @param {string} pkg     - controller | service | repository | route | handler | utils | config | middleware | auth | cache | domain
 * @param {string} message
 */
async function logger(level, pkg, message) {
  await Log(STACK, level, pkg, message);
}

// ── Convenience helpers ───────────────────────────────────────────────────────

const debug = (pkg, msg) => logger("debug", pkg, msg);
const info  = (pkg, msg) => logger("info",  pkg, msg);
const warn  = (pkg, msg) => logger("warn",  pkg, msg);
const error = (pkg, msg) => logger("error", pkg, msg);
const fatal = (pkg, msg) => logger("fatal", pkg, msg);

module.exports = {
  initLogger,
  logger,
  debug,
  info,
  warn,
  error,
  fatal,
  httpLoggerMiddleware
};
