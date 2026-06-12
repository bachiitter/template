import { Sidebar, SidebarTrigger } from "@cloudflare/kumo";
import {
  CreditCardIcon,
  GearIcon,
  HouseLineIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { isTRPCClientError } from "@trpc/client";
import { AppSidebar } from "~/components/sidebar/app-sidebar";
import { SidebarMenuLink } from "~/components/sidebar/nav-link";

export const Route = createFileRoute("/_authenticated/$workspace")({
  beforeLoad: async ({ context, params }) => {
    try {
      const workspace = await context.queryClient.ensureQueryData(
        context.api.workspace.getBySlug.queryOptions(params.workspace),
      );

      return {
        workspaceId: workspace.id,
      };
    } catch (error) {
      if (isTRPCClientError(error) && error.data?.code === "NOT_FOUND") {
        throw notFound();
      }
      // if (isTRPCClientError(error) && error.data?.code === "FORBIDDEN") {
      //   throw redirect({
      //     to: "/join",
      //   });
      // }
      throw error;
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const activeWorkspace = Route.useParams({
    select: (params) => params.workspace,
  });

  return (
    <>
      <AppSidebar>
        <Sidebar.Group>
          <Sidebar.Menu>
            <SidebarMenuLink
              to="/$workspace"
              params={{
                workspace: activeWorkspace,
              }}
              icon={HouseLineIcon}
            >
              Home
            </SidebarMenuLink>
            <SidebarMenuLink
              to="/$workspace/billing"
              params={{
                workspace: activeWorkspace,
              }}
              icon={CreditCardIcon}
            >
              Billing
            </SidebarMenuLink>
            <SidebarMenuLink
              to="/$workspace/members"
              params={{
                workspace: activeWorkspace,
              }}
              icon={UsersIcon}
            >
              Members
            </SidebarMenuLink>
            <SidebarMenuLink
              to="/$workspace/settings"
              params={{
                workspace: activeWorkspace,
              }}
              icon={GearIcon}
            >
              Settings
            </SidebarMenuLink>
          </Sidebar.Menu>
        </Sidebar.Group>
      </AppSidebar>
      <main className="flex-1">
        <header className="sticky top-0 w-full bg-kumo-base px-4 py-3 h-14.25 flex items-center border-b border-kumo-hairline">
          <SidebarTrigger />
        </header>
        <Outlet />
      </main>
    </>
  );
}
