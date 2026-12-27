# Cơ sở dữ liệu API

Dùng Node.js v24.10.0 và PostgreSQL 16. Từ thư mục gốc, sao chép `.env.example` thành `.env` nếu chưa có. Giữ `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db?schema=public` khi dùng Docker Compose mặc định.

```sh
npm install
docker compose up -d --wait db
npx prisma migrate dev
npm run db:seed
```

Seed chỉ dành cho môi trường phát triển. Cả bốn tài khoản dùng mật khẩu **BookDemo!2026** được băm bằng bcrypt. Chạy lại giữ nguyên dữ liệu đã có, kể cả mật khẩu đã đổi.

| Vai trò | Email |
|---|---|
| CUSTOMER | customer@example.com |
| SALE | sale@example.com |
| MANAGER | manager@example.com |
| ADMIN | admin@example.com |

Giá tính bằng VND nguyên. Khi tạo đơn, lưu giá từng cuốn vào `OrderItem.unitPrice` và dùng mã duy nhất như `BS100` làm nội dung chuyển khoản. Để `transactionId` là null đến khi nhận mã SePay.

Dùng `surveyOptionCriteriaSchema.parse(input)` từ `@app/shared` trước khi ghi JSON vào `SurveyOption.criteria`. Ví dụ hợp lệ là `{"priceMax":150000,"language":"vi","readingLevel":"BEGINNER"}`.

`npm test` tạo rồi xóa một database riêng trên PostgreSQL của Compose. Có thể đặt `TEST_DATABASE_URL` cho máy chủ khác với quyền CREATEDB. Nếu không đặt và Compose không kết nối được, test khởi động PostgreSQL tạm thời.
