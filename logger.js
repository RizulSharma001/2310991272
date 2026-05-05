const axios = require("axios");

const LOG_API = "http://20.207.122.201/evaluation-service/logs";

// 👇 yaha apna token paste karo
const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJyaXp1bDEyNzIuYmUyM0BjaGl0a2FyYS5lZHUuaW4iLCJleHAiOjE3Nzc5NjIwOTksImlhdCI6MTc3Nzk2MTE5OSwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6Ijg2Y2I3NjQyLTY0M2UtNDA0Yy05ZjdlLTcwMTFkOWQxMGQxOSIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InJpenVsIHNoYXJtYSIsInN1YiI6IjMzNGU5M2U1LTcxNzMtNDkzYy1hMmJkLTFmMzY4NDFmMTNhMCJ9LCJlbWFpbCI6InJpenVsMTI3Mi5iZTIzQGNoaXRrYXJhLmVkdS5pbiIsIm5hbWUiOiJyaXp1bCBzaGFybWEiLCJyb2xsTm8iOiJ5MjMxMDk5MTI3MiIsImFjY2Vzc0NvZGUiOiJFWGZ2RHAiLCJjbGllbnRJRCI6IjMzNGU5M2U1LTcxNzMtNDkzYy1hMmJkLTFmMzY4NDFmMTNhMCIsImNsaWVudFNlY3JldCI6Ikd1VmFSY2R1UE5VekVyY1UifQ.oK6x27ehpEAjKmBmvb_7aMyJ6Mh4nDM_LJpu7DM3338";

async function Log(stack, level, pkg, message) {
  try {
    const response = await axios.post(
      LOG_API,
      {
        stack: stack,
        level: level,
        package: pkg,
        message: message,
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Log sent:", response.data);
  } catch (error) {
    console.error("Logging failed:", error.response?.data || error.message);
  }
}

module.exports = Log;