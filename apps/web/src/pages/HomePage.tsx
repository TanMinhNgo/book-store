import { formatVND } from "../lib/format";

export function HomePage() {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold">Chào mừng đến Nhà sách</h1>
      <p className="text-slate-600">
        Sách mới mỗi ngày, miễn phí giao hàng cho đơn từ {formatVND(300000)}.
      </p>
    </section>
  );
}
