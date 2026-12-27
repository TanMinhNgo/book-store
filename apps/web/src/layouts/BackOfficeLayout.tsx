import { Link, NavLink, Outlet } from "react-router-dom";

const items = [
  { to: "/admin", label: "Tổng quan", end: true },
  { to: "/admin/orders", label: "Đơn hàng", end: false },
  { to: "/admin/products", label: "Sách", end: false },
  { to: "/admin/users", label: "Người dùng", end: false },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800"}`;

export function BackOfficeLayout() {
  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="w-60 shrink-0 bg-slate-900 p-4">
        <Link to="/admin" className="mb-6 block text-lg font-bold text-white">Quản trị</Link>
        <nav aria-label="Quản trị">
          <ul className="space-y-1">
            {items.map(item => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={linkClass}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Link to="/" className="mt-6 block px-3 text-sm text-slate-400 hover:text-white">← Về cửa hàng</Link>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
