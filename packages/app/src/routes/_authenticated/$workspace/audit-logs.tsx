import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$workspace/audit-logs",
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/$workspace/_workspace/audit-logs"!</div>;
}
