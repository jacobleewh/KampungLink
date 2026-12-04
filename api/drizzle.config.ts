import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Read api/.env if present (Node 20.12+); otherwise use the docker-compose database.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "mysql://kl:kl@localhost:3306/kampunglink",
  },
  strict: true,
  verbose: true,
});
