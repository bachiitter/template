import { secret } from "./secret";

export const assetsBucket = new sst.cloudflare.Bucket("AssetsBucket");

new cloudflare.R2BucketCors("AssetsBucketCorsConfig", {
  accountId: secret.CLOUDFLARE_ACCOUNT_ID.value,
  bucketName: assetsBucket.name,
  rules: [
    {
      allowed: {
        origins: ["*"],
        headers: ["Accept", "Accept-Language", "Content-Language", "Range"],
        methods: ["GET", "HEAD"],
      },
      exposeHeaders: [
        "Content-Length",
        "Content-Type",
        "Content-Range",
        "Accept-Ranges",
        "ETag",
        "Last-Modified",
      ],
      maxAgeSeconds: 86400,
    },
  ],
});

export const sessionKv = new sst.cloudflare.Kv("SessionKv");
