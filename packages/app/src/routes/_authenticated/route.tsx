import { Sidebar, SidebarRoot } from "@cloudflare/kumo";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { isTRPCClientError } from "@trpc/client";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    try {
      await context.queryClient.ensureQueryData(
        context.api.user.get.queryOptions(),
      );
    } catch (error) {
      if (isTRPCClientError(error)) {
        if (error.data?.code === "UNAUTHORIZED") {
          throw redirect({
            to: "/sign-in",
            search: {
              redirect: location.href,
            },
          });
        }

        console.error(error);
      }
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Sidebar.Provider collapsible="offcanvas" variant="sidebar" defaultOpen>
      <Outlet />
    </Sidebar.Provider>
  );
}
