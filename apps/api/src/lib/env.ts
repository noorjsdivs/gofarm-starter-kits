import { existsSync } from "node:fs";
import path from "node:path";

/** Load the monorepo root `.env` (shared by every app) when it exists. */
function loadRootEnv() {
  let dir = process.cwd();
  for (let depth = 0; depth < 5; depth += 1) {
    if (existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
      const file = path.join(dir, ".env");
      if (existsSync(file)) process.loadEnvFile(file);
      return;
    }
    dir = path.dirname(dir);
  }
}

loadRootEnv();

export const env = {
  port: Number(process.env.API_PORT ?? 8000),
  corsOrigins: (
    process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001,http://localhost:3002"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
