// components/providers/query-provider.tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ADMIN_PERMISSIONS_QUERY_KEY } from "@/features/admin-auth/hooks/use-permissions";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // Creating QueryClient inside useState ensures data isn't shared across different users/requests on SSR
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Always refetch on mount so client-side navigation shows fresh
            // data. Static queries override this with `staleTime: Infinity`.
            staleTime: 0,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  // A 403 means the permission changed or the department context is wrong;
  // refresh the effective permission payload so the UI re-gates.
  useEffect(() => {
    const handler = () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_PERMISSIONS_QUERY_KEY });
    };
    window.addEventListener("admin-permission-changed", handler);
    return () =>
      window.removeEventListener("admin-permission-changed", handler);
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
