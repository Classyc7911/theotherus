# Kết nối check-in bằng điện thoại (khoảng 5 phút)

Làm trên chính file Google Sheet **"Đăng ký tham gia tiệc cuối năm 2026"**, bằng tài khoản chủ sở hữu file.

1. Mở file Sheet → **Tiện ích mở rộng → Apps Script**.
2. Xoá hết mã có sẵn, dán toàn bộ nội dung file `Code.gs` (bản có sẵn khoá riêng), bấm **Lưu**.
3. Bấm **Triển khai → Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm **Triển khai**, cấp quyền cho tài khoản (chọn *Nâng cao → Chuyển tới…* nếu Google cảnh báo).
5. Copy **URL ứng dụng web** dạng `https://script.google.com/macros/s/…/exec` và gửi cho người phụ trách.

Danh sách nhân viên được đọc thẳng từ các tab **Hàng Thùng** và **Hàng Buồm** (cột Họ và tên, Mã NV, Bộ phận).
Lượt check-in ghi vào tab **Checkin** (tự tạo, đã khoá không cho sửa tay).

## Lời cảm ơn đồng nghiệp

Bản `Code.gs` mới có thêm phần gửi lời cảm ơn (dùng chung địa chỉ Apps Script với check-in).

1. Mở Apps Script của file Sheet, dán đè nội dung `Code.gs` mới. **Giữ nguyên dòng `ADMIN_KEY` đang dùng** (đừng để lại `DOI-KHOA-NAY`).
2. Bấm **Triển khai → Quản lý triển khai → biểu tượng bút chì → Phiên bản: Phiên bản mới → Triển khai**. Địa chỉ `/exec` giữ nguyên, không cần đổi `checkin/config.js`.
3. Lời cảm ơn được ghi vào tab **Lời cảm ơn** (đã tạo sẵn trong file đăng ký). Muốn gỡ một lời không phù hợp: tích ô ở cột **Ẩn**, sau khoảng 30 giây lời đó biến mất khỏi thiệp và màn hình chiếu.
4. Màn hình chiếu tại đêm tiệc: mở `https://classyc7911.github.io/theotherus/loicamon/` trên máy nối màn hình lớn, bấm F11 để toàn màn hình.
