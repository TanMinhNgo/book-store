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
