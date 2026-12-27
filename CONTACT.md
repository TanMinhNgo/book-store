# be-01 · Khung API và npm workspaces

Đã tạo packages/shared, apps/api và apps/web. Workspace web chỉ xuất lại các hợp đồng dùng chung. Script pretest chạy build cả ba workspace theo thứ tự shared, API, web để test khởi động luôn dùng bản server vừa biên dịch.

## Chạy tại thư mục gốc

Dùng Node v24.10.0 theo `.nvmrc`. Gói gốc hỗ trợ Node 24.x và khai báo `@types/node` phiên bản ^24.10.0.

1. Chạy `npm install` tại thư mục gốc.
2. Sao chép `apps/api/.env.example` thành `apps/api/.env` hoặc đặt PORT và CORS_ORIGIN trong môi trường. Origin phải có dạng http://localhost:5173, không có dấu / cuối.
3. Chạy `npm run build` và `npm test` tại thư mục gốc.
4. Chạy `npm start -w @app/api`. GET /api/health phải trả HTTP 200 và `{"status":"ok"}`.

Khi chạy riêng `npm test -w @app/api`, hãy chạy `npm run build` tại gốc trước để cập nhật `packages/shared/dist` và `apps/api/dist/server.js`. Lệnh test riêng bỏ qua pretest của gói gốc nên có thể dùng bản biên dịch cũ hoặc thiếu file.

## Bàn giao

- Đã viết 8 test Vitest, gồm Supertest cho health, CORS, lỗi HTTP và kiểm tra body. Gắn validateBody(schema) trước handler của các route nhận JSON. Hiện chỉ có route GET health trong ứng dụng.
- Các giá trị OrderStatus và PaymentStatus là đề xuất ban đầu, cần đối chiếu với nghiệp vụ trước khi tạo migration.
- Vitest được khai báo trong devDependencies ở gốc. Khi chạy script của workspace, npm thêm node_modules/.bin ở thư mục gốc vào PATH nên cả ba workspace dùng chung Vitest.
- Test startup chạy dist/server.js trong tiến trình riêng, bỏ PORT và CORS_ORIGIN và cách ly file .env. Đã xác nhận stderr nêu cả hai biến trên một dòng, không có stack trace, tiến trình thoát mã 1 và không báo đang lắng nghe.

## Kiểm tra lại sau review

Chạy tại gốc qua cmd.exe trên Windows x64, Node.js v24.10.0, npm 11.6.1, Vitest 3.2.7. PowerShell trên host này trỏ tới npm-cli.js bị thiếu.

- `npm run build` trả mã 0 cho cả ba workspace.
- `npm test` trả mã 0, đạt 8/8 test (shared 1, API 6, web 1). API và web đều import được @app/shared. Supertest xác nhận GET /api/health trả 200 và đúng JSON.
- Log sau khi đồng bộ cấu hình Node 24 nằm trong thư mục bàn giao ở file be-01-node24-config-checks.json.

Các kết quả trên dùng dependency có sẵn. Bản bàn giao này bổ sung `npm run lint` ở gốc với ESLint và typescript-eslint cho mã nguồn và test trong cả ba workspace, bỏ qua dist và coverage.

Sau bàn giao, host tự chạy `npm install`, `npm test`, `npm run lint` và `npm run build` tại gốc trên Node v24.10.0. Dùng log của host để đối chiếu kết quả cài đặt, lockfile và kiểm tra sau cài đặt.

# fe-01 · Khung ứng dụng web React + Vite + TypeScript

apps/web là ứng dụng Vite 6 + React 18 + TypeScript, dùng React Router 6 (bật sẵn các future flag v7), TanStack Query 5, Tailwind CSS 4 (plugin `@tailwindcss/vite`) và component tự viết. Test dùng Vitest + jsdom + React Testing Library.

## Chạy

- Đặt `VITE_API_URL` là origin của API, không có dấu / cuối, ví dụ `VITE_API_URL=http://localhost:3000` trong `apps/web/.env`. Nếu chưa đặt thì dùng `http://localhost:3000`. Các đường dẫn gọi API đã có tiền tố `/api`. CORS_ORIGIN của API phải là origin của web (mặc định http://localhost:5173).
- `npm run dev -w @app/web` để chạy dev server ở cổng 5173.
- `npm run build -w @app/web` chạy `tsc` (chỉ kiểm tra kiểu, gồm cả src và test) rồi `vite build` ra `apps/web/dist`.
- `npm test -w @app/web` dùng `vitest.config.ts` (tách khỏi `vite.config.ts` để test không nạp Tailwind). Cần build `packages/shared` trước vì web import `@app/shared` từ dist.

## Cấu trúc

- `src/api/client.ts`: `createApiClient` (axios). Interceptor request gắn `Authorization: Bearer <jwt>` từ `getToken` (mặc định đọc localStorage key `access_token` qua `tokenStorage`). Interceptor response chuyển mọi lỗi thành `ApiError { status, code, message, details }` theo định dạng `{ error: { code, message, details } }` của BE và gọi `onUnauthorized` khi gặp 401 (client mặc định xóa token). Các hàm `get/post/put/patch/delete` nhận schema zod để kiểm tra response và báo `INVALID_RESPONSE` nếu không khớp. Lỗi hủy request được giữ nguyên.
- `src/api/errors.ts`: `ApiError`, `normalizeError`, `getErrorMessage` (thông báo tiếng Việt theo mã lỗi; NETWORK_ERROR, TIMEOUT, mã của BE...).
- `src/api/ApiContext.tsx`, `src/AppProviders.tsx`: cung cấp ApiClient và QueryClient qua context để test thay adapter. `src/api/queryClient.ts`: không retry lỗi 4xx.
- `src/api/health.ts`: ví dụ query dùng `healthSchema` từ packages/shared.
- `src/lib/format.ts`: `formatVND` (Intl vi-VN, ví dụ "120.000 ₫" với khoảng trắng không ngắt; trả "—" nếu không phải số hữu hạn).
- `src/layouts`: `StorefrontLayout` (header gồm Trang chủ, Giỏ hàng có số lượng, Tài khoản/Đăng nhập) và `BackOfficeLayout` (sidebar Tổng quan, Đơn hàng, Sách, Người dùng).
- `src/components/states`: `LoadingState`, `ErrorState` (có nút Thử lại), `QueryBoundary` cho kết quả useQuery. `src/components/ui`: `Button`, `Spinner`.
- `src/routes.tsx`: `/`, `/cart`, `/account` (storefront); `/admin`, `/admin/orders`, `/admin/products`, `/admin/users` (back-office); `*` là trang 404. Giỏ hàng, tài khoản và các trang quản trị ngoài Tổng quan hiện chỉ là placeholder.
- packages/shared có thêm `apiErrorSchema` và type `ApiErrorBody` cho body lỗi của BE.

## Lưu ý

- Môi trường làm fe-01 chưa cài dependency và chỉ được chạy một số lệnh nhất định, nên chưa tự chạy được build/test. Hãy xem log `npm install`, `npm run build` và `npm test` của host. Nếu test formatVND lỗi thì kiểm tra Node có bản ICU đầy đủ (bản Node chính thức có sẵn).
- Không tạo được `apps/web/.env.example` vì quyền ghi file `.env*` bị chặn. Hãy tạo file này với nội dung `VITE_API_URL=http://localhost:3000`.
