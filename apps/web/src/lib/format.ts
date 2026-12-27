const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

/** Định dạng số tiền theo VND, ví dụ 120000 -> "120.000 ₫". Trả "—" nếu không phải số hữu hạn. */
export function formatVND(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  return vndFormatter.format(amount);
}
