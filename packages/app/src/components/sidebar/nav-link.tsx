import { Sidebar } from "@cloudflare/kumo";
import { createLink, type LinkComponent } from "@tanstack/react-router";

const CreatedLinkComponent = createLink(Sidebar.MenuButton);

export const SidebarMenuLink: LinkComponent<typeof Sidebar.MenuButton> = (
  props,
) => {
  return <CreatedLinkComponent preload={"intent"} {...props} />;
};
