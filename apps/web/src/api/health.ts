import { useQuery } from "@tanstack/react-query";
import { healthSchema, type HealthResponse } from "@app/shared";
import type { ApiClient } from "./client";
import { useApiClient } from "./ApiContext";

export function fetchHealth(client: ApiClient, signal?: AbortSignal): Promise<HealthResponse> {
  return client.get("/api/health", healthSchema, { signal });
}

export function useHealthQuery() {
  const client = useApiClient();
  return useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => fetchHealth(client, signal),
  });
}
