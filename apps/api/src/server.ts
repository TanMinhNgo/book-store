import "dotenv/config";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const { PORT, CORS_ORIGIN } = loadConfig();
createApp(CORS_ORIGIN).listen(PORT, () => console.info("API listening on port", PORT));
