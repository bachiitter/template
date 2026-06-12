import { Sidebar } from "@cloudflare/kumo";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { UserNav } from "./user-nav";

import type { ReactNode } from "react";

export function AppSidebar({ children }: { children: ReactNode }) {
  return (
    <Sidebar>
      <Sidebar.Header>
        <WorkspaceSwitcher />
      </Sidebar.Header>
      <Sidebar.Content>{children}</Sidebar.Content>
      <Sidebar.Footer>
        <UserNav />
      </Sidebar.Footer>
    </Sidebar>
  );
}
