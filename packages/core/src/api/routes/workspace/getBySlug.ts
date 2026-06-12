import { and, eq, exists, isNull, sql } from "drizzle-orm";
import { WorkspaceMemberTable, WorkspaceTable } from "../../../db/schema";
import { requireAuth, t } from "../../trpc";
import * as z from "zod";
import { TRPCError } from "@trpc/server";
import { serialize } from "cookie";

export const getWorkspaceBySlug = t.procedure
  .use(requireAuth)
  .input(
    z
      .string()
      .min(3)
      .max(32)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  )
  .query(async ({ ctx, input: slug }) => {
    const { db, user } = ctx;

    const [workspace] = await db
      .select({
        id: WorkspaceTable.id,
        name: WorkspaceTable.name,
        slug: WorkspaceTable.slug,
        hasAccess: sql<boolean>`${exists(
          db
            .select({ value: sql`true` })
            .from(WorkspaceMemberTable)
            .where(
              and(
                eq(WorkspaceMemberTable.workspaceId, WorkspaceTable.id),
                eq(WorkspaceMemberTable.userId, user.id),
                isNull(WorkspaceMemberTable.deletedAt),
              ),
            ),
        )}`.mapWith(Boolean),
      })
      .from(WorkspaceTable)
      .where(
        and(eq(WorkspaceTable.slug, slug), isNull(WorkspaceTable.deletedAt)),
      );

    if (!workspace) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Workspace not found.",
      });
    }

    if (!workspace.hasAccess) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You do not have access to this workspace.",
      });
    }

    const lastSeenWorkspaceCookie = serialize(
      "last_workspace_slug",
      workspace.slug,
      {
        path: "/",
        sameSite: "lax",
        httpOnly: true,
        maxAge: 31536000,
      },
    );

    ctx.res.headers.append("Set-Cookie", lastSeenWorkspaceCookie);

    return {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
    };
  });
