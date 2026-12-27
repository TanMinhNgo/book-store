import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { AxiosError, type AxiosAdapter } from "axios";
import { renderRoute } from "./renderRoute";
import { tokenStorage } from "../src/api/tokenStorage";

const ok: AxiosAdapter = async config => ({ data: { status: "ok" }, status: 200, statusText: "OK", headers: {}, config });
const serverError: AxiosAdapter = async config => {
  const response = {
    data: { error: { code: "INTERNAL_ERROR", message: "Internal server error", details: null } },
    status: 500, statusText: "", headers: {}, config,
  };
  throw new AxiosError("Request failed", AxiosError.ERR_BAD_RESPONSE, config, null, response);
};

describe("layout storefront", () => {
  it("có header với giỏ hàng và tài khoản", async () => {
    renderRoute("/");
    const nav = await screen.findByRole("navigation", { name: "Điều hướng chính" });
    expect(within(nav).getByRole("link", { name: /Giỏ hàng/ })).toHaveAttribute("href", "/cart");
    expect(within(nav).getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", "/account");
    expect(screen.getByRole("heading", { name: "Chào mừng đến Nhà sách" })).toBeInTheDocument();
  });

  it("hiển thị Tài khoản khi đã có token", async () => {
    tokenStorage.set("jwt");
    renderRoute("/cart");
    expect(await screen.findByRole("link", { name: "Tài khoản" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Giỏ hàng" })).toBeInTheDocument();
  });
});

describe("layout back-office", () => {
  it("có sidebar điều hướng quản trị", async () => {
    renderRoute("/admin/orders");
    const sidebar = await screen.findByRole("navigation", { name: "Quản trị" });
    for (const label of ["Tổng quan", "Đơn hàng", "Sách", "Người dùng"]) {
      expect(within(sidebar).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(within(sidebar).getByRole("link", { name: "Đơn hàng" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: "Đơn hàng" })).toBeInTheDocument();
  });

  it("hiển thị loading state dùng chung khi đang gọi API", async () => {
    renderRoute("/admin");
    expect(await screen.findByRole("status")).toHaveTextContent("Đang kiểm tra máy chủ...");
  });

  it("hiển thị dữ liệu khi API trả về", async () => {
    renderRoute("/admin", ok);
    expect(await screen.findByText("Máy chủ: hoạt động bình thường")).toBeInTheDocument();
  });

  it("hiển thị error state dùng chung khi API lỗi", async () => {
    renderRoute("/admin", serverError);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Máy chủ đang gặp sự cố. Vui lòng thử lại sau.");
    expect(within(alert).getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });
});

describe("trang 404", () => {
  it.each(["/khong-ton-tai", "/admin/khong-ton-tai"])("hiển thị 404 cho %s", async path => {
    renderRoute(path);
    expect(await screen.findByRole("heading", { name: "Không tìm thấy trang" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Về trang chủ" })).toHaveAttribute("href", "/");
  });
});
