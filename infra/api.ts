import { COMPATIBILITY_DATE } from "./utils";

export const api = new sst.cloudflare.Worker("Api", {
  handler: "packages/functions/src/api.ts",
  url: true,
  placement: {
    mode: "smart",
  },
  compatibility: {
    date: COMPATIBILITY_DATE,
  },
  link: [],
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
