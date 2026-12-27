import { isAxiosError } from "axios";
import { apiErrorSchema } from "@app/shared";

/** Lỗi đã chuẩn hóa theo định dạng `{ error: { code, message, details } }` của BE. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: unknown = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const statusCodes: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "BODY_TOO_LARGE",
  415: "UNSUPPORTED_ENCODING",
  422: "UNPROCESSABLE_ENTITY",
  429: "TOO_MANY_REQUESTS",
};

/** Chuyển mọi lỗi (axios, mạng, hết thời gian, lỗi khác) thành ApiError. */
export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    const response = error.response;
    if (response) {
      const parsed = apiErrorSchema.safeParse(response.data);
      if (parsed.success) {
        const { code, message, details } = parsed.data.error;
        return new ApiError(response.status, code, message, details ?? null);
      }
      const code = statusCodes[response.status]
        ?? (response.status >= 500 ? "INTERNAL_ERROR" : "HTTP_ERROR");
      return new ApiError(response.status, code, error.message);
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError(0, "TIMEOUT", error.message);
    }
    return new ApiError(0, "NETWORK_ERROR", error.message);
  }
  const message = error instanceof Error ? error.message : String(error);
  return new ApiError(0, "UNKNOWN_ERROR", message);
}

const userMessages: Record<string, string> = {
  NETWORK_ERROR: "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại.",
  TIMEOUT: "Máy chủ phản hồi quá lâu. Vui lòng thử lại.",
  INVALID_BODY: "Dữ liệu gửi lên không hợp lệ.",
  INVALID_JSON: "Dữ liệu gửi lên không đúng định dạng.",
  INVALID_RESPONSE: "Máy chủ trả về dữ liệu không hợp lệ.",
  BAD_REQUEST: "Yêu cầu không hợp lệ.",
  BODY_TOO_LARGE: "Dữ liệu gửi lên quá lớn.",
  UNSUPPORTED_ENCODING: "Định dạng mã hóa không được hỗ trợ.",
  UNAUTHORIZED: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
  NOT_FOUND: "Không tìm thấy dữ liệu yêu cầu.",
  CONFLICT: "Dữ liệu bị xung đột. Vui lòng tải lại và thử lại.",
  TOO_MANY_REQUESTS: "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
  INTERNAL_ERROR: "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
};

/** Thông báo tiếng Việt để hiển thị cho người dùng. */
export function getErrorMessage(error: unknown): string {
  const apiError = normalizeError(error);
  return userMessages[apiError.code]
    ?? (apiError.status >= 500 ? userMessages.INTERNAL_ERROR : "Đã có lỗi xảy ra. Vui lòng thử lại.");
}
