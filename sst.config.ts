/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "template",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "cloudflare",
      watch: ["packages/core/src/api", "packages/functions", "infra"],
      providers: {
        tls: "5.3.0",
      },
    };
  },
  async run() {
    sst.Linkable.wrap(cloudflare.DnsRecord, (record) => ({
      properties: {
        url: $interpolate`https://${record.name}`,
      },
    }));
    const { api } = await import("./infra/api.js");
    const { auth } = await import("./infra/auth.js");

    await import("./infra/app.js");
    await import("./infra/scripts.js");

    return {
      "Api       ->": api.url,
      "Auth      ->": auth.url,
    };
  },
});
