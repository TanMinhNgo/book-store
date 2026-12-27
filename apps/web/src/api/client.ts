import axios, { type AxiosAdapter, type AxiosInstance, type AxiosRequestConfig } from "axios";
import type { ZodType as ZodSchema, ZodTypeDef } from "zod";

/** Schema zod bất kỳ cho kết quả kiểu T (đầu vào là dữ liệu thô từ API). */
export type ZodType<T> = ZodSchema<T, ZodTypeDef, unknown>;
import { ApiError, normalizeError } from "./errors";
import { tokenStorage } from "./tokenStorage";

export const DEFAULT_API_URL = "http://localhost:3000";

/** Đọc base URL từ VITE_API_URL, bỏ dấu / cuối; dùng DEFAULT_API_URL nếu chưa đặt. */
export function resolveApiBaseUrl(env: { VITE_API_URL?: string } = import.meta.env): string {
  const value = env.VITE_API_URL?.trim();
  return (value || DEFAULT_API_URL).replace(/\/+$/, "");
}

export interface ApiClientOptions {
  baseURL?: string;
  /** Trả về JWT hiện tại, hoặc null nếu chưa đăng nhập. */
  getToken?: () => string | null;
  /** Gọi khi API trả 401, ví dụ để xóa token. */
  onUnauthorized?: (error: ApiError) => void;
  timeout?: number;
  /** Cho phép thay adapter trong test. */
  adapter?: AxiosAdapter;
}

export interface ApiClient {
  axios: AxiosInstance;
  get<T>(url: string, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, body: unknown, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T>;
  put<T>(url: string, body: unknown, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, body: unknown, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T>;
}

function parseWith<T>(schema: ZodType<T>, data: unknown, status: number): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError(status, "INVALID_RESPONSE", "Invalid response body", result.error.flatten());
  }
  return result.data;
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const instance = axios.create({
    baseURL: options.baseURL ?? resolveApiBaseUrl(),
    timeout: options.timeout ?? 15_000,
    headers: { Accept: "application/json" },
    ...(options.adapter ? { adapter: options.adapter } : {}),
  });
  const getToken = options.getToken ?? (() => tokenStorage.get());

  instance.interceptors.request.use(config => {
    const token = getToken();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
    return config;
  });

  instance.interceptors.response.use(undefined, (error: unknown) => {
    // Giữ nguyên lỗi hủy request để TanStack Query xử lý đúng.
    if (axios.isCancel(error)) return Promise.reject(error);
    const apiError = normalizeError(error);
    if (apiError.status === 401) options.onUnauthorized?.(apiError);
    return Promise.reject(apiError);
  });

  return {
    axios: instance,
    async get(url, schema, config) {
      const res = await instance.get<unknown>(url, config);
      return parseWith(schema, res.data, res.status);
    },
    async post(url, body, schema, config) {
      const res = await instance.post<unknown>(url, body, config);
      return parseWith(schema, res.data, res.status);
    },
    async put(url, body, schema, config) {
      const res = await instance.put<unknown>(url, body, config);
      return parseWith(schema, res.data, res.status);
    },
    async patch(url, body, schema, config) {
      const res = await instance.patch<unknown>(url, body, config);
      return parseWith(schema, res.data, res.status);
    },
    async delete(url, schema, config) {
      const res = await instance.delete<unknown>(url, config);
      return parseWith(schema, res.data, res.status);
    },
  };
}

/** Client mặc định của ứng dụng: xóa token khi phiên hết hạn. */
export const apiClient = createApiClient({ onUnauthorized: () => tokenStorage.clear() });
