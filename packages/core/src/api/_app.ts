import { getUser } from "./routes/user/getUser";
import { createWorkspace } from "./routes/workspace/create";
import { getDefaultWorkspace } from "./routes/workspace/getDefault";
import { getWorkspaceBySlug } from "./routes/workspace/getBySlug";
import { listWorkspaces } from "./routes/workspace/list";
import { createTRPCRouter } from "./trpc";

export const appRouter = createTRPCRouter({
  workspace: {
    list: listWorkspaces,
    create: createWorkspace,
    getBySlug: getWorkspaceBySlug,
    getDefault: getDefaultWorkspace,
  },
  user: {
    get: getUser,
  },
});

export type AppRouter = typeof appRouter;
