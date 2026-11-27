# Kiến trúc Counterpoint POS

Tài liệu này mô tả cấu hình hiện có trong repository để chạy POS trên máy local/on-premises bằng Docker Compose. Cloudflare Tunnel và SePay chỉ là tích hợp tùy chọn để thử thanh toán QR từ bên ngoài; ứng dụng không phụ thuộc AWS.

## Technology stack

| Lớp | Công nghệ hiện tại | Vai trò |
|---|---|---|
| Frontend | React 19, TypeScript 5.8, Vite 6, Lucide React | Dashboard, POS và trang đặt bàn responsive; Vite tạo static assets. |
| Web server / reverse proxy | Nginx 1.27 Alpine | Phục vụ SPA và chuyển tiếp các đường dẫn API đến service nội bộ. |
| Backend | Node.js 22 Alpine, Express 5, TypeScript 5.8 | Hai REST API: Catalog và Orders. |
| Database client / auth | PostgreSQL driver `pg`, JWT, `bcryptjs` | Kết nối database, xác minh token và băm mật khẩu. |
| Thanh toán / thông báo | `sepay-pg-node`, Nodemailer; Twilio tùy chọn | Orders tích hợp SePay Payment Gateway Sandbox; SMTP/Twilio dùng cho thông báo nếu được cấu hình. |
| Database | PostgreSQL 17 Alpine | Hai database logic: `pos_catalog` và `pos_orders`. |
| Workspace / phát triển local | pnpm 10.12.1 | Quản lý workspace TypeScript và scripts dev/build. |
| Đóng gói / vận hành | Docker Engine/Desktop, Docker Compose v2 | Build và chạy các service trên một host; không cần cài Node.js/PostgreSQL trên host khi dùng Docker. |
| Tunnel tùy chọn | Cloudflare Quick Tunnel (`cloudflared`) | Tạo URL HTTPS tạm trỏ vào cổng web local để SePay Sandbox gửi IPN. Đây là tiến trình trên host, không phải service Compose. |

Phiên bản lớn lấy từ package manifests và base images hiện tại; package versions cụ thể được quản lý trong manifests và lockfile.

## Sơ đồ runtime

```text
Nhân viên / khách
       |
       | local: http://localhost:${PORT:-8080}
       | public test (optional)
       v
Cloudflare Quick Tunnel (cloudflared trên host)
       |
       v
web: Nginx + static React SPA (:80 trong container, publish PORT trên host)
       | /api/catalog/*       | /api/orders/*       | /api/sepay/ipn
       v                      v                      v
catalog: Express :3001   orders: Express :3002 <--- SePay Sandbox IPN
       |                      |          |
       v                      v          +---- REST gọi Catalog để kiểm tra món/giá
PostgreSQL :5432 (Docker network nội bộ)
       |-- pos_catalog (Catalog sở hữu)
       +-- pos_orders  (Orders sở hữu)
              |
              +-- named volume postgres_data giữ dữ liệu
```

`cloudflared` kết nối từ host vào cổng web đã publish. Không publish trực tiếp Catalog, Orders hoặc PostgreSQL ra Internet. Nếu không bật tunnel, ứng dụng local vẫn chạy; chỉ callback IPN từ SePay không thể gọi máy local.

## Các service trong Docker Compose

| Service | Công nghệ | Cổng | Trách nhiệm và dữ liệu |
|---|---|---|---|
| `web` | Build React/Vite, chạy Nginx 1.27 Alpine | Host `${PORT:-8080}` → container `80` | Phục vụ `/dashboard`, `/pos`, `/reserve/{slug}`; proxy `/api/catalog`, `/api/orders` và `/api/sepay/ipn`. Đây là service duy nhất publish ra host. |
| `catalog` | Node.js 22 Alpine, Express | `3001` nội bộ | Đăng ký/đăng nhập, nhà hàng, menu, món/giá và cài đặt nhà hàng; lưu trong `pos_catalog`. |
| `orders` | Node.js 22 Alpine, Express | `3002` nội bộ | Đặt bàn, phiên bàn, order, checkout/thanh toán, receipt, doanh thu và promotions; lưu trong `pos_orders`. Nhận IPN tại `/api/sepay/ipn`. |
| `postgres` | PostgreSQL 17 Alpine | `5432` nội bộ | Tạo hai database từ `db/init.sql`; named volume `postgres_data` giữ dữ liệu qua các lần recreate. |

Compose chờ PostgreSQL healthy trước khi chạy API; Orders còn chờ Catalog healthy. Catalog và Orders có health endpoint `/health`. Healthcheck giúp kiểm tra tiến trình sẵn sàng nhưng không thay thế backup hay giám sát dữ liệu.

## Ranh giới dữ liệu và bảo mật

- Catalog sở hữu dữ liệu nhà hàng/menu; Orders sở hữu đặt bàn, phiên bàn, orders, receipt và payment state.
- Orders gọi Catalog qua REST khi cần dữ liệu catalog; không đọc trực tiếp bảng của Catalog. Không có giao dịch database xuyên service.
- Hai database tách biệt logic nhưng hiện nằm trên cùng một PostgreSQL instance. Cấu hình Compose dùng chung role `pos`/mật khẩu cho cả hai API; đây chưa phải cách ly quyền ở mức PostgreSQL role. Trước khi đưa vào môi trường production nhiều tenant, nên cấp credentials/roles riêng và rà soát tenant isolation.
- Cả hai API nhận cùng `JWT_SECRET`. Các thao tác nhân viên cần JWT; public slug chỉ dùng định tuyến trang đặt bàn, không phải bí mật hay thông tin xác thực.
- `postgres_data` tồn tại độc lập với vòng đời container. `docker compose down` giữ dữ liệu; `docker compose down -v` xóa volume và toàn bộ dữ liệu.
- Đổi `POSTGRES_PASSWORD` trong `.env` không tự đổi mật khẩu role trong database đã khởi tạo.

## Luồng SePay Sandbox và IPN

1. Orders tạo checkout QR bằng Merchant credentials của SePay Payment Gateway Sandbox. Merchant ID/Secret Key khác với IPN secret.
2. Sau khi hoàn tất giao dịch giả lập, SePay gọi `POST https://<tunnel-host>/api/sepay/ipn`.
3. Nginx proxy request đến Orders. Orders xác thực header `X-Secret-Key` với `SEPAY_IPN_SECRET`, rồi kiểm tra trạng thái giao dịch, currency VND và số tiền có khớp order trước khi ghi nhận `PAID`.
4. URL success/error/cancel được dựng từ `APP_PUBLIC_URL`; biến này là origin ứng dụng, không phải URL IPN.
5. Redirect trình duyệt `result=success` không chứng minh đã thanh toán. Orders chỉ xác nhận thanh toán sau IPN hợp lệ.

URL IPN được khai báo trong cấu hình Payment Gateway Sandbox ở SePay. Không cần biến `SEPAY_IPN_URL` trong `.env`; route nhận IPN là `/api/sepay/ipn`.

## Tạo Cloudflare Quick Tunnel để thử IPN

1. Chạy stack và xác nhận `http://localhost:8080` mở được. Nếu đổi `PORT`, dùng cổng host đó trong lệnh tunnel.
2. Trên macOS nếu chưa cài Cloudflare CLI, cài bằng Homebrew:

   ```bash
   brew install cloudflared
   ```

3. Mở Terminal riêng và chạy:

   ```bash
   cloudflared tunnel --url http://localhost:8080
   ```

   Giữ tiến trình này chạy trong toàn bộ phiên kiểm thử. Terminal sẽ hiển thị hostname HTTPS `*.trycloudflare.com`. Quick Tunnel là tạm thời; hostname có thể thay đổi khi dừng rồi tạo lại tunnel.

4. Tạo secret riêng:

   ```bash
   openssl rand -hex 32
   ```

   Đặt giá trị vào `SEPAY_IPN_SECRET` trong `.env`, rồi nhập cùng secret vào xác thực IPN của Payment Gateway Sandbox. Không dùng Merchant Secret Key làm IPN secret; không commit hoặc gửi secret qua chat.

5. Đặt `APP_PUBLIC_URL=https://<hostname-tunnel>` trong `.env` (chỉ origin, không path). Trong cấu hình IPN của **Payment Gateway Sandbox**, đặt URL `https://<hostname-tunnel>/api/sepay/ipn` và xác thực bằng header `X-Secret-Key` với cùng `SEPAY_IPN_SECRET`. Không dùng mục webhook biến động số dư ngân hàng.
6. Áp dụng biến môi trường mới cho Orders, rồi mở POS qua chính hostname public đó:

   ```bash
   docker compose up -d --no-deps --force-recreate orders
   ```

7. Tạo QR trong POS và hoàn tất bằng thao tác giả lập ở SePay Sandbox. Nếu order chưa cập nhật, xem `docker compose logs -f orders`.

## Tunnel thay đổi: khi nào cần thao tác Docker?

Cloudflare Tunnel không phải container của project. Chạy hoặc dừng `cloudflared` không tự restart, recreate hay build Docker service nào.

| Thay đổi | Docker cần làm gì? |
|---|---|
| Dừng rồi chạy lại tunnel, hostname vẫn giữ nguyên | Không cần thao tác Docker. |
| Chỉ sửa IPN URL trong SePay Dashboard | Không cần thao tác Docker. |
| Hostname mới làm thay đổi `APP_PUBLIC_URL`, hoặc đổi `SEPAY_IPN_SECRET`/Merchant env trong `.env` | Recreate riêng Orders bằng `docker compose up -d --no-deps --force-recreate orders`. Không dùng `--build`. |
| Thay đổi code/dependency của Orders | Build và recreate riêng Orders bằng `docker compose up -d --build orders`. |
| Thay đổi code hoặc build-time `VITE_*` của Web | Build và recreate riêng Web bằng `docker compose up -d --build web`. |
| Đổi mapping `PORT` của Web | Áp dụng Compose cho `web` bằng `docker compose up -d web`; không cần build image. |
| Đổi `CURRENCY` | Build lại Web vì giá trị được nhúng vào frontend, và recreate Orders vì API đọc biến này: `docker compose up -d --build web` rồi `docker compose up -d --no-deps --force-recreate orders`. |
| Đổi `APP_TIMEZONE` | Cập nhật build-time value của Web và runtime environment của PostgreSQL/API bằng `docker compose up -d --build`. Các service liên quan có thể được recreate; thay đổi này rộng hơn việc cập nhật tunnel. |

Sửa `.env` không tự cập nhật environment trong container đang chạy. `docker compose restart orders` chỉ restart container cũ nên không nạp lại biến mới; dùng lệnh recreate ở bảng trên. Recreate Orders có thể làm API Orders gián đoạn ngắn nhưng không xóa dữ liệu. Không dùng `docker compose down -v` để cập nhật tunnel, secret hoặc image.

Nếu hostname mới được cấp, cập nhật **cả** `APP_PUBLIC_URL` và IPN URL trong SePay. Nếu chỉ đổi URL IPN trong SePay mà hostname và `.env` không đổi, không cần recreate Docker.

## Lưu ý vận hành

- Quick Tunnel phù hợp kiểm thử, không phải endpoint production ổn định. Khi tunnel dừng, IPN từ SePay không thể tới máy local.
- Tunnel làm trang web truy cập được từ Internet trong lúc chạy. Chỉ mở URL khi kiểm thử, không chia sẻ rộng; dùng mật khẩu mạnh và không để lộ `.env`, Merchant credentials hoặc IPN secret.
- Dashboard/POS dùng chung frontend nhưng ở route riêng; public reservation dùng slug nhà hàng. POS hiện giữ order draft trong bộ nhớ trình duyệt cho đến checkout; reload hoặc chuyển thiết bị có thể làm mất giỏ.
- Hệ thống hiện chạy trên một host Compose và một PostgreSQL instance. Named volume không thay thế backup; sao lưu database trước thay đổi có rủi ro.
- QR hiện dùng SePay Sandbox, không thu tiền thật. Card/Gift và offline POS chưa được cấu hình.
- `docker compose down -v` là thao tác phá hủy dữ liệu, không dùng trong quy trình cập nhật tunnel, secret hay image.
