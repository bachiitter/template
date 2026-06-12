import { DATABASE_ID } from "./database";
import { secret } from "./secret";

new sst.x.DevCommand("DrizzleStudio", {
  link: [DATABASE_ID, secret.CLOUDFLARE_ACCOUNT_ID, secret.CLOUDFLARE_API_KEY],
  dev: {
    command: "bun db:studio",
    directory: "packages/core",
    autostart: false,
  },
});
