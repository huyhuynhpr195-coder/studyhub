# StudyHub — Sổ tay Tự học Full-stack

## 1. Giới thiệu

StudyHub là ứng dụng web chạy trực tiếp trên trình duyệt bằng HTML5, CSS3 và JavaScript ES2022 thuần (ES Modules), không cần cài đặt Node.js hay thư viện ngoài. Toàn bộ dữ liệu được lưu cục bộ trong `localStorage` của trình duyệt dưới khóa `studyhub:v1`, giúp một người tự học theo dõi trọn vẹn lộ trình 30 bài full-stack (7 giai đoạn).

## 2. Tính năng

- **F1 — Bảng điều khiển (`#/dashboard`)**: Hiển thị 6 chỉ số tổng quan (tiến độ, bài hiện tại, giờ tuần này, chuỗi ngày học, thẻ cần ôn, lỗi đang mở) và 5 buổi học gần nhất.
- **F2 — Lộ trình (`#/roadmap`)**: Quản lý 30 bài học chia 7 giai đoạn kèm bộ lọc kết hợp, ghi chú bài học, huy hiệu vượt sàn 3h và 4 Checkpoint Giai đoạn 6 (6A–6D).
- **F3 — Nhật ký buổi học (`#/log`)**: Ghi lại thời lượng từng buổi học (1–600 phút), tự động chuyển bài chưa học sang đang học và thống kê tổng giờ theo bộ lọc bài.
- **F4 — Flashcard (`#/cards`)**: Ôn tập thuật ngữ theo thuật toán Leitner 5 hộp có phím tắt (`Space`, `1`, `2`) và quản lý thêm/sửa/xóa/tìm kiếm thẻ.
- **F5 — Sổ lỗi (`#/bugs`)**: Ghi nhận và phân loại lỗi theo chuỗi chẩn đoán 6 tầng (Network → Port → Process → Service → Log → Resource) cùng bảng thống kê theo tầng.
- **F6 — System Drill (`#/drills`)**: Đánh dấu tiến độ 26 bài thực hành hệ thống chia theo 7 giai đoạn kèm ghi chú ngắn lưu tự động.
- **F7 — Cài đặt (`#/settings`)**: Cấu hình mục tiêu giờ học mỗi tuần, sao chép tóm tắt tiến độ, xuất/nhập bản sao lưu JSON và xóa sạch dữ liệu có xác nhận.
- **F8 — Sổ câu hỏi (`#/questions`)**: Ghi nhanh thắc mắc phát sinh theo bài học, lọc theo trạng thái, lưu câu trả lời hoặc mở lại câu hỏi khi cần.

## 3. Cách chạy trên máy

Vì ứng dụng dùng ES Modules (`type="module"`), không mở trực tiếp file `index.html` bằng giao thức `file://`. Hãy chạy qua một trong hai cách sau tại thư mục gốc dự án:

- **Cách 1 (VS Code Live Server)**: Cài extension **Live Server**, bấm nút **Go Live** ở thanh trạng thái để mở `http://127.0.0.1:5500/`.
- **Cách 2 (Python có sẵn)**: Mở Terminal tại thư mục gốc dự án và chạy:

```bash
python -m http.server 5500
```

Sau đó mở trình duyệt Chrome truy cập `http://127.0.0.1:5500/`.

## 4. Cách chạy test

Khi máy chủ cục bộ đang chạy ở cổng 5500, mở đường dẫn `http://127.0.0.1:5500/tests/index.html` trên Chrome. Trang sẽ tự động chạy toàn bộ 19 ca kiểm thử đơn vị (T1–T19) cho tầng logic `js/core/` và hiển thị tổng kết `Tổng: 19 pass / 0 fail` cả trên giao diện lẫn F12 Console.

## 5. Sao lưu dữ liệu

Dữ liệu nằm trong `localStorage` của trình duyệt trên từng máy và từng địa chỉ truy cập. Để tránh mất dữ liệu khi xóa bộ nhớ trình duyệt hoặc đổi thiết bị:

1. Vào màn hình **Cài đặt** (`#/settings`), bấm **Xuất sao lưu (.json)** để tải về file `studyhub-backup-YYYY-MM-DD.json`.
2. Khi cần khôi phục, chọn file `.json` đó ở mục **Nhập sao lưu (.json)**, kiểm tra số lượng bản ghi trong hộp thoại xác nhận và bấm **Thay thế**.
3. Nếu dữ liệu trong `localStorage` bị hỏng cấu trúc, ứng dụng sẽ tự động sao lưu chuỗi cũ sang khóa `studyhub:corrupt:<thời-gian>` và khởi tạo lại dữ liệu an toàn.

## 6. Triển khai GitHub Pages

1. Đẩy mã nguồn lên kho GitHub cá nhân (nhánh `main`).
2. Trên GitHub, mở kho dự án → **Settings** → **Pages**.
3. Tại mục **Build and deployment**, chọn **Source**: `Deploy from a branch`, **Branch**: `main`, thư mục `/ (root)`, rồi bấm **Save**.
4. Chờ 1–2 phút và truy cập ứng dụng tại `https://<tên-tài-khoản>.github.io/studyhub/`. Lưu ý GitHub Pages chạy trên Linux có phân biệt chữ hoa/thường tên file nên mọi đường dẫn import phải khớp chính xác chữ hoa/thường.
