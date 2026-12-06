---
trigger: always_on
---

# Quy tắc dự án StudyHub (luôn áp dụng)

1. `SPEC.md` ở thư mục gốc là nguồn sự thật duy nhất. Đọc lại các mục SPEC liên quan trước khi lập kế hoạch cho mỗi chặng.
2. Nếu yêu cầu của tôi mâu thuẫn với SPEC.md hoặc SPEC.md thiếu thông tin để làm: DỪNG, nêu rõ mục SPEC bị mâu thuẫn/thiếu, đưa ra tối đa 2 phương án, chờ tôi chọn. Không tự quyết.
3. Chỉ làm đúng chặng tôi yêu cầu (M1…M9). Không tạo, không sửa file thuộc chặng sau. Không "tiện tay" thêm tính năng.
4. Công nghệ đã khóa: HTML5, CSS3 thuần (biến `:root`, BEM), JavaScript ES2022 thuần với ES Modules. CẤM: npm, Node.js, framework, thư viện, CDN, TypeScript, font tải ngoài.
5. Không chạy `npm`, `npx`, `pip install` hay bất kỳ lệnh cài đặt nào.
6. Không chạy `git commit`, `git push`, `git reset`, `git checkout`, `git rebase`. Tôi tự làm Git để học. Bạn chỉ được chạy `git status` và `git diff` để xem.
7. Không đọc, không sửa file nằm ngoài thư mục workspace này.
8. Giữ đúng cấu trúc thư mục ở SPEC mục 4 và đúng tên hàm ở SPEC mục R8.
9. Bảo mật: dữ liệu người dùng chỉ đưa vào DOM bằng `textContent` hoặc `value`. Cấm `innerHTML`/`outerHTML`/`insertAdjacentHTML` với dữ liệu người dùng; cấm `eval`, `new Function`.
10. Chất lượng: hàm ≤ 40 dòng, file ≤ 300 dòng, `const` mặc định, cấm `var`, dùng `?.`/`??` khi 0 hoặc "" hợp lệ, không làm thay đổi mảng/đối tượng đầu vào (`[...arr].sort()`, `{ ...obj }`), JSDoc tiếng Việt cho mọi hàm export, không để `console.log` trong code ứng dụng.
11. Ngày lịch dùng `toLocalDateString()` trong `js/core/dates.js`. Cấm `toISOString().slice(0, 10)`.
12. Giao diện tiếng Việt có dấu; tên biến/hàm/file tiếng Anh; chú thích tiếng Việt. Không lồng `*/` trong chú thích CSS/JS và `-->` trong chú thích HTML.
13. Chạy thử bằng `http://127.0.0.1:5500/` (Live Server hoặc `python -m http.server 5500`). Không mở bằng `file://`.
14. Không viết, không sửa phần thân các hàm/tệp BẠN LÀM ghi ở SPEC mục 12; làm theo giao thức ở rule `02-teaching.md` mục E.
