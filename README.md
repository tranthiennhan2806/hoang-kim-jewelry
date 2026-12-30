# Website bán trang sức

Next.js 16 · TypeScript · TailwindCSS · Google Sheets API · Discord (webhook API)

## Chạy thử (chưa cần Google, Discord)
```bash
npm install
cp .env.example .env.local   # điền ADMIN_PASSWORD và JWT_SECRET
npm run dev                  # http://localhost:3000  —  quản trị: /admin
```
Dữ liệu và ảnh lưu trong `.data/`. Chưa cấu hình kênh OTP thì bản `dev` đăng nhập chỉ bằng mật khẩu;
bản production bắt buộc có OTP.

## Nối Google Sheets
1. Google Cloud Console → tạo project → bật **Google Sheets API** → tạo Service Account → tạo key JSON.
2. Tạo một Google Sheet, chia sẻ quyền **Editor** cho email của service account.
3. Điền `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `SPREADSHEET_ID` vào `.env.local`.

Các tab `SanPham`, `DonHang`, `GiaVang`, `CaiDat` tự được tạo kèm dữ liệu mẫu.
Cột `data` là dữ liệu thật (JSON); các cột bên phải chỉ để xem. **Hãy sửa dữ liệu trên trang quản trị, không sửa tay trong Sheet.**

## Nối Discord
Tạo 3 webhook (Cài đặt kênh → Integrations → Webhooks):
| Biến | Kênh |
|---|---|
| `DISCORD_ORDER_WEBHOOK_URL` | báo đơn mới |
| `ADMIN_DISCORD_WEBHOOK_URL` | OTP đăng nhập (**private**) |
| `DISCORD_IMAGE_WEBHOOK_URL` | kho ảnh (**private**, không xóa tin nhắn) |

## Phương án hiển thị hình ảnh
Trình duyệt thu nhỏ ảnh (≤1600px, WebP) → máy chủ đăng vào kênh Discord → Sheet chỉ lưu `d_<messageId>`.
Khi hiển thị, `/api/anh/<id>` hỏi Discord link mới (link CDN của Discord tự hết hạn), trả ảnh về và cho cache 1 năm.
`next/image` tự đổi cỡ cho điện thoại.

Ưu: miễn phí, không thêm dịch vụ. Nhược: Discord không phải dịch vụ lưu trữ ảnh, có giới hạn tần suất và có thể đổi chính sách;
hãy giữ ảnh gốc. Khi cửa hàng lớn hơn, chuyển sang Cloudinary, Vercel Blob hoặc Cloudflare R2
(chỉ cần sửa `src/lib/upload.ts`; ảnh dạng link `https://` đã dùng được ngay).

## Đưa lên Vercel
Import repo, thêm các biến trong `.env.example`. Bắt buộc có Google Sheets và 3 webhook (Vercel không lưu được file).

## Giới hạn
- Thanh toán là ảnh QR tĩnh: khách tự nhập số tiền và mã đơn; cửa hàng kiểm tra tài khoản rồi bấm "Đã nhận tiền".
- Google Sheets phù hợp cửa hàng nhỏ. Tồn kho chỉ trừ khi xác nhận đã nhận tiền, nên hai khách vẫn có thể cùng đặt món cuối.
- Bộ đếm chống dò mật khẩu/OTP nằm trong bộ nhớ, trên serverless chỉ có tác dụng theo từng instance.
- Ảnh sản phẩm, giá, tên cửa hàng đều là mẫu.
