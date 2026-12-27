import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("exits before listening and reports missing settings without a stack trace", () => {
  const server = fileURLToPath(new URL("../dist/server.js", import.meta.url));
  console.info("Runtime", process.version, process.env.npm_config_user_agent);
  const env: NodeJS.ProcessEnv = { ...process.env, DOTENV_CONFIG_PATH: server + ".missing-env" };
  delete env.PORT;
  delete env.CORS_ORIGIN;
  const result = spawnSync(process.execPath, [server], {
    env, encoding: "utf8", timeout: 3000,
  });
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(1);
  expect(result.stderr.trim()).toMatch(/^Invalid environment variables: PORT: .*CORS_ORIGIN: .*$/);
  expect(result.stdout).not.toContain("API listening");
});
