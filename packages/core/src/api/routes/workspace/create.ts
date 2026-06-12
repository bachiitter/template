import * as z from "zod";
import { WorkspaceMemberTable, WorkspaceTable } from "../../../db/schema";
import { newId } from "../../../utils/id";
import { requireAuth, t } from "../../trpc";

export const createWorkspace = t.procedure
  .use(requireAuth)
  .input(
    z.object({
      name: z.string().min(3).max(32),
      slug: z
        .string()
        .min(3)
        .max(32)
        .toLowerCase()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    }),
  )
  .mutation(async ({ ctx, input }) => {
    const { db, user } = ctx;

    const workspaceId = newId("workspace");

    const [workspace] = await db.batch([
      db
        .insert(WorkspaceTable)
        .values({
          id: workspaceId,
          name: input.name,
          slug: input.slug,
        })
        .returning(),
      db.insert(WorkspaceMemberTable).values({
        workspaceId,
        userId: user.id,
        role: "admin",
      }),
    ]);

    return workspace[0];
  });
