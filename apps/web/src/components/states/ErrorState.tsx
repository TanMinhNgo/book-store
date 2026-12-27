import { getErrorMessage } from "../../api/errors";
import { Button } from "../ui/Button";

export interface ErrorStateProps {
  error?: unknown;
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ error, title = "Đã có lỗi xảy ra", message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center">
      <h2 className="text-lg font-semibold text-red-700">{title}</h2>
      <p className="text-slate-600">{message ?? getErrorMessage(error)}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Thử lại</Button>}
    </div>
  );
}
