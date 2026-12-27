const TOKEN_KEY = "access_token";

export interface TokenStorage {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}

/** Lưu JWT trong localStorage. Bỏ qua lỗi khi trình duyệt chặn storage. */
export const tokenStorage: TokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // ignore
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  },
};
