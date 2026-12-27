import { render } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import type { AxiosAdapter } from "axios";
import { AppProviders } from "../src/AppProviders";
import { createApiClient } from "../src/api/client";
import { routes, routerFuture } from "../src/routes";

/** Adapter không bao giờ trả lời: giữ query ở trạng thái loading. */
const pending: AxiosAdapter = () => new Promise<never>(() => {});

export function renderRoute(path: string, adapter: AxiosAdapter = pending) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const apiClient = createApiClient({
    baseURL: "http://api.test",
    getToken: () => null,
    adapter,
  });
  const router = createMemoryRouter(routes, { initialEntries: [path], future: routerFuture });
  return render(
    <AppProviders apiClient={apiClient} queryClient={queryClient}>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </AppProviders>,
  );
}
