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
- Chưa xác minh trên Node 20. Host dùng Node 24.10.0 và thiếu npm-cli.js nên cả build và test dừng trước khi chạy script. npm install ngoài danh sách lệnh được phép, chưa có lockfile.
