# WALKTHROUGH — StudyHub (Chặng M2 → M9)

Tài liệu tổng kết toàn bộ quá trình hoàn thiện StudyHub từ chặng M2 đến M9 theo `SPEC.md` và `PROMPTS.md`.

---

## 1. Đã làm gì

Toàn bộ các chặng M2 → M9 đã được xây dựng, kiểm thử tự động, kiểm toán chất lượng và commit riêng theo từng chặng:

| File | Trạng thái | Số dòng | Vai trò chính |
| :--- | :--- | ---: | :--- |
| `index.html` | Sửa (M9) | 36 | Khung HTML5 ngữ nghĩa, thêm icon rỗng tránh 404 favicon |
| `css/tokens.css` | Giữ từ M1 | 29 | 19 biến `:root` theo SPEC 8.1 |
| `css/base.css` | Giữ từ M1 | 53 | Reset, kiểu chữ, `:focus-visible` |
| `css/layout.css` | Giữ từ M1 | 55 | Header sticky, nav cuộn ngang, `.card-grid` (1 → 3 cột ở 768px) |
| `css/components.css` | Sửa (M2–M8) | 272 | BEM cho thẻ, form, bảng, tab, flashcard, `<details>`, `<dialog>`, toast |
| `js/app.js` | Sửa (M2) | 75 | Khởi động `initStore()`, banner khôi phục, router hash 8 màn hình |
| `js/store.js` | Tạo (M2) | 59 | `initStore`, `getState`, `setState`, `onChange` |
| `js/core/dates.js` | Tạo (M2) | 78 | `toLocalDateString`, `getToday`, `addDays`, `startOfWeek`, `formatDateTimeVN` |
| `js/core/seed.js` | Tạo (M2), tối ưu (M9) | 172 | 7 giai đoạn, 30 bài, 4 checkpoint, 26 drill, 8 flashcard mẫu, `createSeedState` |
| `js/core/validate.js` | Tạo (M2), mở rộng (M7) | 165 | `validateSession`, `validateCard`, `validateBug`, `validateWeeklyGoal`, `validateQuestion` |
| `js/core/storage.js` | Tạo (M2) | 98 | `loadState`, `saveState`, `isValidState`, tự sao lưu dữ liệu hỏng |
| `js/core/progress.js` | Tạo (M3), mở rộng (M4, M5, M7) | 150 | `applyLessonStatus`, `percentDone`, `lessonMinutes`, `weekMinutes`, `currentLesson`, `streak`, `countByLayer` |
| `js/core/leitner.js` | Tạo (M5), mở rộng (M6) | 41 | `INTERVALS`, `reviewCard`, `dueQueue` |
| `js/core/summary.js` | Tạo (M8) | 47 | `buildSummary` đúng mẫu SPEC R7.5 |
| `js/ui/dom.js` | Giữ từ M1 | 49 | `el()`, `clear()` chống XSS bằng `textContent`/`createTextNode` |
| `js/ui/toast.js` | Tạo (M2), mở rộng (M3) | 59 | `showBanner`, `showToast` (3000 ms) |
| `js/views/dashboard.js` | Hoàn thiện (M5) | 109 | Màn hình Tổng quan (F1): 6 thẻ số liệu + 5 buổi học gần nhất |
| `js/views/roadmap.js` | Hoàn thiện (M3) | 270 | Màn hình Lộ trình (F2): lọc AND, trạng thái, ghi chú `<dialog>`, 4 Checkpoint 6A–6D |
| `js/views/log.js` | Hoàn thiện (M4) | 231 | Màn hình Nhật ký (F3): `handleSessionSubmit`, R2.4, bảng lọc, tổng phút/giờ |
| `js/views/cards.js` | Hoàn thiện (M6) | 271 | Màn hình Flashcard (F4): 2 tab, phím tắt `Space`/`1`/`2`, thêm/sửa/xóa/tìm kiếm |
| `js/views/bugs.js` | Hoàn thiện (M7) | 251 | Màn hình Sổ lỗi (F5): thống kê 7 ô, form 8 trường, `<details>/<summary>` |
| `js/views/drills.js` | Hoàn thiện (M7) | 116 | Màn hình Drill (F6): 26 drill theo 7 giai đoạn, checkbox + ghi chú lưu khi `change` |
| `js/views/questions.js` | Hoàn thiện (M7), tối ưu (M9) | 231 | Màn hình Câu hỏi (F8): form nhanh, lọc mặc định Chưa giải đáp, `<dialog>` trả lời, Mở lại |
| `js/views/settings.js` | Hoàn thiện (M8), tối ưu (M9) | 195 | Màn hình Cài đặt (F7): mục tiêu tuần, xuất/nhập JSON, xóa có khóa `XOA`, chép tóm tắt |
| `tests/index.html` | Tạo (M2), sửa (M9) | 19 | Trang chạy kiểm thử trình duyệt |
| `tests/harness.js` | Tạo (M2) | 68 | `test`, `assertEqual`, `printSummary` |
| `tests/core.test.js` | Tạo (M2), mở rộng (M3–M8) | 230 | Đủ 19 ca kiểm thử T1–T19 |
| `README.md` | Tạo (M9) | 46 | Đủ 6 mục theo yêu cầu P9 |
| `.gitignore` | Tạo (M9) | 3 | `.DS_Store`, `Thumbs.db`, `*.log` |
| `PROGRESS.md` | Cập nhật (M2–M9) | 12 | Nhật ký hoàn thành chặng M1–M9 |

---

## 2. Giải thích code & các khái niệm cốt lõi

### Vì sao `toISOString().slice(0, 10)` sai ở múi giờ UTC+7 (yêu cầu M2)?
- Hàm `Date.prototype.toISOString()` luôn đổi giờ máy về **UTC (múi giờ +0)**.
- Ở Việt Nam (**UTC+7**), lúc **06:30 sáng ngày 06/12/2026** (`new Date(2026, 11, 6, 6, 30)`), giờ UTC tương ứng là **23:30 tối ngày 05/12/2026** (`"2026-12-05T23:30:00.000Z"`).
- Nếu cắt 10 ký tự đầu bằng `.slice(0, 10)`, kết quả bị lùi thành `"2026-12-05"` (hôm qua), làm sai lệch ngày học, chuỗi `streak`, và hạn ôn flashcard mỗi buổi sáng trước 07:00.
- Do đó `js/core/dates.js` ghép `getFullYear()`, `getMonth() + 1`, `getDate()` theo giờ máy địa phương và đệm số 0 bằng `padStart(2, '0')`.

### Giải thích các khối & cú pháp chính (kèm so sánh Excel/DAX/SQL/SAP)

- **Spread (`{ ...obj }`, `[...arr]`)** — tiếng Anh: *spread syntax* (trải phần tử); tạo bản sao mới để không làm biến đổi dữ liệu cũ (bất biến — R3.7, R6.4). Ví dụ: `const ordered = [...lessons].sort(...)`. *So sánh*: giống Power Query tạo bước (Step) mới thay vì sửa đè bảng nguồn.
- **Nullish Coalescing (`??`) và Optional Chaining (`?.`)** — tiếng Anh: *nullish coalescing / optional chaining*; `??` chỉ thay thế khi vế trái là `null` hoặc `undefined` (giữ nguyên `0` và `""`); `?.` truy cập thuộc tính an toàn không báo lỗi khi đối tượng là `null`. Ví dụ: `lesson.startedAt ?? today`. *So sánh*: `??` giống `COALESCE(col, fallback)` trong SQL.
- **`Array.prototype.filter` / `map` / `reduce`** — lọc dòng, biến đổi từng dòng, gộp tổng. Ví dụ: `sessions.reduce((sum, s) => sum + s.minutes, 0)`. *So sánh*: `filter` giống AutoFilter / `WHERE` trong SQL; `map` giống thêm cột tính toán trong Power Query; `reduce` giống `SUM` / `SUMX` trong DAX.
- **`Set`** — tập hợp các giá trị không trùng lặp, tra cứu nhanh `O(1)` qua `.has()`. Dùng trong `streak()` (`js/core/progress.js`) để gom các ngày duy nhất có buổi học. *So sánh*: giống `SELECT DISTINCT date` trong SQL hoặc `VALUES(Table[Date])` trong DAX.
- **`localStorage`** — tiếng Anh: *local storage* (bộ nhớ cục bộ trình duyệt); kho khóa–giá trị dạng chuỗi bền vững sau khi đóng tab. Ví dụ: `localStorage.setItem('studyhub:v1', JSON.stringify(next))`. *So sánh*: giống 1 ô Excel chỉ lưu được 1 chuỗi văn bản dài, nên ta nén cả đối tượng bằng `JSON.stringify` rồi giải nén bằng `JSON.parse`.
- **Event Delegation** — tiếng Anh: *ủy quyền sự kiện*; gắn 1 `addEventListener` duy nhất lên phần tử cha (như `listEl` ở `roadmap.js`, `tbody` ở `log.js`) rồi kiểm tra `event.target.closest('[data-action]')`. *So sánh*: Không có tương đương trực tiếp trong Excel/SQL; gần với khái niệm 1 cổng tiếp nhận tập trung (dispatcher) trong quy trình SAP thay vì mở 30 quầy riêng lẻ.
- **`<dialog>` và `showModal()`** — phần tử hộp thoại chuẩn HTML5, có lớp nền chặn tương tác phía sau và hỗ trợ đóng bằng phím `Esc`. Dùng cho xác nhận xóa (R9.1), ghi chú bài học (F2), ghi câu trả lời (F8), xác nhận nhập sao lưu (R7.2). *So sánh*: giống hộp thoại Pop-up xác nhận giao dịch trong SAP GUI trước khi Post/Delete.
- **`Blob` + `URL.createObjectURL` + `URL.revokeObjectURL`** — tạo tệp nhị phân/văn bản ngay trên RAM trình duyệt, cấp URL tạm để thẻ `<a download>` tải file `.json` về máy, rồi thu hồi bộ nhớ (`revokeObjectURL`). *So sánh*: giống lệnh Export to Local File trong SAP ALV Grid.
- **`navigator.clipboard.writeText()`** — API bất đồng bộ (`async/await`) ghi chữ vào bộ nhớ tạm hệ điều hành; nếu bị trình duyệt chặn thì khối `catch` tự hiện `<textarea readonly>` để người dùng tự chép (R7.5). *So sánh*: giống bấm `Ctrl+C` tự động bằng macro VBA.

---

## 3. Luồng dữ liệu

```text
Người dùng thao tác (Click / Submit / Change / Phím tắt)
        │
        ▼
  js/views/*.js  ──(kiểm tra bằng js/core/validate.js)──► Nếu sai: hiện lỗi tại #err-<field>, DỪNG
        │ (hợp lệ)
        ▼
  Hàm thuần trong js/core/* (progress.js, leitner.js, seed.js) tạo dữ liệu mới bất biến
        │
        ▼
  js/store.js :: setState(updater)
        ├──► Cập nhật state mới trong RAM + gán updatedAt
        ├──► js/core/storage.js :: saveState() ──► localStorage['studyhub:v1']
        │         (nếu lỗi Quota → showBanner cảnh báo)
        └──► Gọi listener đã đăng ký qua onChange()
                  │
                  ▼
            js/app.js :: renderCurrentRoute() ──► clear(#app) ──► view.render(#app, { state, setState })
                  │
                  ▼
            Giao diện cập nhật bằng textContent (an toàn XSS) + showToast('Đã lưu')
```

---

## 4. Kết quả test (`tests/index.html`)

```text
Tổng: 19 pass / 0 fail
```

Toàn bộ 19 ca kiểm thử bắt buộc theo SPEC mục 10 (T1–T19) đều **PASS**, F12 Console không có lỗi đỏ.

---

## 5. Kết quả tự kiểm toán (`/self-audit` — A1 đến A11)

| Mã | Kiểm tra | Kết quả | Bằng chứng |
| :--- | :--- | :--- | :--- |
| A1 | Không dùng `innerHTML`/`outerHTML`/`insertAdjacentHTML` với dữ liệu | **ĐẠT** | `Select-String` trên `js\*.js, js\*\*.js`: 0 kết quả |
| A2 | Không có `var`, `eval`, `new Function` | **ĐẠT** | `Select-String`: 0 kết quả |
| A3 | Không có `toISOString().slice` | **ĐẠT** | `Select-String`: 0 kết quả |
| A4 | Không có `console.log` trong `js/` | **ĐẠT** | `Select-String`: 0 kết quả |
| A5 | Không có thư viện/CDN ngoài trong `index.html` | **ĐẠT** | `Select-String -Path index.html -Pattern 'https?://'`: 0 kết quả |
| A6 | `js/core/` không chạm `document.`/`window.`; `localStorage` chỉ ở `storage.js` | **ĐẠT** | `Select-String`: 0 kết quả DOM; chỉ `storage.js` gọi `localStorage` |
| A7 | Độ dài file ≤ 300 dòng và mọi hàm ≤ 40 dòng | **ĐẠT** | File dài nhất `css/components.css` (272 dòng); 0 hàm vượt quá 40 dòng |
| A8 | Tên hàm export trong `js/core/` khớp SPEC R8 | **ĐẠT** | Đủ 100% chữ ký hàm trong `dates.js`, `seed.js`, `validate.js`, `storage.js`, `progress.js`, `leitner.js`, `summary.js`, `ui/dom.js`, `ui/toast.js` |
| A9 | `tests/index.html` có `0 fail` | **ĐẠT** | `Tổng: 19 pass / 0 fail` |
| A10 | Console sạch trên cả 8 màn hình | **ĐẠT** | 0 lỗi đỏ trên `#/dashboard` … `#/settings` và `tests/index.html` |
| A11 | Không còn `TODO`/`FIXME` | **ĐẠT** | `Select-String`: 0 kết quả |

### Bảng nghiệm thu toàn sản phẩm (AC1–AC11, AC13)

| Mã AC | Các bước đã kiểm thử tự động trên Chrome | Kết quả |
| :--- | :--- | :--- |
| AC1 | Mở `/` lần đầu: tự chuyển `#/dashboard`, hiển thị `0/30 bài (0%)`, 8 thẻ đến hạn, Console sạch | **ĐẠT** |
| AC2 | Đổi bài `2.5` sang `Xong` ở Lộ trình → Dashboard hiện `1/30 bài (3%)` → tải lại (F5) vẫn giữ `1/30 bài (3%)` | **ĐẠT** |
| AC3 | Thêm buổi học 200 phút cho bài `2.5` → Lộ trình hiện `3.3h / 3h sàn` và huy hiệu `Vượt sàn 3h — bình thường với bài nặng` | **ĐẠT** |
| AC4 | Nhập `minutes = 0` → hiện `Số phút phải là số nguyên từ 1 đến 600` dưới ô, danh sách buổi học không đổi | **ĐẠT** |
| AC5 | Ôn thẻ Hộp 1 bấm `Nhớ` → thẻ rời hàng đợi; tab Quản lý thẻ hiện Hộp `2`, ngày ôn = hôm nay + 2 ngày | **ĐẠT** |
| AC6 | Thêm lỗi tiêu đề `<img src=x onerror=alert(1)>` → hiện nguyên văn văn bản, không tạo thẻ `<img>`, không chạy mã | **ĐẠT** |
| AC7 | Xuất JSON → gõ `XOA` xóa toàn bộ → nhập lại file JSON → xác nhận `Thay thế` → khôi phục đủ buổi học, lỗi, cài đặt | **ĐẠT** |
| AC8 | Sửa `localStorage['studyhub:v1'] = 'abc'` → tải lại → hiện banner khôi phục + tạo khóa `studyhub:corrupt:...` | **ĐẠT** |
| AC9 | Chế độ di động rộng `375px` trên cả 8 màn hình: không tràn cuộn ngang toàn trang (`scrollWidth <= innerWidth`), lưới 1 cột | **ĐẠT** |
| AC10 | Nhấn phím `Tab` đi qua toàn bộ 8 link điều hướng và toàn bộ các ô + nút `Lưu buổi học` của form F3 | **ĐẠT** |
| AC11 | Mở `/tests/index.html` chạy đủ T1–T19: `Tổng: 19 pass / 0 fail`, 0 lỗi Console | **ĐẠT** |
| AC12 | Kiểm tra trên URL GitHub Pages thật (phần người dùng tự thực hiện sau khi `git push`) | **Chờ người dùng** |
| AC13 | Thêm câu hỏi cho bài `3.1` → tóm tắt có `- [3.1] ...` → ghi câu trả lời → rời bộ lọc Chưa giải đáp và biến khỏi tóm tắt | **ĐẠT** |

---

## 6. Hướng dẫn bạn tự kiểm tra & triển khai GitHub Pages

### Tự kiểm tra nhanh trên máy
- [ ] Khởi động Live Server (hoặc `python -m http.server 5500`) tại thư mục gốc `d:\studyhub`.
- [ ] Mở `http://127.0.0.1:5500/tests/index.html` → thấy `Tổng: 19 pass / 0 fail`, F12 Console sạch.
- [ ] Mở `http://127.0.0.1:5500/` → thử bấm qua 8 mục nav, kiểm tra F12 → Application → Local Storage thấy `studyhub:v1`.
- [ ] Thử AC6 (XSS) ở Sổ lỗi, AC7 (Xuất → Xóa `XOA` → Nhập) ở Cài đặt, AC8 (sửa `studyhub:v1` thành `abc` rồi F5).
- [ ] Bật F12 → Toggle device toolbar (`375px`) → xác nhận trang không có thanh cuộn ngang.

### Hướng dẫn tự triển khai lên GitHub Pages (cho AC12)
> Lưu ý quan trọng: GitHub Pages chạy trên **Linux** (phân biệt chữ hoa/thường tên file, khác Windows). Toàn bộ đường dẫn `import` trong `js/` và thẻ `<link>`/`<script>` đã được kiểm toán khớp chính xác chữ hoa/thường. Nếu sau này bạn tự thêm file mới, luôn viết tên file chữ thường và gõ đúng hoa/thường khi `import`.

1. Kiểm tra lịch sử commit cục bộ:
   ```bash
   git log --oneline -10
   ```
2. Nếu chưa gắn remote GitHub, thêm kho của bạn rồi đẩy nhánh `main`:
   ```bash
   git remote add origin https://github.com/<tên-tài-khoản>/studyhub.git
   git push -u origin main
   ```
   (Nếu đã có sẵn `origin`, chỉ cần chạy `git push origin main`.)
3. Mở kho `studyhub` trên GitHub → chọn **Settings** → chọn **Pages** ở thanh bên trái.
4. Ở mục **Build and deployment**:
   - **Source**: chọn `Deploy from a branch`.
   - **Branch**: chọn `main`, thư mục chọn `/ (root)`.
   - Bấm **Save**.
5. Chờ 1–2 phút, tải lại trang Settings → Pages để lấy đường dẫn dạng `https://<tên-tài-khoản>.github.io/studyhub/`.
6. Mở URL đó trên Chrome và kiểm tra **AC1** (0/30 bài, Console sạch) và **AC2** (đổi bài 2.5 sang Xong → Dashboard hiện 1/30 (3%) → F5 vẫn giữ) để hoàn tất **AC12**.

---

## 7. 3 câu hỏi kiểm tra hiểu bài & thông điệp commit gợi ý

1. Tại sao trong `js/core/progress.js` khi sắp xếp danh sách bài học (`currentLesson`) hay danh sách thẻ (`dueQueue`), ta phải viết `[...lessons].sort(...)` thay vì `lessons.sort(...)` trực tiếp? Nếu quên dấu `[...]` thì rủi ro gì xảy ra cho `AppState`?
2. Khi người dùng nhập `<img src=x onerror=alert(1)>` vào tiêu đề lỗi ở màn hình Sổ lỗi (`js/views/bugs.js`), nhờ cơ chế nào trong `js/ui/dom.js` mà đoạn mã độc đó chỉ hiển thị như văn bản thường chứ không chạy lệnh `alert(1)`?
3. Ở màn hình Cài đặt (`js/views/settings.js`), vì sao khi đọc file sao lưu `.json` người dùng tải lên, ta phải chạy `isValidState(parsed)` trước khi mở hộp thoại xác nhận thay thế dữ liệu thay vì ghi đè thẳng vào `localStorage`?

**Thông điệp commit gợi ý (chặng M9)**: `docs(m9): ra soat cuoi, README, .gitignore va WALKTHROUGH tong ket`
