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
