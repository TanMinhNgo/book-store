import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "./errors";

/** Không thử lại với lỗi 4xx; lỗi mạng/5xx thử lại tối đa 2 lần. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, staleTime: 30_000, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });
}
