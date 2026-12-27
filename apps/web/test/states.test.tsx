import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoadingState } from "../src/components/states/LoadingState";
import { ErrorState } from "../src/components/states/ErrorState";
import { ApiError } from "../src/api/errors";

describe("state dùng chung", () => {
  it("LoadingState có thông báo mặc định tiếng Việt", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status")).toHaveTextContent("Đang tải...");
  });

  it("ErrorState hiển thị thông báo theo mã lỗi và nút thử lại", async () => {
    const onRetry = vi.fn();
    render(<ErrorState error={new ApiError(403, "FORBIDDEN", "Forbidden")} onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Bạn không có quyền thực hiện thao tác này.");
    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("ErrorState không có nút thử lại khi không truyền onRetry", () => {
    render(<ErrorState message="Lỗi tùy chỉnh" />);
    expect(screen.getByText("Lỗi tùy chỉnh")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
