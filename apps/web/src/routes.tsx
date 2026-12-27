import type { RouteObject } from "react-router-dom";
import { StorefrontLayout } from "./layouts/StorefrontLayout";
import { BackOfficeLayout } from "./layouts/BackOfficeLayout";
import { HomePage } from "./pages/HomePage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { DashboardPage } from "./pages/admin/DashboardPage";
import { ErrorState } from "./components/states/ErrorState";

const routeError = <ErrorState title="Không thể hiển thị trang" message="Đã có lỗi khi tải trang. Vui lòng thử lại." />;

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <StorefrontLayout />,
    errorElement: routeError,
    children: [
      { index: true, element: <HomePage /> },
      { path: "cart", element: <PlaceholderPage title="Giỏ hàng" /> },
      { path: "account", element: <PlaceholderPage title="Tài khoản" /> },
    ],
  },
  {
    path: "/admin",
    element: <BackOfficeLayout />,
    errorElement: routeError,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "orders", element: <PlaceholderPage title="Đơn hàng" /> },
      { path: "products", element: <PlaceholderPage title="Sách" /> },
      { path: "users", element: <PlaceholderPage title="Người dùng" /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];

/** Bật sẵn các hành vi của React Router v7 để tránh cảnh báo. */
export const routerFuture = {
  v7_relativeSplatPath: true,
  v7_fetcherPersist: true,
  v7_normalizeFormMethod: true,
  v7_partialHydration: true,
  v7_skipActionErrorStatus: true,
} as const;
