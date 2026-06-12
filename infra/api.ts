import { auth, authServiceUrl } from "./auth";
import { versionMetadata } from "./bindings";
import { database } from "./database";
import { assetsBucket, sessionKv } from "./storage";
import { COMPATIBILITY_DATE } from "./utils";

export const api = new sst.cloudflare.Worker("Api", {
  handler: "packages/functions/src/api.ts",
  url: true,
  compatibility: {
    date: COMPATIBILITY_DATE,
  },
  link: [
    assetsBucket,
    auth,
    authServiceUrl,
    database,
    sessionKv,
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
