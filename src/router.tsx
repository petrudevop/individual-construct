import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: false,
    },
  },
});

export const getRouter = async () => {
  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreloadStaleTime: 0,
    hydrate: async () => {},
  });

  // Pre-load routes on client to populate matchesId before TanStack Start
  // calls hydrate() — prevents "Invariant failed" caused by null-char
  // corruption in dehydrateSsrMatchId during HTML serialization
  if (typeof window !== "undefined") {
    try {
      await router.load();
    } catch {
      // ignore — router will fall back to client render
    }
  }

  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
