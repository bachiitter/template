import { defineConfig } from "drizzle-kit";
import { Resource } from "sst";

export default defineConfig({
  out: "./migrations",
  schema: "./src/db/schema.ts",
  strict: true,
  verbose: true,
  dialect: "sqlite",
  driver: "d1-http",
  dbCredentials: {
    databaseId: Resource.DATABASE_ID.value,
    accountId: Resource.CLOUDFLARE_ACCOUNT_ID.value,
    token: Resource.CLOUDFLARE_API_KEY.value,
  },
});
