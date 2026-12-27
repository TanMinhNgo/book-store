import { describe, expect, it, vi } from "vitest";
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { healthSchema } from "@app/shared";
import { createApiClient, DEFAULT_API_URL, resolveApiBaseUrl } from "../src/api/client";
import { ApiError, getErrorMessage, normalizeError } from "../src/api/errors";
import { tokenStorage } from "../src/api/tokenStorage";

function respond(status: number, data: unknown, seen: InternalAxiosRequestConfig[] = []): AxiosAdapter {
  return async config => {
    seen.push(config);
    const response: AxiosResponse = { data, status, statusText: "", headers: {}, config };
    if (status >= 200 && status < 300) return response;
    throw new AxiosError(`Request failed with status code ${status}`, AxiosError.ERR_BAD_RESPONSE,
      config, null, response);
  };
}

async function rejection(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    return error as ApiError;
  }
  throw new Error("Expected promise to reject");
}

describe("resolveApiBaseUrl", () => {
  it("đọc VITE_API_URL và bỏ dấu / cuối", () => {
    expect(resolveApiBaseUrl({ VITE_API_URL: "https://api.example.vn/" })).toBe("https://api.example.vn");
  });

  it("dùng giá trị mặc định khi chưa đặt biến", () => {
    expect(resolveApiBaseUrl({})).toBe(DEFAULT_API_URL);
    expect(resolveApiBaseUrl({ VITE_API_URL: "  " })).toBe(DEFAULT_API_URL);
  });

  it("đọc từ import.meta.env khi không truyền tham số", () => {
    vi.stubEnv("VITE_API_URL", "http://env.example:4000");
    expect(resolveApiBaseUrl()).toBe("http://env.example:4000");
  });

  it("client dùng base URL từ VITE_API_URL", async () => {
    vi.stubEnv("VITE_API_URL", "http://env.example:4000/");
    const seen: InternalAxiosRequestConfig[] = [];
    const client = createApiClient({ adapter: respond(200, { status: "ok" }, seen) });
    await client.get("/api/health", healthSchema);
    expect(seen[0].baseURL).toBe("http://env.example:4000");
    expect(seen[0].url).toBe("/api/health");
  });
});

describe("gắn JWT", () => {
  it("gắn Authorization: Bearer khi có token", async () => {
    const seen: InternalAxiosRequestConfig[] = [];
    const client = createApiClient({
      baseURL: "http://api.test",
      getToken: () => "jwt-123",
      adapter: respond(200, { status: "ok" }, seen),
    });
    await expect(client.get("/api/health", healthSchema)).resolves.toEqual({ status: "ok" });
    expect(seen[0].headers.get("Authorization")).toBe("Bearer jwt-123");
  });

  it("không gắn header khi chưa đăng nhập", async () => {
    const seen: InternalAxiosRequestConfig[] = [];
    const client = createApiClient({
      baseURL: "http://api.test",
      getToken: () => null,
      adapter: respond(200, { status: "ok" }, seen),
    });
    await client.get("/api/health", healthSchema);
    expect(seen[0].headers.has("Authorization")).toBe(false);
  });

  it("mặc định đọc token từ localStorage", async () => {
    tokenStorage.set("stored-token");
    const seen: InternalAxiosRequestConfig[] = [];
    const client = createApiClient({ baseURL: "http://api.test", adapter: respond(200, { status: "ok" }, seen) });
    await client.get("/api/health", healthSchema);
    expect(seen[0].headers.get("Authorization")).toBe("Bearer stored-token");
  });
});

describe("chuẩn hóa lỗi", () => {
  it("đọc lỗi theo định dạng { error: { code, message, details } } của BE", async () => {
    const details = { fieldErrors: { title: ["Required"] } };
    const client = createApiClient({
      baseURL: "http://api.test",
      adapter: respond(400, { error: { code: "INVALID_BODY", message: "Invalid request body", details } }),
    });
    const error = await rejection(client.post("/api/books", {}, healthSchema));
    expect(error).toMatchObject({ status: 400, code: "INVALID_BODY", message: "Invalid request body", details });
    expect(getErrorMessage(error)).toBe("Dữ liệu gửi lên không hợp lệ.");
  });

  it("gọi onUnauthorized khi nhận 401", async () => {
    const onUnauthorized = vi.fn();
    const client = createApiClient({
      baseURL: "http://api.test",
      getToken: () => "expired",
      onUnauthorized,
      adapter: respond(401, { error: { code: "UNAUTHORIZED", message: "Token expired", details: null } }),
    });
    const error = await rejection(client.get("/api/me", healthSchema));
    expect(error.status).toBe(401);
    expect(onUnauthorized).toHaveBeenCalledWith(error);
  });

  it("suy ra mã lỗi khi body không đúng định dạng", async () => {
    const client = createApiClient({ baseURL: "http://api.test", adapter: respond(502, "<html>Bad Gateway</html>") });
    const error = await rejection(client.get("/api/health", healthSchema));
    expect(error).toMatchObject({ status: 502, code: "INTERNAL_ERROR" });
    expect(getErrorMessage(error)).toBe("Máy chủ đang gặp sự cố. Vui lòng thử lại sau.");
  });

  it("báo lỗi mạng khi không có phản hồi", async () => {
    const client = createApiClient({
      baseURL: "http://api.test",
      adapter: async config => { throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config); },
    });
    const error = await rejection(client.get("/api/health", healthSchema));
    expect(error).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
    expect(getErrorMessage(error)).toMatch(/Không thể kết nối/);
  });

  it("báo hết thời gian chờ", async () => {
    const client = createApiClient({
      baseURL: "http://api.test",
      adapter: async config => { throw new AxiosError("timeout", AxiosError.ECONNABORTED, config); },
    });
    const error = await rejection(client.get("/api/health", healthSchema));
    expect(error.code).toBe("TIMEOUT");
  });

  it("báo INVALID_RESPONSE khi dữ liệu không khớp schema dùng chung", async () => {
    const client = createApiClient({ baseURL: "http://api.test", adapter: respond(200, { status: "down" }) });
    const error = await rejection(client.get("/api/health", healthSchema));
    expect(error.code).toBe("INVALID_RESPONSE");
  });

  it("normalizeError xử lý lỗi không phải của axios", () => {
    expect(normalizeError(new Error("boom"))).toMatchObject({ status: 0, code: "UNKNOWN_ERROR", message: "boom" });
    const existing = new ApiError(404, "NOT_FOUND", "Route not found");
    expect(normalizeError(existing)).toBe(existing);
  });
});
