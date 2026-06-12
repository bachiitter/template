import { and, eq, isNull } from "drizzle-orm";
import { WorkspaceMemberTable, WorkspaceTable } from "../../../db/schema";
import { requireAuth, t } from "../../trpc";

export const listWorkspaces = t.procedure
  .use(requireAuth)
  .query(async ({ ctx }) => {
    const { db, user } = ctx;

    return db
      .select({
        id: WorkspaceTable.id,
        name: WorkspaceTable.name,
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
          isNull(WorkspaceTable.deletedAt),
          isNull(WorkspaceMemberTable.deletedAt),
        ),
      );
  });
