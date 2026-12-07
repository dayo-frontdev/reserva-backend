import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import env, { isProduction } from "../env.ts";
import * as schema from "./schema.ts";
import { remember } from "@epic-web/remember";

const creatPool = () =>
  new Pool({
    connectionString: env.DATABASE_URL,
  });

let client;

if (isProduction()) {
  client = creatPool();
} else {
  client = remember("dbPool", () => creatPool());
}

export const db = drizzle({ client, schema });
export default db;
