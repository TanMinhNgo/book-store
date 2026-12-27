# be-01 · Khung API và npm workspaces

Đã tạo packages/shared, apps/api và apps/web. Workspace web chỉ xuất lại các hợp đồng dùng chung. Script build chạy shared trước API và web. Script pretest biên dịch shared để có thể chạy test ngay sau khi cài dependency.

## Chạy trên Node 20

1. Chạy `npm install` tại thư mục gốc.
2. Sao chép `apps/api/.env.example` thành `apps/api/.env` hoặc đặt PORT và CORS_ORIGIN trong môi trường. Origin phải có dạng http://localhost:5173, không có dấu / cuối.
3. Chạy `npm run build` và `npm test` tại thư mục gốc.
4. Chạy `npm start -w @app/api`. GET /api/health phải trả HTTP 200 và `{"status":"ok"}`.

## Bàn giao

- Đã viết 7 test Vitest, gồm Supertest cho health, CORS, lỗi HTTP và kiểm tra body. Gắn validateBody(schema) trước handler của các route nhận JSON. Hiện chỉ có route GET health trong ứng dụng.
- Các giá trị OrderStatus và PaymentStatus là đề xuất ban đầu, cần đối chiếu với nghiệp vụ trước khi tạo migration.
- Vitest được khai báo trong devDependencies ở gốc. Khi chạy script của workspace, npm thêm node_modules/.bin ở thư mục gốc vào PATH nên cả ba workspace dùng chung Vitest.
- Khi cấu hình không hợp lệ, server in thông báo kèm tên biến ra stderr và thoát với mã 1 trước khi mở cổng. Thay đổi này chưa được chạy thử.

## Kiểm tra lại sau review

Host chạy Node.js v24.10.0. Cả `npm run build` và `npm test` tại gốc đều trả mã 1 với MODULE_NOT_FOUND do thiếu npm-cli.js. Không có test nào được thực thi nên chưa có số test đạt. Các thư mục dist có sẵn không xác nhận kết quả build.

Chưa chạy được `npm install` vì lệnh này nằm ngoài danh sách cho phép. Chưa tạo package-lock.json hoặc xác minh liên kết @app/shared. Cần chạy lại các bước 1–4 trên Node 20 với npm hoạt động để xác nhận build, import FE/BE và số test đạt.
