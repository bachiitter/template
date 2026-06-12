import { versionMetadata } from "./bindings";
import { database } from "./database";
import { secret } from "./secret";
import { sessionKv } from "./storage";
import { COMPATIBILITY_DATE } from "./utils";

export const auth = new sst.cloudflare.Worker("Auth", {
  handler: "packages/functions/src/auth.ts",
  url: true,
  compatibility: {
    date: COMPATIBILITY_DATE,
  },
  link: [
    database,
    sessionKv,
    secret.GOOGLE_CLIENT_ID,
    secret.GOOGLE_CLIENT_SECRET,
    versionMetadata,
  ],
  transform: {
    worker: {
      observability: {
        enabled: true,
        logs: {
          enabled: true,
          invocationLogs: false,
          persist: true,
          headSamplingRate: 1,
        },
        headSamplingRate: 1,
      },
    },
  },
});

export const authServiceUrl = new sst.Linkable("AuthServiceUrl", {
  properties: {
    value: auth.url.apply((url) => url!),
  },
});
