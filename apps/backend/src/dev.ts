import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { productionDeps } from "./production-deps";

const DEV_PORT = 4000;
const rootEnvFile = fileURLToPath(new URL("../../../.env.local", import.meta.url));

if (existsSync(rootEnvFile)) {
  process.loadEnvFile(rootEnvFile);
}

serve({ fetch: createApp(productionDeps(process.env)).fetch, port: DEV_PORT });
