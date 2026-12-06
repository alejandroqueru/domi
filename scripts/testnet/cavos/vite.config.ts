import { fileURLToPath } from "node:url";
import { getRequestListener } from "@hono/node-server";
import { defineConfig, type Plugin } from "vite";
import { api } from "./api";

const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const CHECKS_PORT = 5173;

function testnetApi(): Plugin {
  const listener = getRequestListener(api.fetch);

  return {
    name: "domi-testnet-api",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.startsWith("/api/")) {
          listener(request, response);

          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  envDir: repoRoot,
  envPrefix: "NEXT_PUBLIC_",
  plugins: [testnetApi()],
  server: { port: CHECKS_PORT, strictPort: true },
});
