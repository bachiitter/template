import { createFileRoute } from "@tanstack/react-router";
import { callback } from "~/lib/auth";

export const Route = createFileRoute("/_auth/callback")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      code: search.code as string,
      state: search.state as string,
    };
  },
  beforeLoad: async ({ search }) => {
    const { code, state } = search;
    await callback(code, state);
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_auth/callback"!</div>;
}
