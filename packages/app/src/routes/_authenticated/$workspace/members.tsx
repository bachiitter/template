import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$workspace/members")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>Hello "/_authenticated/{Route.useParams().workspace}/members"!</div>
  );
}
