import "dotenv/config";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

function startupConfig() {
  try {
    return loadConfig();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Invalid environment configuration");
    process.exit(1);
  }
}

const { PORT, CORS_ORIGIN } = startupConfig();
createApp(CORS_ORIGIN).listen(PORT, () => console.info("API listening on port", PORT));
