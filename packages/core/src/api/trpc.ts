import { initTRPC, TRPCError } from "@trpc/server";
import { Resource } from "sst";
import Superjson from "superjson";
import * as z from "zod";
import { WorkspaceMemberTable, WorkspaceTable } from "../db/schema";
import { client } from "../db/client";
import { and, eq, isNull } from "drizzle-orm";
import { createClient } from "@kagii/openauth/client";
import { authSubjects as subjects } from "../subjects";

type UnauthenticatedSession = {
  isAuthenticated: false;
};

type AuthenticatedSession = {
  isAuthenticated: true;
  data: {
    userId: string;
  };
};

export type SessionResponse = UnauthenticatedSession | AuthenticatedSession;

interface CreateContextFnOptions {
  req: Request;
  res: Response;
}

export async function createContext({ req, res }: CreateContextFnOptions) {
  const db = client(Resource.Database.withSession());

  return {
    req,
    res,
    db,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

export const t = initTRPC.context<Context>().create({
  transformer: Superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof z.ZodError
            ? z.flattenError(error.cause as z.ZodError<Record<string, unknown>>)
            : null,
      },
    };
  },
  isDev: !Resource.App.stage.includes("prod"),
});

export const requireAuth = t.middleware(async ({ ctx, next }) => {
  const auth = createClient({
    clientID: "template",
    fetch: (input, init) => Resource.Auth.fetch(input, init),
    issuer: Resource.AuthServiceUrl.value,
  });

  async function getSession(req: Request): Promise<SessionResponse> {
    const header = req.headers.get("authorization");

    const token = header?.split(" ")[1];

    if (!token) {
      return {
        isAuthenticated: false,
      };
    }

    const res = await auth.verify(subjects, token);

    if (res.err) {
      return {
        isAuthenticated: false,
      };
    }

    return {
      isAuthenticated: true,
      data: {
        userId: res.subject.properties.id,
      },
    };
  }

  const session = await getSession(ctx.req);

  if (!session.isAuthenticated) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: {
        id: session.data.userId,
      },
    },
  });
});

export const workspaceProcedure = t.procedure
  .use(requireAuth)
  .input(
    z.object({
      workspaceId: z.string(),
    }),
  )
  .use(async ({ ctx, input, next }) => {
    const { db, user } = ctx;

    const [membership] = await db
      .select({
        role: WorkspaceMemberTable.role,
      })
      .from(WorkspaceMemberTable)
      .innerJoin(
        WorkspaceTable,
        eq(WorkspaceMemberTable.workspaceId, WorkspaceTable.id),
      )
      .where(
        and(
          eq(WorkspaceMemberTable.workspaceId, input.workspaceId),
          isNull(WorkspaceTable.deletedAt),
          eq(WorkspaceMemberTable.userId, user.id),
          isNull(WorkspaceMemberTable.deletedAt),
        ),
      );

    if (!membership) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You do not have access to this workspace.",
      });
    }

    return next({
      ctx: {
        ...ctx,
        workspace: {
          id: input.workspaceId,
          role: membership.role,
        },
      },
    });
  });

export const createTRPCRouter = t.router;

export * from "@trpc/server/adapters/fetch";
export * from "@trpc/server/http";
