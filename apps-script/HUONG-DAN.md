# Kết nối check-in bằng điện thoại (khoảng 10 phút)

1. **Tạo Google Sheet** mới bằng tài khoản Google của công ty, đặt tên ví dụ "Check-in The Other Us".
2. Đổi tên tab đầu tiên thành **NhanVien**. Dòng 1 là tiêu đề, từ dòng 2 dán 3 cột:
   `Mã NV (CLS0001…) | Họ tên | Bộ phận`.
   Không có tab này thì vẫn check-in được, nhưng điện thoại sẽ không hiện tên khách.
3. Trong Sheet chọn **Tiện ích mở rộng → Apps Script**. Xoá hết mã có sẵn, dán toàn bộ nội dung file `Code.gs`, bấm **Lưu**.
4. Bấm **Triển khai → Tùy chọn triển khai mới**. Ở bánh răng chọn loại **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm **Triển khai** và cấp quyền cho tài khoản.
5. Copy **URL ứng dụng web**, dạng `https://script.google.com/macros/s/…/exec`.
6. Mở link đó thêm `?action=ping` vào cuối. Thấy `{"ok":true,"pong":true}` là đã chạy.
7. Gửi URL đó cho người phụ trách để gắn vào trang check-in, hoặc tự dán vào **Lucky Draw → Cài đặt → Check-in bằng điện thoại**.

Tab **Checkin** sẽ tự được tạo khi có người check-in đầu tiên.
