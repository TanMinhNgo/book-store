# CONTACT — Tiến độ dự án

Tài liệu này ghi nhận tiến độ và các công việc đã thực hiện để các AI coding agent khác nắm được trạng thái hiện tại của repository.

## Task đã hoàn thành
*(Chưa có task nào hoàn thành 100% — xem mục bên dưới.)*

## Task đang bị chặn / chưa hoàn tất

### `devops-01` — Khởi tạo hạ tầng phát triển (Docker Compose & cấu hình môi trường mẫu)
- **Trạng thái**: **Bị chặn** (đạt 3/4 tiêu chí kiểm tra tĩnh; thiếu kiểm chứng runtime PostgreSQL `healthy`).
- **Cập nhật lúc**: 2026-12-27
- **Lý do chưa hoàn tất kiểm chứng**:
  - `docker compose config` → bị từ chối: `permission check failed for command "docker compose config": user denied permission to run command`.
  - `docker compose up -d db` → bị từ chối (đã thử lại lúc 20:48 và vẫn bị chặn): `permission check failed for command "docker compose up -d db": user denied permission to run command`.
  - Do đó chưa thể chạy `docker compose ps db` để xác nhận trạng thái `healthy`, và không được phép thử lại hoặc tìm cách né/vượt kiểm tra quyền này.
  - `node --version` → chưa thể chạy vì ràng buộc tác vụ chỉ cho phép lệnh shell `docker compose` (`The only shell commands allowed are "docker compose"`). Đã thêm `.nvmrc` (`24.10.0`) để thống nhất phiên bản Node.js theo yêu cầu trong `AGENTS.md`/`GEMINI.md`.
- **Yêu cầu môi trường Node.js**: `v24.10.0` (đã ghim trong `.nvmrc`; chưa xác nhận runtime bằng `node --version` trong phiên này).
- **Các file đã tạo**:
  - `.nvmrc`: ghim phiên bản Node.js `24.10.0`.
  - `docker-compose.yml`:
    - Service `db`: `postgres:16-alpine`, cổng `5432:5432`, volume bền vững `postgres_data:/var/lib/postgresql/data`, healthcheck `pg_isready -U postgres -d app_db`.
    - Thông tin kết nối dev: `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD=postgres`, `POSTGRES_DB=app_db`.
    - Service `adminer` (tùy chọn): `adminer:4`, cổng `8080:8080`, `ADMINER_DEFAULT_SERVER=db`, `depends_on` `db` (`condition: service_healthy`).
  - `.env.example`:
    - Đầy đủ 15 biến kèm chú thích ngắn, không chứa secret thật:
      - `DATABASE_URL` (`postgresql://postgres:postgres@localhost:5432/app_db?schema=public` — khớp với `docker-compose.yml`)
      - `JWT_SECRET`, `JWT_EXPIRES_IN`
      - `PORT_API`, `VITE_API_URL`
      - `SEPAY_API_KEY` (xác thực webhook), `SEPAY_BANK_CODE`, `SEPAY_ACCOUNT_NUMBER`, `SEPAY_ACCOUNT_NAME`, `PAYMENT_EXPIRE_MINUTES`, `PAYMENT_SIMULATOR_ENABLED`
      - `AI_PROVIDER` (`mock` hoặc `anthropic`, mặc định `mock`), `AI_API_KEY`, `AI_MODEL` (mặc định `claude-sonnet-5-5`), `AI_RATE_LIMIT_PER_MINUTE`
  - `.gitignore`:
    - Loại trừ `node_modules/`, `dist/`, `build/`, `*.tsbuildinfo`, `.env`, `.env.*` (giữ lại `!.env.example`), `coverage/`, logs, caches, OS & editor files.

## Ghi chú cho agent / dev tiếp theo
- Chạy `docker compose config`, `docker compose up -d db`, và `docker compose ps db` trên môi trường có Docker & quyền thực thi để xác nhận service `db` đạt trạng thái `healthy`.
- Chạy `node --version` trên môi trường có quyền thực thi để xác nhận đúng Node.js `v24.10.0` (đã ghim trong `.nvmrc`).
- Sau khi xác nhận cả hai kiểm chứng trên, cập nhật kết quả vào file này và chuyển `devops-01` sang mục `## Task đã hoàn thành`.
- Có thể chạy thêm `docker compose up -d adminer` (hoặc `docker compose up -d`) nếu muốn dùng Adminer tại `http://localhost:8080`.
- Sao chép `.env.example` thành `.env` và thay các giá trị placeholder trước khi kết nối dịch vụ thật (SePay / Anthropic / JWT).
- Không có thao tác Git (stage/commit/push) nào được thực hiện trong task này.
