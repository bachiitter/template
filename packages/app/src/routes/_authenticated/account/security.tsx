import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/account/security",
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/$workspace/account/security"!</div>;
}
