export const secret = {
  CLOUDFLARE_ACCOUNT_ID: new sst.Secret(
    "CLOUDFLARE_ACCOUNT_ID",
    process.env.CLOUDFLARE_DEFAULT_ACCOUNT_ID,
  ),
  CLOUDFLARE_API_KEY: new sst.Secret(
    "CLOUDFLARE_API_KEY",
    process.env.CLOUDFLARE_API_TOKEN,
  ),
  GOOGLE_CLIENT_ID: new sst.Secret("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: new sst.Secret("GOOGLE_CLIENT_SECRET"),
};

export const allSecrets = [...Object.values(secret)];
