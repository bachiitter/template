import { Button, DropdownMenu } from "@cloudflare/kumo";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { api } from "~/utils/trpc";

export function WorkspaceSwitcher() {
  const activeWorkspaceSlug = useParams({
    from: "/_authenticated/$workspace",
    select: (params) => params.workspace,
  });

  const navigate = useNavigate();

  const { data: workspaces } = useSuspenseQuery(
    api.workspace.list.queryOptions(undefined, {}),
  );

  const [activeWorkspace] = workspaces.filter(
    (w) => w.slug === activeWorkspaceSlug,
  );

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        render={
          <Button variant="ghost" className="w-full h-8 justify-between">
            {activeWorkspace?.name} <CaretDownIcon />
          </Button>
        }
      />
      <DropdownMenu.Content className="w-(--anchor-width)">
        <DropdownMenu.Group>
          {workspaces?.map((workspace) => (
            <DropdownMenu.Item
              key={workspace.id}
              className="gap-2"
              onClick={() =>
                navigate({
                  to: "/$workspace",
                  params: {
                    workspace: workspace.slug,
                  },
                })
              }
            >
              {workspace.name}
              {workspace?.slug === activeWorkspace?.slug && (
                <CheckIcon className="ml-auto size-4" />
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Group>
        <DropdownMenu.Separator />
        <DropdownMenu.Group>
          <DropdownMenu.Item
            onClick={() =>
              navigate({
                to: "/join",
              })
            }
          >
            New Workspace
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
