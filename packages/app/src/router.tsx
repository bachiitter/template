import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRouter as createTanstackRouter,
  ErrorComponent,
} from "@tanstack/react-router";
import { routeTree } from "~/routeTree.gen";
import { api, queryClient } from "~/utils/trpc";

export const router = createTanstackRouter({
  routeTree,
  context: {
    api,
    queryClient,
  },
  defaultPreload: false,
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultErrorComponent: ErrorComponent,
  Wrap: (props: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {props.children}
    </QueryClientProvider>
  ),
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
