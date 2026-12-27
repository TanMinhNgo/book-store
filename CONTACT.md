# CONTACT — Tiến độ dự án

Tài liệu này ghi nhận tiến độ và các công việc đã thực hiện để các AI coding agent khác nắm được trạng thái hiện tại của repository.

## Task đã hoàn thành

### `devops-01` — Khởi tạo hạ tầng phát triển (Docker Compose & cấu hình môi trường mẫu)
- **Trạng thái**: Bị chặn ở bước kiểm chứng runtime — toàn bộ file cấu hình đã hoàn tất và đạt kiểm tra tĩnh, nhưng không thể chạy `docker compose` trong phiên này do bị từ chối quyền thực thi lệnh.
- **Cập nhật lúc**: 2026-12-27
- **Lý do chưa hoàn tất kiểm chứng**:
  - `docker compose config` → bị từ chối: `permission check failed for command "docker compose config": user denied permission to run command`.
  - `docker compose up -d db` → bị từ chối: `permission check failed for command "docker compose up -d db": user denied permission to run command`.
  - Do đó chưa thể chạy `docker compose ps db` để xác nhận trạng thái `healthy`, và không được phép tìm cách né/vượt kiểm tra quyền này.
  - Ngoài ra, review có đề cập đến skill `Ponytail`, nhưng skill này không tồn tại trong danh sách skill của phiên hiện tại.
- **Các file đã tạo**:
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
- Chạy `docker compose config` và `docker compose up -d db` trên môi trường có Docker & quyền thực thi để xác nhận service `db` đạt trạng thái `healthy`.
- Có thể chạy thêm `docker compose up -d adminer` (hoặc `docker compose up -d`) nếu muốn dùng Adminer tại `http://localhost:8080`.
- Sao chép `.env.example` thành `.env` và thay các giá trị placeholder trước khi kết nối dịch vụ thật (SePay / Anthropic / JWT).
- Không có thao tác Git (stage/commit/push) nào được thực hiện trong task này.
