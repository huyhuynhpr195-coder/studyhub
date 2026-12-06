---
name: next-milestone
description: Bắt đầu một chặng mới của StudyHub theo đúng quy trình Kế hoạch → Duyệt → Code → Bàn giao BẠN LÀM → Chấm → Tự kiểm toán → Báo cáo → Dừng
---

1. Hỏi tôi số chặng nếu tôi chưa ghi (M1…M9). Kiểm tra chặng trước đã được tôi gõ `DUYỆT M<số trước>` trong cuộc hội thoại này hoặc trong file `PROGRESS.md`; nếu chưa thấy, hỏi lại tôi.
2. Đọc `SPEC.md` mục 12 để biết phạm vi chặng, bài "Học trước" và phần BẠN LÀM, rồi đọc mọi mục SPEC mà chặng đó tham chiếu. Hỏi tôi: "Bạn đã học xong bài <số> với mentor chưa?" Nếu tôi trả lời chưa: DỪNG.
3. Chạy `git status` để biết trạng thái hiện tại. Nếu có thay đổi chưa commit, báo tôi và dừng.
4. Lập Implementation Plan đủ 6 mục theo rule `02-teaching.md` mục A. DỪNG chờ tôi duyệt (điểm dừng 1).
5. Sau khi tôi duyệt kế hoạch: viết code đúng danh sách file trong kế hoạch. Phần BẠN LÀM chỉ viết khung theo rule `02-teaching.md` mục E.2–E.3.
6. Từ M2 trở đi: thêm test cho mọi hàm mới trong `js/core/` vào `tests/core.test.js`, kể cả hàm BẠN LÀM.
7. Bàn giao phần BẠN LÀM theo rule `02-teaching.md` mục E.4. DỪNG (điểm dừng 2). Xử lý `GỢI Ý 1`, `GỢI Ý 2`, `LỜI GIẢI`, `XONG BẠN LÀM` theo mục E.5–E.6.
8. Khi phần BẠN LÀM đã qua test: mở `http://127.0.0.1:5500/tests/index.html` bằng trình duyệt tích hợp, xác nhận 0 fail.
9. Mở `http://127.0.0.1:5500/` bằng trình duyệt tích hợp, đi qua màn hình vừa làm, xác nhận F12 Console không có lỗi đỏ, chụp ảnh màn hình.
10. Chạy skill `/self-audit`.
11. Cập nhật file `PROGRESS.md` ở thư mục gốc: thêm 1 dòng `M<số> — <tên chặng> — chờ duyệt — <ngày YYYY-MM-DD>`.
12. Viết Walkthrough đủ 8 mục theo rule `02-teaching.md` mục B. DỪNG (điểm dừng 3).
