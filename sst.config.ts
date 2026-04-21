/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "template",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "cloudflare",
      providers: {},
    };
  },
  async run() {
    sst.Linkable.wrap(cloudflare.DnsRecord, (record) => ({
      properties: {
        url: $interpolate`https://${record.name}`,
      },
    }));
    const { api } = await import("./infra/api.js");

    return {
      "Api       ->": api.url,
    };
  },
});
