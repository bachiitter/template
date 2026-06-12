import type { AppRouter } from "@template/core/api/_app";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import {
  createTRPCClient,
  httpBatchLink,
  httpLink,
  isNonJsonSerializable,
  splitLink,
} from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import Superjson from "superjson";
import { getAccessToken } from "~/lib/auth";

const API_URL = `${import.meta.env.VITE_API_URL}/api/trpc`;

const trpcClient = createTRPCClient<AppRouter>({
  links: [
    splitLink({
      condition: (op) => isNonJsonSerializable(op.input),
      true: httpLink({
        url: API_URL,
        async headers() {
          const token = await getAccessToken();
          if (!token) return {};

          return {
            Authorization: `Bearer ${token}`,
          };
        },
        async fetch(url, options) {
          const response = await fetch(url, {
            ...options,
          });
          return response;
        },

        transformer: {
          serialize: (data) => data,
          deserialize: (data) => Superjson.deserialize(data),
        },
      }),
      false: httpBatchLink({
        url: API_URL,
        async fetch(url, options) {
          const response = await fetch(url, {
            ...options,
          });
          return response;
        },
        async headers() {
          const token = await getAccessToken();
          if (!token) return {};

          return {
            Authorization: `Bearer ${token}`,
          };
        },
        transformer: Superjson,
      }),
    }),
  ],
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000, // 5 minutes - explicit gc time for memory management
    },
    dehydrate: { serializeData: Superjson.serialize },
    hydrate: { deserializeData: Superjson.deserialize },
  },
  queryCache: new QueryCache(),
});

export const api = createTRPCOptionsProxy<AppRouter>({
  client: trpcClient,
  queryClient,
});
