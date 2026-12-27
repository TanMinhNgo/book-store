import { Spinner } from "../ui/Spinner";

export function LoadingState({ message = "Đang tải..." }: { message?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-12 text-slate-600">
      <Spinner />
      <span>{message}</span>
    </div>
  );
}
