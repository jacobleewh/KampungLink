import { Hono } from "hono";

// The Hono app holds routes only. It knows nothing about how it is served,
// so the same app runs under Node locally and on Function Compute.
export const app = new Hono();

app.get("/health", (c) => c.json({ ok: true }));
