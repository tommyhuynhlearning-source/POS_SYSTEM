# Counterpoint POS

Ứng dụng quản lý nhà hàng chạy tại chỗ (on-premises), gồm trang quản lý nhà hàng, POS bán hàng tại quầy và trang đặt bàn công khai. Không có luồng đặt món trực tuyến.

## Yêu cầu

- **Cách chạy được hỗ trợ:** Docker Desktop hoặc Docker Engine có Docker Compose v2 (`docker compose`).
- Kết nối Internet trong lần đầu để tải image và cài dependencies khi build.
- Cổng host `8080` còn trống; đổi `PORT` trong `.env` nếu cần.
- Node.js 22 và pnpm 10.12.1 chỉ cần nếu phát triển/chạy các package trực tiếp trên host; người dùng Docker không cần cài Node.js hoặc PostgreSQL trên máy.

## Kiến trúc phần mềm

```text
Trình duyệt
  /dashboard, /pos, /reserve/{slug}
              |
              v
Web: React + Vite, được Nginx phục vụ tại :8080
  /api/catalog/* ------> Catalog API (Express) ------> PostgreSQL: pos_catalog
  /api/orders/* -------> Orders API (Express) -------> PostgreSQL: pos_orders
  /api/sepay/ipn ------> Orders API
```

- **Web** phục vụ dashboard chủ nhà hàng, POS tại quầy và trang đặt bàn công khai; Nginx proxy API nội bộ.
- **Catalog API** sở hữu đăng ký/đăng nhập chủ nhà hàng, hồ sơ nhà hàng, menu, giá, tình trạng món và cấu hình bàn/giờ mở cửa.
- **Orders API** sở hữu đặt bàn, phiên bàn, đơn POS, thanh toán, biên nhận, doanh thu và khuyến mãi. API này gọi Catalog qua REST để xác minh món/giá hiện tại, không đọc trực tiếp database Catalog.
- **PostgreSQL 17** là một server có hai database riêng do từng API sở hữu: `pos_catalog` và `pos_orders`. Volume `postgres_data` giữ dữ liệu khi container được tạo lại.
- JWT do Catalog API cấp; cả hai API dùng cùng `JWT_SECRET` và kiểm tra quyền/chủ nhà hàng ở backend. Slug đặt bàn là định danh công khai, không phải thông tin xác thực.
- Chỉ web được publish ra host. PostgreSQL và hai API nằm trong Docker network nội bộ. Không cần AWS hay dịch vụ cloud để chạy ứng dụng tại chỗ.
- Danh sách service, technology stack, ranh giới dữ liệu, luồng IPN và cách cập nhật tunnel/Docker được mô tả chi tiết trong [docs/architecture.md](./docs/architecture.md).

## Cấu hình môi trường

Docker Compose đọc file `.env` tại thư mục gốc. Bắt đầu từ `.env.example`; không commit `.env` và không chia sẻ các giá trị bí mật.

| Biến | Bắt buộc | Mục đích |
|---|---|---|
| `POSTGRES_PASSWORD` | Có | Mật khẩu PostgreSQL do Compose khởi tạo. Đổi giá trị trong `.env` không tự đổi mật khẩu bên trong database đã có. |
| `JWT_SECRET` | Có | Bí mật dùng để ký/xác minh phiên đăng nhập; đặt một chuỗi ngẫu nhiên dài. |
| `PORT` | Không, mặc định `8080` | Cổng web trên máy host. |
| `APP_TIMEZONE` | Không, mặc định `UTC` | Múi giờ cho ngày/giờ và báo cáo; ví dụ `Asia/Ho_Chi_Minh`. |
| `CURRENCY` | Không, mặc định `VND` | Tiền tệ hiển thị và tính tiền. SePay QR yêu cầu `VND`. |
| `SEPAY_MERCHANT_ID` | Chỉ khi bật QR | Merchant ID của **Payment Gateway Sandbox**. |
| `SEPAY_SECRET_KEY` | Chỉ khi bật QR | Merchant Secret Key của cùng môi trường Sandbox; không phải IPN secret. |
| `SEPAY_IPN_SECRET` | Chỉ khi bật QR | Secret do bạn đặt trong cấu hình IPN Sandbox; phải khớp header `X-Secret-Key`. |
| `APP_PUBLIC_URL` | Chỉ cần URL public khi bật QR | URL gốc để tạo success/error/cancel return URL. Ví dụ local: `http://localhost:8080`; qua tunnel: `https://<hostname>`. |
| `SMTP_*`, `TWILIO_*` | Không | Tùy chọn để gửi thông báo/khuyến mãi; để trống nếu chưa cấu hình. |

`APP_PUBLIC_URL` **không phải IPN URL**. URL IPN được khai báo trong cấu hình Payment Gateway Sandbox của SePay, với đường dẫn `/api/sepay/ipn`. Không cần thêm biến `SEPATY_IPN_URL` hay `SEPAY_IPN_URL` vào `.env`; ứng dụng không đọc các biến đó.

## Chạy lần đầu

Mở Terminal tại thư mục gốc của dự án, nơi có file `docker-compose.yml`, rồi làm theo các bước:

1. Tạo file cấu hình local từ mẫu:

   ```bash
   cp .env.example .env
   ```

2. Mở `.env` bằng trình soạn thảo và thay hai giá trị bí mật mẫu. Có thể tạo chuỗi ngẫu nhiên trên macOS/Linux bằng `openssl rand -hex 32` (chạy hai lần, dùng hai kết quả khác nhau):

   ```dotenv
   POSTGRES_PASSWORD=<chuỗi riêng cho PostgreSQL>
   JWT_SECRET=<chuỗi ngẫu nhiên ít nhất 32 byte>
   ```

   Không dùng giá trị mẫu ngoài môi trường thử nghiệm và không đưa `.env` lên Git. Các cấu hình còn lại:

   - `PORT=8080`: cổng truy cập ứng dụng trên máy.
   - `APP_TIMEZONE=Asia/Ho_Chi_Minh`: múi giờ dùng cho ngày giờ và báo cáo.
   - `CURRENCY=VND`: đơn vị tiền hiển thị.
   - SePay, SMTP và Twilio: để trống nếu chưa bật các tích hợp này.

3. Tạo và chạy các container:

   ```bash
   docker compose up -d --build
   ```

   Lần đầu Docker sẽ tải image cần thiết, build web/API và khởi tạo PostgreSQL; có thể mất vài phút. Những lần sau có thể dùng `docker compose up -d` nếu không đổi mã nguồn hay cấu hình build.

4. Kiểm tra các dịch vụ và xem log nếu cần:

   ```bash
   docker compose ps
   docker compose logs -f
   ```

   Nhấn `Ctrl+C` để thoát chế độ theo dõi log; các container vẫn chạy nền.

5. Mở trang quản lý và tạo tài khoản nhà hàng:

   - Dashboard: <http://localhost:8080/dashboard>
   - POS: <http://localhost:8080/pos>

   Đăng ký tại dashboard sẽ tạo nhà hàng, tài khoản chủ nhà hàng và đường dẫn đặt bàn riêng. Đường dẫn `/reserve/{slug}` hiển thị trong dashboard; đặt bàn trực tuyến mặc định đang tắt và chủ nhà hàng có thể bật trong phần cài đặt đặt bàn.

## Chạy lại, cập nhật và dừng

- Khởi động lại sau khi máy đã tắt:

  ```bash
  docker compose up -d
  ```

- Build lại sau khi cập nhật mã nguồn hoặc thay đổi cấu hình được nhúng vào web:

  ```bash
  docker compose up -d --build
  ```

- Dừng các container nhưng giữ dữ liệu PostgreSQL:

  ```bash
  docker compose down
  ```

- **Xóa toàn bộ dữ liệu database** (nhà hàng, tài khoản, menu, đơn hàng và đặt bàn):

  ```bash
  docker compose down -v
  ```

  Lệnh này xóa volume `postgres_data`; chỉ chạy nếu chủ ý khởi tạo lại database từ đầu.

## Dữ liệu

PostgreSQL lưu dữ liệu trong named volume `postgres_data`, nên dữ liệu vẫn còn sau `docker compose down` hoặc khi rebuild container. `docker compose down -v` sẽ xóa volume này và toàn bộ dữ liệu. Chỉ web được mở cổng ra host; API và PostgreSQL chỉ có trong Docker network nội bộ.

### Thanh toán QR SePay Sandbox tại POS

- Tích hợp này dùng **Payment Gateway Sandbox** (`env: sandbox`), không phải SePay Bank API Test mode hoặc webhook biến động số dư.
- Khởi động ứng dụng trước (`docker compose up -d`) và xác nhận `http://localhost:8080` mở được. Trên macOS nếu chưa có Cloudflare CLI, cài bằng `brew install cloudflared`.
- Mở Terminal riêng và chạy `cloudflared tunnel --url http://localhost:8080` (thay cổng nếu `PORT` khác). Giữ Terminal mở; Quick Tunnel sẽ in ra một hostname HTTPS tạm. `cloudflared` chạy trên host, không phải container Compose và không cần biến Cloudflare trong `.env`.
- Điền `SEPAY_MERCHANT_ID` và `SEPAY_SECRET_KEY` bằng credentials của **Payment Gateway Sandbox**. Tạo IPN secret riêng bằng `openssl rand -hex 32`, đặt vào `SEPAY_IPN_SECRET` trong `.env`; secret này phải khác Merchant Secret Key. Không gửi secret qua chat hoặc commit `.env`.
- Đặt `APP_PUBLIC_URL=https://<hostname-tunnel>` (chỉ origin, không path). Trong cấu hình IPN của **Payment Gateway Sandbox** trên SePay, đặt URL `https://<hostname-tunnel>/api/sepay/ipn` và xác thực bằng header `X-Secret-Key` với đúng giá trị `SEPAY_IPN_SECRET`. Không cấu hình URL này ở mục webhook biến động tài khoản ngân hàng.
- Vì Orders đọc `APP_PUBLIC_URL` và `SEPAY_IPN_SECRET` khi khởi động, sau khi sửa các biến này chạy `docker compose up -d --no-deps --force-recreate orders`. Lệnh chỉ recreate container Orders, không build image hay restart toàn bộ stack. Nếu chỉ sửa URL IPN trong SePay mà `.env` không đổi thì không cần thao tác Docker.
- Quick Tunnel thường cấp hostname mới sau khi dừng/chạy lại. Khi hostname đổi, cập nhật cả IPN URL trong SePay và `APP_PUBLIC_URL`, rồi chỉ recreate `orders` như trên. Nếu hostname không đổi và chỉ khởi động lại tunnel thì không cần recreate container.
- Tạo đơn QR từ POS và hoàn tất bằng nút **Giả lập thanh toán** trên trang `pay-sandbox.sepay.vn`. Sandbox không thu tiền thật. `result=success` trên URL chỉ là redirect; Orders chỉ đánh dấu `PAID` sau khi xác minh IPN.

## Khắc phục sự cố thường gặp

- **Docker chưa chạy:** mở Docker Desktop (hoặc khởi động Docker Engine), rồi thử lại lệnh `docker compose`.
- **Cổng đã được sử dụng:** đổi `PORT` trong `.env`, ví dụ `PORT=8090`, rồi chạy lại `docker compose up -d`.
- **Container chưa healthy hoặc trang chưa mở được:** xem `docker compose ps` và `docker compose logs -f`; đợi PostgreSQL và API khởi động xong rồi tải lại trang.
- **Lỗi thiếu cấu hình:** kiểm tra `.env` đã tồn tại và có `POSTGRES_PASSWORD`, `JWT_SECRET` chưa.
- **QR vẫn chờ sau khi Sandbox báo thành công:** kiểm tra Terminal `cloudflared` còn chạy, hostname tunnel trong SePay khớp `APP_PUBLIC_URL`, IPN secret khớp `X-Secret-Key`, rồi xem `docker compose logs -f orders`. Nếu vừa sửa `.env`, recreate riêng Orders; không dùng redirect `result=success` để tự xác nhận thanh toán.
- **Muốn kiểm tra log của một dịch vụ:** dùng `docker compose logs -f web`, `docker compose logs -f catalog`, `docker compose logs -f orders` hoặc `docker compose logs -f postgres`.

Nếu đổi mật khẩu PostgreSQL sau khi database đã được khởi tạo trong volume, chỉ sửa `.env` có thể không đổi mật khẩu bên trong database. Cần cập nhật database tương ứng hoặc chủ động xóa volume bằng `docker compose down -v` (việc này xóa dữ liệu).

## Ghi chú tính năng

- Dashboard và POS là hai giao diện riêng, cùng dùng dữ liệu có phân quyền theo nhà hàng.
- POS lưu các món đang gọi trong bộ nhớ trình duyệt cho đến khi thanh toán; tải lại trang hoặc chuyển thiết bị trước checkout có thể làm mất các món đó. Giỏ hàng được giữ lại trong lúc chuyển qua checkout QR Sandbox.
- Thanh toán tiền mặt ghi nhận doanh thu sau khi chủ nhà hàng xác nhận đã nhận tiền. QR dùng SePay Sandbox khi đã cấu hình; giao dịch chờ xác nhận IPN trước khi đóng bàn và ghi doanh thu. Card và Gift chưa được kết nối.
- Báo cáo doanh thu chỉ tính giao dịch đã thanh toán theo múi giờ `APP_TIMEZONE`.
- “Storage” hiện quản lý trạng thái món còn/hết; chưa theo dõi tồn kho nguyên liệu.
- Gửi khuyến mãi qua email/SMS cần cấu hình thông tin SMTP hoặc Twilio trong `.env`.

## Chạy chế độ phát triển (không dùng Docker)

Docker Compose là cách chạy đầy đủ được hỗ trợ cho local/on-prem. Để phát triển package trực tiếp trên host, cần Node.js 22, pnpm 10.12.1 (`corepack enable`), PostgreSQL 17, hai database `pos_catalog` và `pos_orders`, cùng các biến kết nối PostgreSQL/JWT cho mỗi API. `.env` không tự được nạp bởi `pnpm dev`; phải export biến môi trường cho tiến trình trước khi chạy.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` chạy Vite và hai API ở chế độ watch; web mặc định ở `http://localhost:5173`, Catalog API ở `3001`, Orders API ở `3002`. Khi cần kiểm tra build và test SePay parser:

```bash
pnpm build
pnpm --filter @pos/orders test
```

Vite dev proxy chưa chuyển tiếp `/api/sepay/ipn`; dùng Docker Compose khi kiểm thử thanh toán QR/IPN end-to-end.
