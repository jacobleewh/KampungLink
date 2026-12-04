import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema.js";

export const DEFAULT_DATABASE_URL = "mysql://kl:kl@localhost:3306/kampunglink";

export function createDb(url = process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL) {
  // Store and read all times as UTC.
  const pool = mysql.createPool({ uri: url, timezone: "Z", connectionLimit: 5 });
  return { db: drizzle(pool, { schema, mode: "default" }), pool };
}

export type Db = ReturnType<typeof createDb>["db"];
export { schema };
