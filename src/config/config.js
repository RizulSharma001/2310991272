/**
 * Application Configuration
 * Centralizes all environment variables and configuration constants.
 */

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 3000
  },

  auth: {
    email: process.env.AUTH_EMAIL,
    name: process.env.AUTH_NAME,
    rollNo: process.env.AUTH_ROLL_NO,
    accessCode: process.env.AUTH_ACCESS_CODE,
    clientID: process.env.AUTH_CLIENT_ID,
    clientSecret: process.env.AUTH_CLIENT_SECRET
  },

  api: {
    baseUrl: process.env.API_BASE_URL || "http://20.207.122.201/evaluation-service",
    endpoints: {
      auth: "/auth",
      depots: "/depots",
      vehicles: "/vehicles",
      logs: "/logs"
    },
    timeout: 10000
  }
};

module.exports = config;
