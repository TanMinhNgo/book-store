import type { ReactNode } from "react";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./ErrorState";

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  isError: boolean;
  refetch: () => unknown;
}

/** Hiển thị loading/error dùng chung cho một kết quả useQuery, rồi render children khi có dữ liệu. */
export function QueryBoundary<T>({ query, loadingMessage, children }: {
  query: QueryLike<T>;
  loadingMessage?: string;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <LoadingState message={loadingMessage} />;
  if (query.isError || query.data === undefined) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  }
  return <>{children(query.data)}</>;
}
