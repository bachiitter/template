import { api } from "./api";
import { auth } from "./auth";

new sst.cloudflare.StaticSiteV2("Web", {
  build: {
    command: "pnpm build",
    output: "dist",
  },
  path: "packages/app",
  environment: {
    VITE_API_URL: api.url.apply((url) => url!),
    VITE_AUTH_URL: auth.url.apply((url) => url!),
  },
  notFound: "single-page-application",
});
