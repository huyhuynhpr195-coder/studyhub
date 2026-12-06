---
name: next-milestone
description: Bắt đầu một chặng mới của StudyHub theo đúng quy trình Kế hoạch → Duyệt → Code → Test → Tự kiểm toán → Báo cáo → Dừng
---

1. Hỏi tôi số chặng nếu tôi chưa ghi (M1…M9). Kiểm tra chặng trước đã được tôi gõ `DUYỆT M<số trước>` trong cuộc hội thoại này hoặc trong file `PROGRESS.md`; nếu chưa thấy, hỏi lại tôi.
2. Đọc `SPEC.md` mục 12 để biết phạm vi chặng, rồi đọc mọi mục SPEC mà chặng đó tham chiếu.
3. Chạy `git status` để biết trạng thái hiện tại. Nếu có thay đổi chưa commit, báo tôi và dừng.
4. Lập Implementation Plan đủ 5 mục theo rule `02-teaching.md` mục A. DỪNG chờ tôi duyệt (điểm dừng 1).
5. Sau khi tôi duyệt kế hoạch: viết code đúng danh sách file trong kế hoạch.
6. Từ M2 trở đi: thêm test cho mọi hàm mới trong `js/core/` vào `tests/core.test.js`, mở `http://127.0.0.1:5500/tests/index.html` bằng trình duyệt tích hợp và đọc kết quả. Sửa đến khi 0 fail.
7. Mở `http://127.0.0.1:5500/` bằng trình duyệt tích hợp, đi qua màn hình vừa làm, xác nhận F12 Console không có lỗi đỏ, chụp ảnh màn hình.
8. Chạy skill `/self-audit`.
9. Cập nhật file `PROGRESS.md` ở thư mục gốc: thêm 1 dòng `M<số> — <tên chặng> — chờ duyệt — <ngày YYYY-MM-DD>`.
10. Viết Walkthrough đủ 7 mục theo rule `02-teaching.md` mục B. DỪNG (điểm dừng 2).
