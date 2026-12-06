import { serve } from "@hono/node-server";
import { createApp } from "./app";

const DEV_PORT = 4000;

serve({ fetch: createApp().fetch, port: DEV_PORT });
