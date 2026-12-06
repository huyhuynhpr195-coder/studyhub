---
name: self-audit
description: Tự kiểm toán code StudyHub trước khi báo cáo cuối chặng
---

Chạy lần lượt các kiểm tra sau trong PowerShell tại thư mục gốc workspace. Báo cáo dạng bảng: Mã · Kiểm tra · Kết quả (ĐẠT/KHÔNG ĐẠT) · Bằng chứng (dòng lệnh + số kết quả).

1. A1 — Không dùng HTML thô với dữ liệu: `Select-String -Path js\*.js, js\*\*.js -Pattern 'innerHTML|outerHTML|insertAdjacentHTML'`. Đạt khi không có kết quả, hoặc mọi kết quả đều đúng dạng `.innerHTML = '';` (xóa nội dung).
2. A2 — Không có `var`, `eval`, `new Function`: `Select-String -Path js\*.js, js\*\*.js -Pattern '\bvar\s|\beval\(|new Function'`. Đạt khi không có kết quả.
3. A3 — Không có lỗi ngày UTC: `Select-String -Path js\*.js, js\*\*.js -Pattern 'toISOString\(\)\.slice'`. Đạt khi không có kết quả.
4. A4 — Không có `console.log` trong app: `Select-String -Path js\*.js, js\*\*.js -Pattern 'console\.log'`. Đạt khi không có kết quả.
5. A5 — Không có thư viện ngoài: `Select-String -Path index.html -Pattern 'https?://'`. Đạt khi không có kết quả.
6. A6 — `js/core/` không chạm DOM: `Select-String -Path js\core\*.js -Pattern 'document\.|window\.'`. Đạt khi không có kết quả; `localStorage` chỉ xuất hiện trong `storage.js`.
7. A7 — Độ dài: liệt kê số dòng mọi file `.js` và `.css` (`Get-ChildItem -Recurse -Include *.js,*.css | ForEach-Object { "{0} {1}" -f (Get-Content $_).Count, $_.FullName }`). Đạt khi mọi file ≤ 300 dòng.
8. A8 — Tên hàm: đối chiếu các hàm export trong `js/core/` với bảng SPEC R8; liệt kê hàm thiếu hoặc sai tên.
9. A9 — Test: dòng tổng kết của `tests/index.html` có `0 fail`.
10. A10 — Console: trang `http://127.0.0.1:5500/` không có lỗi đỏ trong F12 Console sau khi đi qua mọi màn hình đã làm.
11. A11 — Phần BẠN LÀM đã hoàn tất: `Select-String -Path index.html, css\*.css, js\*.js, js\*\*.js -Pattern 'TODO \(BẠN LÀM\)|TODO: chưa viết'`. Đạt khi không có kết quả.

Nếu có mục KHÔNG ĐẠT: sửa, chạy lại toàn bộ danh sách, rồi mới báo cáo.
