import { Button, useSidebar } from "@cloudflare/kumo";
import { SidebarIcon } from "@phosphor-icons/react";

export function SidebarTrigger() {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      className="size-8 [&_svg]:size-4"
      onClick={toggleSidebar}
      variant="ghost"
      shape="square"
      aria-label="toggle-sidebar"
      icon={SidebarIcon}
    />
  );
}
