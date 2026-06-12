import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/")({
  beforeLoad: async ({ context }) => {
    const workspaces = await context.queryClient.fetchQuery(
      context.api.workspace.list.queryOptions(undefined, {}),
    );

    if (!workspaces || workspaces.length === 0) {
      throw redirect({
        to: "/join",
      });
    }

    if (workspaces.length === 1) {
      throw redirect({
        to: "/$workspace",
        params: {
          workspace: workspaces[0]?.slug,
        },
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/"!</div>;
}
