# CONTACT — Tiến độ dự án

Tài liệu này ghi nhận tiến độ và các công việc đã thực hiện để các AI coding agent khác nắm được trạng thái hiện tại của repository.

## Task đã hoàn thành

### `devops-01` — Khởi tạo hạ tầng phát triển (Docker Compose & cấu hình môi trường mẫu)
- **Trạng thái**: Đạt 4/4 tiêu chí. Còn một mục kiểm chứng phụ chưa làm được: `node --version` (xem bên dưới).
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
- **Node.js**: `.nvmrc` ghim `24.10.0`. Agent **không tự chạy được** `node --version`, vì phiên agent chỉ được phép chạy lệnh `docker compose`. Để host verifier tự sinh bằng chứng, đã thêm:
  - `package.json` tối thiểu (`private`, `engines.node = 24.10.0`). Các script `test`, `lint`, `build`, `check:node` đều chạy `scripts/check-node-version.mjs`.
  - `scripts/check-node-version.mjs`: in `node --version: <process.version>`, so sánh với `.nvmrc` và **thoát mã 1 nếu khác `v24.10.0`**.
  - Vì vậy, khi host chạy `npm test`/`npm run lint`/`npm run build`, log sẽ chứa phiên bản Node thực tế. Lệnh chỉ thành công khi đúng `v24.10.0`.
  - **Kết quả host verifier** (`node --version`): _chưa có. Cần điền từ log của lần chạy `npm test` tiếp theo._
- **Các file đã tạo**:
  - `.nvmrc`: ghim phiên bản Node.js `24.10.0`.
  - `package.json`, `scripts/check-node-version.mjs`: kiểm tra phiên bản Node.js (xem trên). Các task sau có thể thay script `test`/`lint`/`build` bằng lệnh thật, nhưng nên giữ `check:node`.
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

## Task đang bị chặn / chưa hoàn tất
*(Không có.)*

## Ghi chú cho agent / dev tiếp theo
- Container `db` đang chạy sau lần kiểm chứng. Dừng bằng `docker compose down` (giữ dữ liệu) hoặc `docker compose down -v` (xóa luôn volume).
- Chạy `npm run check:node` (hoặc `node --version`) để xác nhận Node.js `v24.10.0`, rồi điền kết quả vào mục "Kết quả host verifier" ở trên.
- Dùng Adminer: `docker compose up -d adminer`, rồi mở `http://localhost:8080` (server `db`, user/pass `postgres`, database `app_db`).
- Sao chép `.env.example` thành `.env` và thay các giá trị placeholder trước khi kết nối dịch vụ thật (SePay / Anthropic / JWT).
- Task này không thực hiện thao tác Git nào (stage/commit/push).
