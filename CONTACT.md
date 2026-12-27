# CONTACT — Tiến độ dự án

Tài liệu này ghi nhận tiến độ và các công việc đã thực hiện để các AI coding agent khác nắm được trạng thái hiện tại của repository.

## Task đã hoàn thành

### `be-02` — Prisma và dữ liệu mẫu (2026-12-27)

- Schema và migration PostgreSQL tại `apps/api/prisma`. Chạy từ gốc theo `apps/api/README.md` với Node v24.10.0.
- Seed trong một transaction gồm 4 vai trò, 10 thể loại, 60 sách, 1 khảo sát và cấu hình gợi ý v1. Dùng `surveyOptionCriteriaSchema` của shared khi ghi tiêu chí.
- `apps/api/test/database.test.mjs` kiểm tra migration, độ khớp schema, seed hai lần và ba ràng buộc unique. Chưa xác nhận kết quả runtime trên host.
- Sau lần kiểm tra đầu, đã sửa test để đọc `bin.prisma` từ manifest của Prisma 6.19.0. Entry mặc định trỏ tới `build/types.js` nên lần trước test dừng trước migration.
- Lần kiểm tra tiếp theo đã qua migration và đối chiếu schema, nhưng seed gặp lỗi PostgreSQL 22P05 trên Windows. Test hiện tạo database UTF-8 từ template0 với locale C và kiểm tra đọc lại tag “Nhập môn” sau hai lần seed. Chờ host xác nhận.

### `devops-01` — Khởi tạo hạ tầng phát triển (Docker Compose & cấu hình môi trường mẫu)
- **Trạng thái**: Đạt 4/4 tiêu chí. Host verifier đã xác nhận yêu cầu Node.js `v24.10.0`.
- **Cập nhật lúc**: 2026-12-27
- **Kết quả kiểm chứng runtime PostgreSQL** (chạy trong worktree, Docker trên Windows):
  - `docker compose config --quiet` → hợp lệ (không lỗi).
  - `docker compose up -d db` → tạo network, volume `postgres_data`, container `db` → `Started`.
  - `docker compose up -d --wait db` → `Container ...-db-1 Healthy`.
  - `docker compose ps db`:
    ```
    NAME                                        IMAGE                STATUS                   PORTS
    db85902f-99fe-4aa5-b3dd-da38a13b8f61-db-1   postgres:16-alpine   Up 5 seconds (healthy)   0.0.0.0:5432->5432/tcp
    ```
  - `docker compose exec -T db pg_isready -U postgres -d app_db` → `/var/run/postgresql:5432 - accepting connections`.
  - `docker compose exec -T db psql -U postgres -d app_db -c "select version();"` → `PostgreSQL 16.16 on x86_64-pc-linux-musl`.
  - Như vậy thông tin đăng nhập `postgres/postgres` và database `app_db` trong compose hoạt động thật, khớp với `DATABASE_URL` mẫu.
- **Node.js**: `.nvmrc` ghim `24.10.0`. **Đã đáp ứng.** Theo review của task, host verifier đã xác nhận môi trường chạy Node.js `v24.10.0`. Agent không tự chạy `node --version` được, vì phiên agent chỉ được phép chạy lệnh `docker compose`.
  - `scripts/check-node-version.mjs`: in `node --version: <process.version>`, so sánh với `.nvmrc` và thoát mã 1 nếu khác `v24.10.0`. Chạy bằng `npm run check:node`.
  - **Sau khi merge nhánh gốc (be-01)**: `package.json` ở gốc lấy theo monorepo của be-01 (`app-monorepo`, workspaces, `engines.node = 24.x`, devDependencies, và các script `build`/`lint`/`pretest`/`test` thật). Từ devops-01 chỉ giữ lại script `check:node`. `engines` dùng `24.x` như be-01; phiên bản chính xác `24.10.0` vẫn được ghim bằng `.nvmrc` và kiểm tra bằng `check:node`. Bỏ `"type": "module"` và `"version"` của devops-01, vì script dùng đuôi `.mjs` và be-01 không khai báo hai trường này.
- **Các file đã tạo**:
  - `.nvmrc`: ghim phiên bản Node.js `24.10.0`.
  - `scripts/check-node-version.mjs` + script `check:node` trong `package.json` gốc: kiểm tra phiên bản Node.js (xem trên).
  - `docker-compose.yml`:
    - Service `db`: `postgres:16-alpine`, cổng `5432:5432`, volume bền vững `postgres_data:/var/lib/postgresql/data`, healthcheck `pg_isready -U postgres -d app_db`.
    - Thông tin kết nối dev: `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD=postgres`, `POSTGRES_DB=app_db`.
    - Service `adminer` (tùy chọn): `adminer:4`, cổng `8080:8080`, `ADMINER_DEFAULT_SERVER=db`, `depends_on` `db` (`condition: service_healthy`).
  - `.env.example`:
    - Đủ 15 biến, mỗi biến có chú thích ngắn, không chứa secret thật:
      - `DATABASE_URL` (`postgresql://postgres:postgres@localhost:5432/app_db?schema=public`, khớp với `docker-compose.yml`)
      - `JWT_SECRET`, `JWT_EXPIRES_IN`
      - `PORT_API`, `VITE_API_URL`
      - `SEPAY_API_KEY` (xác thực webhook), `SEPAY_BANK_CODE`, `SEPAY_ACCOUNT_NUMBER`, `SEPAY_ACCOUNT_NAME`, `PAYMENT_EXPIRE_MINUTES`, `PAYMENT_SIMULATOR_ENABLED`
      - `AI_PROVIDER` (`mock` hoặc `anthropic`, mặc định `mock`), `AI_API_KEY`, `AI_MODEL` (mặc định `claude-sonnet-5-5`), `AI_RATE_LIMIT_PER_MINUTE`
  - `.gitignore`:
    - Loại trừ `node_modules/`, `dist/`, `build/`, `*.tsbuildinfo`, `.env`, `.env.*` (giữ lại `!.env.example`), `coverage/`, logs, caches, file của OS và editor.
    - Sau khi tích hợp nhánh gốc, đã bỏ khối trùng ở cuối file (`node_modules/`, `dist/`, `coverage/`, `.env`, `.env.*`, `!.env.example`). Mỗi mẫu giờ chỉ xuất hiện một lần, và tập file bị loại trừ không đổi.

## Task đang bị chặn / chưa hoàn tất
*(Không có.)*

## Ghi chú cho agent / dev tiếp theo
- Container `db` của lần kiểm chứng trước vẫn chạy, dưới project Compose `db85902f-99fe-4aa5-b3dd-da38a13b8f61`. Lần kiểm tra lại sau merge: `pg_isready` → `accepting connections`. Container này đang giữ cổng 5432. Tên project Compose mặc định của worktree hiện là `agent-team-45285085`, nên `docker compose up -d db` sẽ báo `port is already allocated` cho đến khi dừng container cũ bằng `docker compose -p db85902f-99fe-4aa5-b3dd-da38a13b8f61 down`. Lần `up` thất bại để lại container `agent-team-45285085-db-1` ở trạng thái `created` (chưa chạy); dọn bằng `docker compose -p agent-team-45285085 down`.
- Yêu cầu Node.js `v24.10.0` đã được xác nhận. Có thể kiểm tra lại bất cứ lúc nào bằng `npm run check:node`.
- Script `test`/`lint`/`build` ở gốc là lệnh thật của be-01. Không trỏ chúng về `check:node`.
- Dùng Adminer: `docker compose up -d adminer`, rồi mở `http://localhost:8080` (server `db`, user/pass `postgres`, database `app_db`).
- Sao chép `.env.example` thành `.env` và thay các giá trị placeholder trước khi kết nối dịch vụ thật (SePay / Anthropic / JWT).
- Task này không thực hiện thao tác Git nào (stage/commit/push).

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
