import { Link, NavLink, Outlet } from "react-router-dom";
import { tokenStorage } from "../api/tokenStorage";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-emerald-50 text-emerald-700" : "text-slate-700 hover:bg-slate-100"}`;

export function StorefrontHeader({ cartCount = 0 }: { cartCount?: number }) {
  const loggedIn = tokenStorage.get() !== null;
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-emerald-700">Nhà sách</Link>
        <nav aria-label="Điều hướng chính" className="flex items-center gap-1">
          <NavLink to="/" end className={navClass}>Trang chủ</NavLink>
          <NavLink to="/cart" className={navClass}>
            Giỏ hàng
            <span
              aria-label={`${cartCount} sản phẩm trong giỏ`}
              className="ml-1 rounded-full bg-emerald-600 px-2 py-0.5 text-xs text-white"
            >
              {cartCount}
            </span>
          </NavLink>
          <NavLink to="/account" className={navClass}>{loggedIn ? "Tài khoản" : "Đăng nhập"}</NavLink>
        </nav>
      </div>
    </header>
  );
}

export function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <StorefrontHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Nhà sách
      </footer>
    </div>
  );
}
