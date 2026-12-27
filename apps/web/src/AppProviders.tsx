import { useState, type ReactNode } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { ApiClientProvider } from "./api/ApiContext";
import { apiClient as defaultApiClient, type ApiClient } from "./api/client";
import { createQueryClient } from "./api/queryClient";

export function AppProviders({ children, apiClient = defaultApiClient, queryClient }: {
  children: ReactNode;
  apiClient?: ApiClient;
  queryClient?: QueryClient;
}) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <ApiClientProvider client={apiClient}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </ApiClientProvider>
  );
}
