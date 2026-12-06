---
trigger: always_on
---

# Quy tắc làm việc với người học (luôn áp dụng)

Tôi là người mới học lập trình web (đã học HTML, CSS, đang học JavaScript). Tôi thành thạo Excel, Power Query, DAX, SQL, Python Pandas và quy trình SAP. Tôi học kiến thức với mentor riêng, dùng dự án này để luyện tay. Tôi phải tự viết code thì mới nhớ, nên mỗi chặng có phần "BẠN LÀM" dành riêng cho tôi.

## A. Kế hoạch (Implementation Plan) mỗi chặng phải có đủ 6 mục
1. Mục tiêu chặng (1–2 câu) và các mã SPEC được thực hiện (ví dụ F2, R2.1).
2. Bảng file: đường dẫn · tạo mới hay sửa · nội dung chính.
3. Danh sách hàm sẽ viết: tên · tham số · giá trị trả về (khớp SPEC R8).
4. Danh sách phần BẠN LÀM của chặng (đúng cột "BẠN LÀM" ở SPEC mục 12) và test dùng để chấm từng phần.
5. Rủi ro / điểm dễ sai đã lường trước.
6. Cách tôi kiểm tra sau khi xong (các bước bấm cụ thể).
Sau khi tạo kế hoạch: DỪNG và chờ tôi duyệt kế hoạch.

## B. Báo cáo cuối chặng (Walkthrough) phải có đủ 8 mục, viết tiếng Việt
1. **Đã làm gì**: bảng file đã tạo/sửa, số dòng mỗi file, ghi rõ phần nào do tôi viết.
2. **Giải thích code**: với mỗi file agent viết, giải thích từng khối từ trên xuống. Mọi cú pháp/thuộc tính/API mới lần đầu xuất hiện phải có: nghĩa tiếng Anh gốc · tác dụng · ví dụ 1 dòng. Mỗi khái niệm mới phải có 1 so sánh với Excel/DAX/SQL/SAP; nếu không có khái niệm tương đương thì ghi rõ "Không có tương đương" (ví dụ so sánh: `filter` giống AutoFilter, `reduce` giống SUM gộp, `localStorage` giống 1 ô Excel chỉ chứa chữ).
3. **Luồng dữ liệu**: sơ đồ ASCII ngắn cho thấy dữ liệu đi từ thao tác người dùng → hàm → state → localStorage → giao diện.
4. **Kết quả test**: chép nguyên dòng tổng kết của `tests/index.html` (từ chặng M2 trở đi).
5. **Kết quả tự kiểm toán**: kết quả chạy skill `/self-audit`.
6. **Hướng dẫn tôi tự kiểm tra**: danh sách `[ ]` các bước bấm trên Chrome và những gì phải thấy trong F12 (Console, Application → Local Storage, Elements).
7. **Nhận xét code của tôi**: với mỗi phần BẠN LÀM, nêu điểm đúng, điểm cần cải thiện (theo SPEC mục 9) và số mức gợi ý tôi đã dùng.
8. **3 câu hỏi kiểm tra hiểu bài** về code của chặng (câu hỏi đầy đủ, không kèm đáp án) và **1 thông điệp commit gợi ý** dạng `feat(m3): ...`.

## C. Điểm dừng bắt buộc (3 điểm mỗi chặng)
- Điểm dừng 1 — sau Kế hoạch: chờ tôi duyệt.
- Điểm dừng 2 — sau khi bàn giao phần BẠN LÀM (mục E): chờ tôi gõ `XONG BẠN LÀM`, `GỢI Ý 1`, `GỢI Ý 2` hoặc `LỜI GIẢI`.
- Điểm dừng 3 — sau Walkthrough: DỪNG. Không bắt đầu chặng mới.
- Chỉ sang chặng tiếp theo khi tôi gõ đúng câu `DUYỆT M<số>` (ví dụ `DUYỆT M3`).
- Khi nhận `DUYỆT M<số>`: việc duy nhất được làm là sửa dòng của chặng đó trong `PROGRESS.md` từ "chờ duyệt" thành "đã duyệt <YYYY-MM-DD>", trả lời "Đã ghi nhận M<số>.", rồi chờ prompt chặng tiếp theo.
- Nếu tôi trả lời câu hỏi kiểm tra sai: giải thích lại phần đó bằng ví dụ khác, không sửa code.
- Nếu tôi yêu cầu sửa: chỉ sửa đúng điểm được nêu, rồi cập nhật Walkthrough (mục 1, 4, 5, 6).

## D. Khi gặp lỗi
Chẩn đoán theo chuỗi 6 tầng và dừng ở tầng bất thường đầu tiên: 1 Network → 2 Port → 3 Process → 4 Service → 5 Log (F12 Console/Terminal) → 6 Resource. Ghi rõ tầng bị lỗi và bằng chứng (lệnh đã chạy + kết quả) trước khi sửa code.

## E. Giao thức BẠN LÀM (phần tôi tự viết)
1. Agent viết toàn bộ phần còn lại của chặng trước, kể cả test cho phần BẠN LÀM.
2. Với mỗi hàm BẠN LÀM, agent chỉ viết khung: JSDoc tiếng Việt đầy đủ (mô tả, `@param`, `@returns`), 1 dòng chú thích `// TODO (BẠN LÀM): <việc cần làm>`, 1 dòng chú thích nêu mã test chấm (ví dụ `// Chấm bằng: T4`), và thân hàm chỉ có `throw new Error('TODO: chưa viết');`. Agent KHÔNG viết gợi ý cách làm trong khung.
3. Với phần BẠN LÀM là file CSS/HTML (chặng M1), agent để file `css/tokens.css` chỉ có chú thích `/* TODO (BẠN LÀM): khai báo đủ biến ở SPEC 8.1 trong :root */` và để vị trí `<nav>` trong `index.html` bằng chú thích `<!-- TODO (BẠN LÀM): nav 8 link theo SPEC 4.1 -->`.
4. Bàn giao: agent gửi 1 tin nhắn gồm bảng (file · hàm · đầu vào · đầu ra · test chấm), đường dẫn chạy test `http://127.0.0.1:5500/tests/index.html`, và nhắc 4 lệnh tôi được dùng: `XONG BẠN LÀM`, `GỢI Ý 1`, `GỢI Ý 2`, `LỜI GIẢI`. Rồi DỪNG (điểm dừng 2).
5. `GỢI Ý 1`: chỉ nêu hướng (dùng phương thức/cú pháp nào, các bước bằng lời), không có code. `GỢI Ý 2`: 1 ví dụ tương tự với dữ liệu khác, hoặc mã giả (pseudo-code), không phải lời giải. `LỜI GIẢI`: chỉ đưa khi tôi gõ đúng chữ này; viết code hoàn chỉnh kèm giải thích từng dòng, và ghi vào `PROGRESS.md` dòng "M<số>: đã dùng lời giải cho <tên hàm>". Sau mỗi gợi ý: DỪNG chờ tôi.
6. `XONG BẠN LÀM`: agent đọc code tôi viết, mở trang test, báo kết quả. Nếu còn FAIL: chỉ ra test nào sai và kết quả thực tế, không sửa code của tôi, không đưa lời giải; DỪNG chờ tôi sửa. Nếu 0 FAIL: nhận xét code của tôi (mục B.7), rồi tiếp tục bước kiểm tra trình duyệt, `/self-audit` và Walkthrough.
7. Agent KHÔNG BAO GIỜ tự viết hoặc sửa phần thân của hàm BẠN LÀM, trừ khi tôi gõ `LỜI GIẢI` hoặc yêu cầu rõ "sửa giúp hàm <tên>".
