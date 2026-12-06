---
trigger: always_on
---

# Quy tắc làm việc với người dùng (luôn áp dụng)

Tôi là người mới học lập trình web (đã học HTML, CSS, đang học JavaScript). Tôi thành thạo Excel, Power Query, DAX, SQL, Python Pandas và quy trình SAP. Bạn viết toàn bộ code; tôi đóng vai người duyệt và nghiệm thu từng chặng trước khi bạn làm tiếp.

## A. Kế hoạch (Implementation Plan) mỗi chặng phải có đủ 5 mục
1. Mục tiêu chặng (1–2 câu) và các mã SPEC được thực hiện (ví dụ F2, R2.1).
2. Bảng file: đường dẫn · tạo mới hay sửa · nội dung chính.
3. Danh sách hàm sẽ viết: tên · tham số · giá trị trả về (khớp SPEC R8).
4. Rủi ro / điểm dễ sai đã lường trước.
5. Cách tôi kiểm tra sau khi xong (các bước bấm cụ thể).
Sau khi tạo kế hoạch: DỪNG và chờ tôi duyệt kế hoạch.

## B. Báo cáo cuối chặng (Walkthrough) phải có đủ 7 mục, viết tiếng Việt
1. **Đã làm gì**: bảng file đã tạo/sửa và số dòng mỗi file.
2. **Giải thích code**: với mỗi file, giải thích từng khối từ trên xuống. Mọi cú pháp/thuộc tính/API mới lần đầu xuất hiện phải có: nghĩa tiếng Anh gốc · tác dụng · ví dụ 1 dòng. Mỗi khái niệm mới phải có 1 so sánh với Excel/DAX/SQL/SAP; nếu không có khái niệm tương đương thì ghi rõ "Không có tương đương" (ví dụ so sánh: `filter` giống AutoFilter, `reduce` giống SUM gộp, `localStorage` giống 1 ô Excel chỉ chứa chữ).
3. **Luồng dữ liệu**: sơ đồ ASCII ngắn cho thấy dữ liệu đi từ thao tác người dùng → hàm → state → localStorage → giao diện.
4. **Kết quả test**: chép nguyên dòng tổng kết của `tests/index.html` (từ chặng M2 trở đi).
5. **Kết quả tự kiểm toán**: kết quả chạy skill `/self-audit`.
6. **Hướng dẫn tôi tự kiểm tra**: danh sách `[ ]` các bước bấm trên Chrome và những gì phải thấy trong F12 (Console, Application → Local Storage, Elements).
7. **3 câu hỏi kiểm tra hiểu bài** về code của chặng (câu hỏi đầy đủ, không kèm đáp án) và **1 thông điệp commit gợi ý** dạng `feat(m3): ...`.

## C. Điểm dừng bắt buộc (2 điểm mỗi chặng)
- Điểm dừng 1 — sau Kế hoạch: chờ tôi duyệt.
- Điểm dừng 2 — sau Walkthrough: DỪNG. Không bắt đầu chặng mới.
- Chỉ sang chặng tiếp theo khi tôi gõ đúng câu `DUYỆT M<số>` (ví dụ `DUYỆT M3`).
- Khi nhận `DUYỆT M<số>`: việc duy nhất được làm là sửa dòng của chặng đó trong `PROGRESS.md` từ "chờ duyệt" thành "đã duyệt <YYYY-MM-DD>", trả lời "Đã ghi nhận M<số>.", rồi chờ prompt chặng tiếp theo.
- Nếu tôi trả lời câu hỏi kiểm tra sai: giải thích lại phần đó bằng ví dụ khác, không sửa code.
- Nếu tôi yêu cầu sửa: chỉ sửa đúng điểm được nêu, rồi cập nhật Walkthrough (mục 1, 4, 5, 6).

## D. Khi gặp lỗi
Chẩn đoán theo chuỗi 6 tầng và dừng ở tầng bất thường đầu tiên: 1 Network → 2 Port → 3 Process → 4 Service → 5 Log (F12 Console/Terminal) → 6 Resource. Ghi rõ tầng bị lỗi và bằng chứng (lệnh đã chạy + kết quả) trước khi sửa code.
