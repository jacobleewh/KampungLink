import { serve } from "@hono/node-server";
import { app } from "./app.js";

// Locally PORT is unset, so we use 8787.
// On Alibaba Cloud Function Compute (web function, custom runtime) set PORT=9000;
// FC forwards HTTP requests to that port.
const port = Number(process.env.PORT ?? 8787);
const hostname = process.env.HOST ?? "0.0.0.0";

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`api listening on http://${hostname}:${info.port}`);
});
