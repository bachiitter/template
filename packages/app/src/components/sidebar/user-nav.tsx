import { Avatar } from "@cloudflare/kumo/primitives/avatar";
import { DropdownMenu, Button, cn } from "@cloudflare/kumo";
import {
  CaretUpIcon,
  SignOutIcon,
  SwatchesIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { api } from "~/utils/trpc";
import { useTheme } from "next-themes";

export function UserNav() {
  const { data: user } = useSuspenseQuery(api.user.get.queryOptions());

  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        render={
          <Button
            variant="ghost"
            className="justify-between w-full h-auto py-2"
          >
            <div className="inline-flex gap-3 items-center">
              <Avatar.Root
                className={cn(
                  "group/avatar relative flex size-6 shrink-0 overflow-hidden rounded-full select-none ring ring-kumo-hairline",
                )}
              >
                <Avatar.Image
                  src={user?.image || ""}
                  className={cn("aspect-square size-full")}
                />
                <Avatar.Fallback
                  className={cn(
                    "flex size-full items-center justify-center rounded-full bg-kumo-control text-sm text-kumo-subtle",
                  )}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar.Fallback>
              </Avatar.Root>
              <span>{user?.name}</span>
            </div>
            <CaretUpIcon />
          </Button>
        }
      />
      <DropdownMenu.Content className="w-(--anchor-width)">
        <DropdownMenu.Item icon={UserIcon}>Profile</DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger icon={SwatchesIcon}>
            Theme
          </DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.RadioGroup value={theme} onValueChange={setTheme}>
              <DropdownMenu.RadioItem value="system">
                System
                <DropdownMenu.RadioItemIndicator />
              </DropdownMenu.RadioItem>
              <DropdownMenu.RadioItem value="light">
                Light
                <DropdownMenu.RadioItemIndicator />
              </DropdownMenu.RadioItem>
              <DropdownMenu.RadioItem value="dark">
                Dark
                <DropdownMenu.RadioItemIndicator />
              </DropdownMenu.RadioItem>
            </DropdownMenu.RadioGroup>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={SignOutIcon} variant="danger">
          Log out
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
