# Social Network

Ứng dụng mạng xã hội gồm frontend Next.js và backend NestJS, dùng MySQL để lưu dữ liệu.

## Tính năng

- Đăng ký, đăng nhập, xác thực JWT và Google OAuth
- Hồ sơ, bài viết, hình ảnh/video, bình luận, lượt thích và chia sẻ
- Kết bạn, nhắn tin và thông báo theo thời gian thực qua Socket.IO
- Gọi audio/video qua WebRTC
- Tìm kiếm và giao diện responsive

## Công nghệ và cấu trúc

- `client/` — Next.js, React, TypeScript
- `server/` — NestJS, TypeORM, MySQL
- `server/src/modules/` — các module nghiệp vụ
- `server/src/entities/` — các entity dữ liệu

## Chạy toàn bộ ứng dụng bằng Docker

Yêu cầu Docker Engine và Docker Compose v2.30 trở lên.

1. Tạo file cấu hình cục bộ:

   ```bash
   cp .env.example .env
   cp server/.env.example server/.env
   ```

2. Sửa `server/.env` và điền thông tin dịch vụ bạn sử dụng (Google OAuth, email, Cloudinary). Các giá trị ví dụ không phải thông tin xác thực hợp lệ. `.env` ở thư mục gốc cấu hình MySQL và các URL frontend được nhúng lúc build.

3. Build và chạy:

   ```bash
   docker compose up --build
   ```

   - Web: <http://localhost:3000>
   - API: <http://localhost:5001/api>
   - MySQL: `localhost:3306`

   Dừng dịch vụ bằng `Ctrl+C`; chạy nền bằng `docker compose up --build -d`, xem log bằng `docker compose logs -f`, và dừng bằng `docker compose down`. Dữ liệu MySQL được lưu trong volume `mysql_data`; `docker compose down -v` sẽ xóa volume và dữ liệu đó.

### Cấu hình Docker

- Giữ `DB_PASSWORD` trong `.env` ở thư mục gốc trùng với mật khẩu MySQL dùng cho môi trường Docker. API được cấu hình tự động kết nối tới host `mysql`.
- `NEXT_PUBLIC_BASE_URL` và `NEXT_PUBLIC_SOCKET_URL` phải là địa chỉ mà trình duyệt truy cập được; giá trị mặc định dành cho chạy local. Các biến `NEXT_PUBLIC_*` được nhúng vào frontend trong lúc build, vì vậy hãy build lại sau khi đổi chúng.
- Có thể cấu hình STUN/TURN và dịch vụ kiểm tra ảnh bằng `NEXT_PUBLIC_STUN_URL`, `NEXT_PUBLIC_TURN_URL_1`, `NEXT_PUBLIC_TURN_USERNAME_1`, `NEXT_PUBLIC_TURN_CREDENTIAL_1`, các biến `_2` tương ứng, và `NEXT_PUBLIC_FLASK_API_URL`. TURN credentials được đưa vào frontend, không phải bí mật; chỉ dùng credentials có phạm vi/quyền hạn phù hợp.
- Middleware frontend hiện xác minh JWT bằng `NEXT_PUBLIC_JWT_SECRET`. Biến `NEXT_PUBLIC_` được đưa vào frontend; chỉ dùng giá trị phát triển không nhạy cảm và đặt `JWT_SECRET` cùng `NEXT_PUBLIC_JWT_SECRET` giống nhau. Không dùng cấu hình này cho production với signing secret thật.
- TypeORM hiện bật `synchronize: true`. Đây là cấu hình thuận tiện cho phát triển; cần xem lại và chuyển sang migration trước khi dùng production.

## Chạy từng phần không dùng Docker

Yêu cầu Node.js 20.9 trở lên, npm và MySQL 8.

### Backend

```bash
cp server/.env.example server/.env
```

Điền các biến cần thiết trong `server/.env`; khi chạy ngoài Docker, đặt `DB_HOST=localhost`. Sau đó:

```bash
cd server
npm ci
npm run start:dev
```

API mặc định tại <http://localhost:5001/api>.

### Frontend

Trong `client/.env.local`, cấu hình ít nhất:

```dotenv
NEXT_PUBLIC_BASE_URL=http://localhost:5001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
NEXT_PUBLIC_STUN_URL=stun:stun.l.google.com:19302
```

Đặt `NEXT_PUBLIC_JWT_SECRET` bằng cùng giá trị phát triển với `JWT_SECRET` của backend; không dùng signing secret thật do biến này được đưa vào frontend. Gọi WebRTC chỉ dùng STUN nếu không cấu hình TURN; TURN cần credentials hợp lệ. Muốn đăng ảnh, cần cấu hình `NEXT_PUBLIC_FLASK_API_URL` tới dịch vụ kiểm tra ảnh đang dùng; hiện tại nếu dịch vụ này không truy cập được, thao tác đăng ảnh sẽ bị chặn.

```bash
cd client
npm ci
npm run dev
```

Mở <http://localhost:3000>.

## Build và kiểm thử

```bash
cd server
npm run build
npm test
npm run test:e2e
```

```bash
cd client
npm run build
```

## Tham khảo

- [Next.js](https://nextjs.org/docs)
- [NestJS](https://docs.nestjs.com)
- [TypeORM](https://typeorm.io)
- [Socket.IO](https://socket.io/docs/v4/)
