import { useHealthQuery } from "../../api/health";
import { QueryBoundary } from "../../components/states/QueryBoundary";

export function DashboardPage() {
  const health = useHealthQuery();
  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Tổng quan</h1>
      <QueryBoundary query={health} loadingMessage="Đang kiểm tra máy chủ...">
        {() => <p className="text-emerald-700">Máy chủ: hoạt động bình thường</p>}
      </QueryBoundary>
    </section>
  );
}
