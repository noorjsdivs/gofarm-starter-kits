import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/** `next dev` reads the monorepo's shared root `.env` (the full version does the same). */
function loadRootEnvForDev(phase: string) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return;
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

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The shared UI kit ships TypeScript/TSX source; Next compiles it with the app.
  transpilePackages: ["@gofarm/ui"],
  poweredByHeader: false,
  images: {
    // Sample images are hosted on ImageKit, like the full version's uploads.
    remotePatterns: [{ protocol: "https", hostname: "ik.imagekit.io" }],
  },
};

export default function config(phase: string): NextConfig {
  loadRootEnvForDev(phase);
  return nextConfig;
}
