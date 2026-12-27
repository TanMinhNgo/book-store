import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppProviders } from "./AppProviders";
import { routes, routerFuture } from "./routes";
import "./index.css";

const router = createBrowserRouter(routes, { future: routerFuture });

const root = document.getElementById("root");
if (!root) throw new Error("Không tìm thấy phần tử #root");

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </AppProviders>
  </StrictMode>,
);
