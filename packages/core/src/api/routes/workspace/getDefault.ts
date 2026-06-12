import { and, asc, eq, isNull } from "drizzle-orm";
import { WorkspaceMemberTable, WorkspaceTable } from "../../../db/schema";
import { requireAuth, t } from "../../trpc";
import { parse } from "cookie";

export const getDefaultWorkspace = t.procedure
  .use(requireAuth)
  .query(async ({ ctx }) => {
    const { db, user } = ctx;

    const cookies = parse(ctx.req.headers.get("Cookie") || "");
    const lastWorkspace = cookies.last_workspace_slug;

    if (lastWorkspace) {
      return {
        slug: lastWorkspace,
      };
    }

    const [workspace] = await db
      .select({
        slug: WorkspaceTable.slug,
      })
      .from(WorkspaceMemberTable)
      .innerJoin(
        WorkspaceTable,
        eq(WorkspaceMemberTable.workspaceId, WorkspaceTable.id),
      )
      .where(
        and(
          eq(WorkspaceMemberTable.userId, user.id),
          isNull(WorkspaceMemberTable.deletedAt),
          isNull(WorkspaceTable.deletedAt),
        ),
      )
      .orderBy(asc(WorkspaceMemberTable.createdAt))
      .limit(1);

    return workspace;
  });
