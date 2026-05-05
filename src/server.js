/**
 * Application Bootstrap
 * Wires together Express app, middleware stack, and routes.
 */

const express = require("express");
const config  = require("./config/config");
const { initLogger, httpLoggerMiddleware, info, error } = require("./utils/logger");
const { getAccessToken } = require("./config/auth");
const schedulerRoute = require("./route/schedulerRoute");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

// ── Middleware Stack ──────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Attach HTTP request logger (injected after logger is initialized)
// This is added dynamically in bootstrap() so the token is available.

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/v1", schedulerRoute);

// ── Error Handlers ────────────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Bootstrap the application:
 * 1. Obtain access token
 * 2. Initialize logger with token
 * 3. Start HTTP server
 */
async function bootstrap() {
  try {
    // Step 1: Get auth token so logger can ship logs immediately
    const token = await getAccessToken();

    // Step 2: Initialize logger — all subsequent code can use Log()
    initLogger(token, true);

    await info("config", "Access token obtained and logger initialized successfully");
    await info("config", `Server configuration: PORT=${config.server.port}`);

    // Step 3: Wire in the HTTP request logger middleware
    app.use(httpLoggerMiddleware());

    // Step 4: Start server
    app.listen(config.server.port, () => {
      info("config", `Vehicle Maintenance Scheduler running on port ${config.server.port}`);
    });
  } catch (err) {
    // If logger not yet initialized, write to stderr as last resort
    process.stderr.write(
      `[FATAL] Bootstrap failed: ${err.message}\n${err.stack}\n`
    );

    // Attempt to log via logger if it partially initialized
    try {
      await error("config", `Bootstrap failed — service cannot start: ${err.message}`);
    } catch (_) {
      // Silently ignore — stderr already written
    }

    process.exit(1);
  }
}

bootstrap();

module.exports = app; // Export for testing
