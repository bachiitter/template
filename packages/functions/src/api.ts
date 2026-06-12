import { createContext, fetchRequestHandler } from "@template/core/api/trpc";
import { ApiError } from "@template/core/errors/http";
import { Hono } from "hono";
import { appRouter as router } from "@template/core/api/_app";
import { cors } from "hono/cors";
import { etag } from "hono/etag";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { timing } from "hono/timing";

export default {
  async fetch(req: Request) {
    const app = new Hono().basePath("/api");

    app.use(
      "*",
      cors({
        origin: "*",
        allowMethods: ["GET", "POST"],
        allowHeaders: ["Content-Type", "Authorization"],
        credentials: true,
        maxAge: 600,
      }),
    );
    // app.use(etag());
    // app.use(requestId());
    app.use(timing());
    // app.use(secureHeaders());

    app.on(["GET", "POST"], "/trpc/*", (c) => {
      return fetchRequestHandler({
        endpoint: "api/trpc",
        req: c.req.raw,
        router,
        createContext: () => createContext({ req: c.req.raw, res: c.res }),
      });
    });

    app.notFound((c) => {
      return c.json(
        new ApiError({
          code: "not_found",
          message: `Route "${c.req.method} ${c.req.path}" not found.`,
        }),
        404,
      );
    });

    return app.fetch(req);
  },
};
