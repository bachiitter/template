import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export const client = (database: D1Database | D1DatabaseSession) =>
  drizzle(database, {
    schema,
  });
