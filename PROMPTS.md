# PROMPTS.md — Bộ prompt chuẩn cho Antigravity (StudyHub v1.3)

Cách dùng: mỗi lần chỉ dán **1 prompt** vào khung chat Agent, chế độ **Planning**. Dán nguyên văn, không cắt bớt.

Thứ tự học xen kẽ: Bài 2.5 → M1 → Bài 3.1 → M2 → Bài 3.2 → M3 → Bài 3.3 → M4 → M5 → M6 → M7 → M8 → M9 → Bài 3.4. Chỉ dán prompt của chặng khi đã học xong bài "Học trước" với mentor.

Mỗi chặng có 3 điểm dừng: (1) sau Kế hoạch → bạn duyệt; (2) sau bàn giao BẠN LÀM → bạn tự viết code; (3) sau Walkthrough → bạn kiểm tra, commit, gõ `DUYỆT M<số>`.

`/next-milestone` và `/self-audit` là skill (lưu ở `.agents/skills/`). Nếu gõ `/next-milestone` ở dòng đầu mà Antigravity không nhận phần chữ phía sau, hãy xóa dòng `/next-milestone` và gửi phần còn lại: prompt đã ghi đủ các bước nên agent vẫn tự đọc skill và làm đúng.

## Lệnh ngắn dùng trong chặng

| Lệnh bạn gõ | Khi nào | Agent sẽ làm |
| :--- | :--- | :--- |
| `XONG BẠN LÀM` | Bạn viết xong phần của mình | Chạy test, báo kết quả; còn FAIL thì chỉ ra test sai, không sửa hộ |
| `GỢI Ý 1` | Bí, cần hướng đi | Nêu phương thức/các bước bằng lời, không có code |
| `GỢI Ý 2` | Vẫn bí sau gợi ý 1 | Ví dụ tương tự với dữ liệu khác, hoặc mã giả |
| `LỜI GIẢI` | Bí hẳn | Code hoàn chỉnh + giải thích từng dòng, ghi vào PROGRESS.md |
| `DUYỆT M<số>` | Xong toàn bộ chặng, đã commit | Ghi "đã duyệt" vào PROGRESS.md rồi chờ |

---

## P0 — Prompt khởi động (sau khi xong M0, chưa viết code)

```text
Đây là dự án StudyHub. Trong chặng này KHÔNG viết, KHÔNG tạo, KHÔNG sửa bất kỳ file nào.

Hãy đọc toàn bộ: SPEC.md, .agents/rules/01-project.md, .agents/rules/02-teaching.md, .agents/skills/next-milestone/SKILL.md, .agents/skills/self-audit/SKILL.md.

Sau đó trả lời bằng tiếng Việt, đúng 5 phần:
1. Tóm tắt sản phẩm trong tối đa 10 gạch đầu dòng.
2. Liệt kê mọi điểm trong SPEC.md mà bạn thấy chưa rõ, mâu thuẫn, hoặc thiếu để code được. Mỗi điểm ghi mã mục SPEC. Nếu không có, ghi "Không có".
3. Mô tả lại quy trình 1 chặng bằng lời của bạn, nêu rõ 3 điểm bạn phải DỪNG và câu lệnh tôi gõ để cho phép sang chặng mới.
4. Giải thích giao thức BẠN LÀM: bạn được viết gì và không được viết gì trong hàm BẠN LÀM; 4 lệnh XONG BẠN LÀM, GỢI Ý 1, GỢI Ý 2, LỜI GIẢI khác nhau thế nào.
5. Liệt kê 5 điều bạn bị CẤM làm trong dự án này.

Sau khi trả lời: DỪNG và chờ tôi.
```

---

## P1 — Chặng M1: Khung trang, CSS token, layout, router

```text
/next-milestone
Chặng: M1 — Khung trang, token CSS, layout, router hash, 8 view rỗng.
Điều kiện: chỉ làm sau khi tôi đã học xong Bài 2.5 với mentor.
Phạm vi SPEC: mục 3, mục 4, mục 4.1, mục 8 (8.1, 8.2, 8.3), mục 9, mục 12 (dòng M1), R8 (chỉ dòng ui/dom.js).

File được tạo: index.html, css/tokens.css, css/base.css, css/layout.css, css/components.css, js/app.js, js/ui/dom.js, js/views/dashboard.js, js/views/roadmap.js, js/views/log.js, js/views/cards.js, js/views/bugs.js, js/views/drills.js, js/views/questions.js, js/views/settings.js, PROGRESS.md.

Yêu cầu bắt buộc:
- index.html: <html lang="vi">, <meta charset="UTF-8">, <meta name="viewport" content="width=device-width, initial-scale=1">, <title>StudyHub</title>, liên kết 4 file CSS theo thứ tự tokens → base → layout → components; <header class="site-header"> chứa tên "StudyHub" và vị trí nav (phần BẠN LÀM); <div id="banner-region"></div>; <main id="app" tabindex="-1"></main>; <div id="toast-region" aria-live="polite"></div>; <script type="module" src="js/app.js"></script>.
- base.css, layout.css, components.css chỉ dùng biến CSS đúng tên ở SPEC 8.1 (var(--color-primary)...), không viết mã màu trực tiếp.
- Router đúng SPEC 4.1: hash rỗng/sai → #/dashboard; cập nhật aria-current="page" trên các link a[href^="#/"] trong .site-nav; đổi document.title thành "<Nhãn> · StudyHub".
- Mỗi view export render(container, ctx) và tạm thời chỉ hiển thị <h1> là nhãn màn hình + đoạn văn "Màn hình này sẽ được xây ở chặng M<số>" (số chặng theo SPEC mục 12). Ở M1, ctx có thể là đối tượng rỗng {}.
- ui/dom.js: viết el() và clear() đúng hợp đồng SPEC R8.
- Bố cục mobile-first, điểm ngắt duy nhất 768px, header sticky, nav cuộn ngang dưới 768px, main rộng tối đa 1100px.
- PROGRESS.md: tiêu đề "# Tiến độ chặng" và dòng M1 theo skill next-milestone bước 11.

BẠN LÀM (chỉ để khung theo rule 02 mục E.3, không viết nội dung):
1. css/tokens.css — tôi tự khai báo trong :root đủ 19 biến: 13 biến ở các dòng của bảng SPEC 8.1 (trừ dòng --space) và 6 biến --space-1 … --space-6.
2. Khối <nav class="site-nav" aria-label="Điều hướng chính"> trong index.html — tôi tự viết 8 thẻ <a> đúng route và nhãn ở bảng SPEC 4.1.
Chấm bằng: trang hiện đúng màu và 8 link bấm được; F12 → Elements → :root có đủ biến.

Không làm ở chặng này: localStorage, dữ liệu seed, form, test harness.

Tôi sẽ kiểm tra:
- Bấm lần lượt 8 link: tiêu đề tab trình duyệt và <h1> đổi đúng; link đang mở có gạch chân.
- Gõ http://127.0.0.1:5500/#/abc → tự chuyển về #/dashboard.
- F12 → Toggle device toolbar → rộng 375px: trang không có thanh cuộn ngang, nav cuộn ngang được.
- Nhấn Tab từ đầu trang: thấy viền focus rõ trên từng link.
- F12 Console không có lỗi đỏ.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P2 — Chặng M2: Lớp dữ liệu, store, test harness

```text
/next-milestone
Chặng: M2 — Lớp dữ liệu: dates, seed, validate, storage, store + test harness.
Điều kiện: chỉ làm sau khi tôi đã học xong Bài 3.1 với mentor.
Phạm vi SPEC: mục 5 (5.1–5.4), R1, R5, R6, R8 (các dòng dates.js, seed.js, validate.js trừ validateQuestion, storage.js, ui/toast.js chỉ showBanner), mục 4 (quy tắc store.js), mục 10, mục 12 (dòng M2).

File được tạo: js/core/dates.js, js/core/seed.js, js/core/validate.js, js/core/storage.js, js/store.js, js/ui/toast.js, tests/index.html, tests/harness.js, tests/core.test.js.
File được sửa: js/app.js, PROGRESS.md.

Yêu cầu bắt buộc:
- seed.js chứa đúng 7 STAGES, 30 LESSONS, 4 CHECKPOINTS, 26 DRILLS, 8 SAMPLE_CARDS như bảng SPEC 5.4, và questions: []. Chép đúng từng id, stageId, order, title. createSeedState(nowIso, todayYmd) trả về AppState đủ trường ở SPEC 5.2–5.3.
- dates.js: agent viết getToday, startOfWeek, formatDateTimeVN. startOfWeek được phép gọi addDays.
- validate.js: 4 hàm validateSession, validateCard, validateBug, validateWeeklyGoal đúng R5 và R8; không bao giờ throw.
- storage.js: loadState, saveState, isValidState đúng R6.1–R6.5.
- store.js: đúng 4 export initStore, getState, setState, onChange.
- app.js: gọi initStore() trước khi render route đầu tiên; nếu recovered === true thì gọi showBanner với câu ở R6.2; truyền ctx = { state: getState(), setState } vào render; đăng ký onChange để render lại route hiện tại.
- tests: harness đúng SPEC mục 10 (bắt lỗi throw thành FAIL); viết test T1, T2, T3, T9, T10, T11, T16.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. toLocalDateString(date) trong js/core/dates.js — đầu vào: đối tượng Date; đầu ra: chuỗi "YYYY-MM-DD" theo giờ máy, đúng R1.2. Chấm bằng: T1.
2. addDays(ymd, n) trong js/core/dates.js — đầu vào: chuỗi "YYYY-MM-DD" và số nguyên n (có thể âm); đầu ra: chuỗi "YYYY-MM-DD", đúng qua tháng, qua năm, năm nhuận (R1.4). Chấm bằng: T2 (T3 cũng phụ thuộc hàm này).

Không làm ở chặng này: giao diện của các màn hình F1–F8.

Tôi sẽ kiểm tra:
- Trước khi tôi viết phần BẠN LÀM: các test gọi tới toLocalDateString hoặc addDays (ít nhất T1, T2, T3) báo FAIL với "TODO: chưa viết" — đúng như mong đợi.
- Sau khi tôi viết: tests/index.html báo "Tổng: 7 pass / 0 fail".
- F12 → Application → Local Storage → http://127.0.0.1:5500: có khóa studyhub:v1; giá trị JSON có 30 lessons, 4 checkpoints, 26 drills, 8 cards, questions là mảng rỗng.
- Sửa giá trị studyhub:v1 thành abc → F5 → thấy banner khôi phục và có thêm khóa studyhub:corrupt:<số> (AC8).
- Trong walkthrough, giải thích vì sao toISOString().slice(0, 10) sai ở múi giờ UTC+7, kèm ví dụ giờ cụ thể.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P3 — Chặng M3: Lộ trình + Checkpoint

```text
/next-milestone
Chặng: M3 — Màn hình Lộ trình + 4 Checkpoint Giai đoạn 6.
Điều kiện: chỉ làm sau khi tôi đã học xong Bài 3.2 với mentor.
Phạm vi SPEC: F2 (mục 7), R2.1–R2.3, R3.1, R3.2, R3.6, R3.7, R8 (applyLessonStatus, percentDone, lessonMinutes), R9.5, R6.4, ui/toast.js showToast (R9.3), mục 12 (dòng M3).

File được tạo: js/core/progress.js.
File được sửa: js/views/roadmap.js, js/ui/toast.js, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- progress.js ở chặng này chỉ có 3 hàm: applyLessonStatus (agent viết), percentDone và lessonMinutes (BẠN LÀM).
- Bộ lọc Giai đoạn và Trạng thái kết hợp AND; nhóm bài theo giai đoạn, tiêu đề nhóm "Giai đoạn N — Tên" + "k/m bài xong". Gắn sự kiện bằng event delegation trên vùng danh sách (1 listener cho cả danh sách).
- Mỗi thẻ bài: mã bài (font mono), tiêu đề, <select> trạng thái 3 nhãn R9.5, "x.xh / 3h sàn", huy hiệu "Vượt sàn 3h — bình thường với bài nặng" khi đủ điều kiện R3.6 (màu trung tính), nút "Ghi chú" mở <dialog> sửa note (tối đa 2000 ký tự).
- Nhóm Giai đoạn 6 có thêm 4 dòng checkpoint 6A–6D với checkbox "Đạt".
- Mọi thay đổi đi qua setState với spread, không sửa trực tiếp state.
- Test thêm: T4, T13, T14 và phần percentDone của T12.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. percentDone(lessons) trong js/core/progress.js — đầu vào: mảng Lesson; đầu ra: số nguyên 0..100 theo R3.1 (mảng rỗng trả 0; không làm thay đổi mảng đầu vào). Chấm bằng: T4, T12.
2. lessonMinutes(sessions, lessonId) trong js/core/progress.js — đầu vào: mảng Session và mã bài; đầu ra: tổng số phút của bài đó, không có session thì 0 (R3.2). Chấm bằng: T14.

Không làm ở chặng này: form nhập session, Dashboard.

Tôi sẽ kiểm tra:
- Đổi bài 2.5 sang "Xong" → F5 → vẫn "Xong"; trong Local Storage bài 2.5 có startedAt và completedAt bằng ngày hôm nay.
- Đổi bài 2.5 về "Chưa học" → startedAt và completedAt thành null.
- Lọc Giai đoạn 2 + Trạng thái "Xong" chỉ hiện các bài thỏa cả hai.
- Tích checkpoint 6A → F5 → vẫn tích; Local Storage có passedAt.
- tests/index.html: 0 fail.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P4 — Chặng M4: Nhật ký buổi học

```text
/next-milestone
Chặng: M4 — Màn hình Nhật ký buổi học.
Điều kiện: chỉ làm sau khi tôi đã học xong Bài 3.3 với mentor.
Phạm vi SPEC: F3 (mục 7), R2.4, R3.3, R3.5, R5.3–R5.5, R8 (weekMinutes, currentLesson, handleSessionSubmit), R9.1, R9.3, R9.4, R9.6, mục 12 (dòng M4).

File được sửa: js/core/progress.js (thêm weekMinutes và currentLesson), js/views/log.js, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- Form đúng F3: input date mặc định hôm nay có max = hôm nay; select 30 bài mặc định currentLesson (R3.5, R9.6); input number min 1 max 600 step 1; textarea maxlength 500. Mỗi ô có phần tử <p class="form__error" id="err-<tên ô>"> để hiện lỗi. Gắn handleSessionSubmit vào sự kiện submit của form.
- Bảng session sắp date giảm dần, lọc theo bài, dòng tổng "Tổng: X phút (Y giờ)", nút Xóa mở <dialog> xác nhận (R9.1).
- Test thêm: T15 và T6.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. handleSessionSubmit(event, ctx) trong js/views/log.js — đầu vào: sự kiện submit và ctx = { state, setState }; các bước phải làm: chặn tải lại trang bằng event.preventDefault(); đọc dữ liệu bằng new FormData(event.target); gọi validateSession; nếu sai thì ghi từng thông báo vào đúng <p id="err-<tên ô>"> và dừng; nếu đúng thì tạo session có id = crypto.randomUUID(), áp dụng R2.4 cho bài tương ứng bằng applyLessonStatus, gọi setState với spread, gọi showToast("Đã lưu"), event.target.reset(). Đầu ra: không trả về. Chấm bằng: AC3, AC4 và các bước "Tôi sẽ kiểm tra" bên dưới.

Không làm ở chặng này: Dashboard.

Tôi sẽ kiểm tra:
- Nhập 0 phút → hiện lỗi dưới ô, bảng không đổi (AC4). Thử thêm "abc" và 601.
- Thêm 200 phút cho bài 2.5 → sang Lộ trình thấy "3.3h / 3h sàn" và huy hiệu Vượt sàn (AC3).
- Thêm session cho bài 3.1 đang "Chưa học" → Lộ trình hiện bài 3.1 "Đang học".
- Xóa 1 session: có hộp xác nhận; bấm Hủy thì không xóa.
- tests/index.html: 0 fail.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P5 — Chặng M5: Bảng điều khiển

```text
/next-milestone
Chặng: M5 — Màn hình Bảng điều khiển (Tổng quan).
Điều kiện: đã duyệt M4.
Phạm vi SPEC: F1 (mục 7), R3.1, R3.4, R3.5, R4.5 (chỉ đếm số thẻ đến hạn), R8 (streak, dueQueue), mục 8.2 (lưới 3 cột từ 768px), mục 12 (dòng M5).

File được tạo: js/core/leitner.js (chỉ hàm dueQueue ở chặng này).
File được sửa: js/core/progress.js (thêm streak), js/views/dashboard.js, css/layout.css, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- Đúng 6 thẻ số liệu theo thứ tự F1, thẻ (1) có <progress max="100">; thẻ (2) có nút "Mở lộ trình" chuyển sang #/roadmap; thẻ (5) có nút "Ôn ngay" chuyển sang #/cards khi số thẻ > 0.
- Thẻ "Chuỗi ngày học" và "Thẻ cần ôn" có viền trái 4px màu --color-accent; chữ trong thẻ vẫn dùng --color-text (không dùng --color-accent làm màu chữ, SPEC 8.1).
- Danh sách 5 session gần nhất: ngày · mã bài · số phút · ghi chú; trống thì hiện "Chưa có buổi học nào."
- dueQueue do agent viết.
- Test thêm: T5, T8 (phần đếm và thứ tự của dueQueue), phần dueQueue của T12.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. streak(sessions, today) trong js/core/progress.js — đầu vào: mảng Session và ngày hôm nay "YYYY-MM-DD"; đầu ra: số ngày học liên tục theo đúng R3.4 (được dùng addDays). Chấm bằng: T5.

Tôi sẽ kiểm tra:
- Lần đầu (đã Xóa Local Storage): 0/30 bài (0%), Console sạch (AC1).
- Đánh dấu 2.5 "Xong" → Tổng quan hiện 1/30 (3%) (AC2).
- Thêm session hôm nay và hôm qua → Chuỗi ngày học = 2.
- Thẻ cần ôn hiện 8 (8 thẻ mẫu đến hạn hôm nay).
- Rộng ≥ 768px: 3 cột; 375px: 1 cột.
- tests/index.html: 0 fail.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P6 — Chặng M6: Flashcard Leitner

```text
/next-milestone
Chặng: M6 — Màn hình Flashcard (Ôn hôm nay + Quản lý thẻ).
Điều kiện: đã duyệt M5.
Phạm vi SPEC: F4 (mục 7), R4.1–R4.5, R5 (validateCard), R8 (reviewCard), R9.1–R9.4, mục 12 (dòng M6).

File được sửa: js/core/leitner.js (thêm INTERVALS và reviewCard), js/views/cards.js, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- INTERVALS do agent khai báo đúng R4.1 và export.
- 2 tab "Ôn hôm nay" và "Quản lý thẻ" dùng <button role="tab"> với aria-selected; vùng nội dung role="tabpanel".
- Ôn: hiện mặt trước; "Lật thẻ" hiện mặt sau + từ nguyên + ví dụ; chỉ sau khi lật mới hiện "Chưa nhớ" và "Nhớ". Phím tắt Space = lật, 1 = Chưa nhớ, 2 = Nhớ; phím tắt chỉ hoạt động khi đang ở tab Ôn và con trỏ không nằm trong ô nhập.
- Quản lý: form thêm/sửa đủ 6 trường; bảng thẻ có cột Mặt trước, Tag, Hộp, Ngày ôn kế tiếp, Sửa, Xóa; ô tìm kiếm không phân biệt hoa thường trên front hoặc back. Sửa thẻ tuân R9.2.
- Test thêm: T7 và hoàn tất T8.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. reviewCard(card, rating, today) trong js/core/leitner.js — đầu vào: 1 Card, rating là "remember" hoặc "forget", ngày hôm nay; đầu ra: 1 Card MỚI (không sửa card cũ) với box, dueDate, lastReviewedAt theo R4.2–R4.3, các trường khác giữ nguyên. Chấm bằng: T7.

Tôi sẽ kiểm tra:
- Ôn 1 thẻ Hộp 1, bấm "Nhớ" → thẻ rời hàng đợi; Quản lý thẻ hiện Hộp 2, ngày ôn = hôm nay + 2 ngày (AC5).
- Bấm "Chưa nhớ" trên 1 thẻ → Hộp 1, ngày ôn = ngày mai.
- Ôn hết hàng đợi → hiện "Hôm nay bạn đã ôn xong."
- Thêm thẻ có front toàn dấu cách → hiện lỗi; sửa 1 thẻ → hộp và ngày ôn không đổi.
- Dùng phím Space, 1, 2 ôn được mà không cần chuột.
- tests/index.html: 0 fail.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P7 — Chặng M7: Sổ lỗi + Drill + Sổ câu hỏi

```text
/next-milestone
Chặng: M7 — Màn hình Sổ lỗi, màn hình Drill và màn hình Sổ câu hỏi.
Điều kiện: đã duyệt M6.
Phạm vi SPEC: F5, F6, F8 (mục 7), thực thể Question và 6 tầng ở mục 5.3, R5 (validateBug, validateQuestion), R8 (countByLayer, validateQuestion), R9.1–R9.4, mục 9 S1, mục 12 (dòng M7).

File được sửa: js/core/progress.js (thêm countByLayer), js/core/validate.js (thêm validateQuestion), js/views/bugs.js, js/views/drills.js, js/views/questions.js, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- Sổ lỗi: form đủ 8 trường F5; select Tầng có 7 lựa chọn (Chưa xác định, 1 Network … 6 Resource); ô Thông báo lỗi dùng --font-mono; danh sách dùng <details>/<summary>; lọc theo Tầng và Trạng thái; 7 ô thống kê lấy số từ countByLayer.
- Drill: nhóm theo giai đoạn; checkbox "Đã làm" cập nhật doneAt; ô ghi chú lưu ở sự kiện change; dòng đầu "Đã làm k/26 drill".
- Sổ câu hỏi: đúng F8 — form thêm nhanh kiểm tra bằng validateQuestion; bộ lọc trạng thái mặc định "Chưa giải đáp"; <dialog> ghi câu trả lời; nút "Mở lại"; nút Xóa có xác nhận; dòng đầu "Chưa giải đáp: k câu".
- Mọi chuỗi người dùng nhập hiển thị bằng textContent.
- Test thêm: T18, T19.

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. countByLayer(bugs) trong js/core/progress.js — đầu vào: mảng Bug; đầu ra: object đủ 7 khóa 1, 2, 3, 4, 5, 6, unknown, mỗi khóa là số lỗi (layer null tính vào unknown), mảng rỗng vẫn trả đủ 7 khóa bằng 0. Chấm bằng: T18.
2. validateQuestion(input, { lessonIds, today }) trong js/core/validate.js — đầu vào: { date, lessonId, text } từ form; đầu ra: { ok: true, value } hoặc { ok: false, errors } theo R5 và ràng buộc Question ở SPEC 5.3 (lessonId rỗng "" được đổi thành null). Chấm bằng: T19.

Tôi sẽ kiểm tra:
- Thêm lỗi tiêu đề <img src=x onerror=alert(1)> → hiển thị đúng nguyên chữ, không bật alert (AC6).
- Thêm 2 lỗi Tầng 2 và 1 lỗi Chưa xác định → ô thống kê hiện đúng 2 và 1; lọc Tầng 2 chỉ còn 2 lỗi.
- Đổi 1 lỗi sang "resolved" → Tổng quan giảm số "Lỗi đang mở".
- Tích drill D2.1 → F5 → vẫn tích, đầu trang "Đã làm 1/26 drill".
- Thêm câu hỏi toàn dấu cách → hiện lỗi; thêm câu hỏi hợp lệ cho bài 3.1 → hiện trong "Chưa giải đáp"; ghi câu trả lời → câu hỏi rời bộ lọc "Chưa giải đáp"; bấm "Mở lại" → quay lại, câu trả lời vẫn còn.
- tests/index.html: 0 fail; F12 Console sạch.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P8 — Chặng M8: Cài đặt, sao lưu, khôi phục, tóm tắt

```text
/next-milestone
Chặng: M8 — Màn hình Cài đặt: mục tiêu giờ/tuần, xuất/nhập sao lưu, xóa toàn bộ, sao chép tóm tắt.
Điều kiện: đã duyệt M7.
Phạm vi SPEC: F7 (mục 7), R7.1–R7.5, R5 (validateWeeklyGoal), R6.5, R8 (buildSummary, formatDateTimeVN), mục 12 (dòng M8).

File được tạo: js/core/summary.js.
File được sửa: js/views/settings.js, css/components.css, tests/core.test.js, PROGRESS.md.

Yêu cầu bắt buộc:
- Xuất: Blob + URL.createObjectURL + <a download="studyhub-backup-YYYY-MM-DD.json"> + URL.revokeObjectURL.
- Nhập: <input type="file" accept=".json,application/json">, đọc bằng file.text(), kiểm tra bằng isValidState; hộp xác nhận <dialog> ghi số session, thẻ, lỗi, câu hỏi sẽ thay thế; chỉ ghi đè khi bấm "Thay thế".
- Xóa toàn bộ: nút chỉ bật khi ô xác nhận có đúng chuỗi XOA.
- Tóm tắt: gọi buildSummary; ghi bằng navigator.clipboard.writeText; nếu lỗi thì hiện <textarea readonly> chứa văn bản.
- Dòng "Lưu lần cuối: dd/mm/yyyy HH:mm" dùng formatDateTimeVN.
- Không dùng alert(), confirm(), prompt().
- Test thêm: T17 (agent dựng fixture đúng mô tả ở SPEC mục 10).

BẠN LÀM (chỉ viết khung theo rule 02 mục E.2):
1. buildSummary(state, today) trong js/core/summary.js — đầu vào: AppState và ngày hôm nay; đầu ra: 1 chuỗi nhiều dòng (nối bằng "\n") đúng từng dòng mẫu R7.5, kể cả phần câu hỏi chưa giải đáp và trường hợp currentLesson là null. Được dùng các hàm percentDone, currentLesson, weekMinutes, streak, dueQueue đã có. Chấm bằng: T17.

Tôi sẽ kiểm tra:
- Xuất sao lưu → Xóa toàn bộ (gõ XOA) → Nhập lại file vừa xuất → dữ liệu trở lại như trước (AC7).
- Nhập 1 file .json bất kỳ không đúng cấu trúc → thông báo "File sao lưu không hợp lệ", dữ liệu không đổi.
- Bấm "Sao chép tóm tắt" rồi dán vào Notepad → đúng định dạng mẫu R7.5, có dòng câu hỏi chưa giải đáp (AC13).
- Đặt mục tiêu 0 hoặc 61 giờ → hiện lỗi; đặt 12 → Tổng quan hiện "/12h".
- tests/index.html: 0 fail.

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau bàn giao BẠN LÀM, dừng sau Walkthrough.
```

---

## P9 — Chặng M9: Rà soát cuối, README, triển khai GitHub Pages

```text
/next-milestone
Chặng: M9 — Rà soát a11y và responsive, chạy toàn bộ AC1–AC13, viết README.md, chuẩn bị triển khai GitHub Pages.
Điều kiện: đã duyệt M8.
Phạm vi SPEC: mục 8.3, mục 9, mục 11 (AC1–AC13), mục 12 (dòng M9).

File được tạo: README.md, .gitignore.
File được sửa: chỉ những file cần để sửa lỗi phát hiện khi rà soát (liệt kê từng file và lý do trong Kế hoạch), PROGRESS.md. Không sửa phần thân các hàm BẠN LÀM; nếu chúng có lỗi, báo tôi để tôi tự sửa.

Yêu cầu bắt buộc:
- Chạy lần lượt AC1–AC11 và AC13 bằng trình duyệt tích hợp, lập bảng: Mã AC · Các bước · Kết quả (ĐẠT/KHÔNG ĐẠT) · Ảnh chụp. Sửa đến khi mọi mục ĐẠT.
- README.md gồm đúng 6 mục: Giới thiệu; Tính năng (F1–F8, mỗi dòng 1 câu); Cách chạy trên máy (Live Server hoặc python -m http.server 5500); Cách chạy test; Sao lưu dữ liệu; Triển khai GitHub Pages.
- .gitignore gồm: .DS_Store, Thumbs.db, *.log.
- Trong Walkthrough, viết hướng dẫn từng bước để TÔI tự triển khai: các lệnh git push lên GitHub, đường dẫn Settings → Pages → Source "Deploy from a branch" → Branch main, thư mục / (root) → Save, và URL dạng https://<tên-tài-khoản>.github.io/studyhub/. Bạn không tự chạy git push.
- Nhắc riêng rủi ro phân biệt hoa/thường tên file trên GitHub Pages (Linux) và kiểm tra mọi đường dẫn import trong js/ khớp chính xác chữ hoa/thường với tên file.

BẠN LÀM: tôi tự chạy git push, bật GitHub Pages và kiểm tra AC12 trên URL thật.

Tôi sẽ kiểm tra:
- Bảng AC1–AC11 và AC13 đều ĐẠT.
- Sau khi tôi tự push và bật Pages: AC1 và AC2 đạt trên URL GitHub Pages (AC12).

Làm theo đúng skill next-milestone: dừng sau Kế hoạch, dừng sau Walkthrough (chặng này không có bàn giao code BẠN LÀM).
```

---

## Prompt dùng khi cần (dán khi gặp tình huống)

### X1 — Báo lỗi (agent phải chẩn đoán trước khi sửa)

```text
Chặng M<số>. Tôi gặp lỗi.
- Bước tái hiện: <1. … 2. … 3. …>
- Kết quả mong đợi theo SPEC mục <mã>: <…>
- Kết quả thực tế: <…>
- F12 Console / Terminal: <dán nguyên văn thông báo lỗi>

Chưa sửa code. Hãy chẩn đoán theo chuỗi 6 tầng, nêu tầng bất thường đầu tiên và bằng chứng (lệnh đã chạy + kết quả), giải thích nguyên nhân bằng tiếng Việt, đề xuất cách sửa (file, dòng, nội dung thay đổi). Nếu lỗi nằm trong hàm BẠN LÀM: chỉ chỉ ra chỗ sai, không đưa code sửa. Chờ tôi gõ "SỬA" rồi mới sửa phần do bạn viết.
```

### X2 — Agent làm ngoài phạm vi

```text
DỪNG. Bạn đã tạo/sửa <tên file hoặc hàm> nằm ngoài phạm vi chặng M<số> theo SPEC mục 12 (hoặc đã viết vào phần BẠN LÀM của tôi).
1. Liệt kê toàn bộ file bạn đã tạo/sửa trong chặng này.
2. Hoàn tác thay đổi ở các file ngoài phạm vi bằng cách sửa file (không dùng git reset/checkout). Nếu bạn đã viết vào hàm BẠN LÀM, đưa thân hàm về lại đúng khung ở rule 02 mục E.2.
3. Chạy lại /self-audit và báo cáo. Sau đó DỪNG.
```

### X3 — Giải thích sâu hơn một đoạn code

```text
Giải thích lại hàm <tên hàm> trong <đường dẫn file>, dòng <a>–<b>, cho người biết Excel và SQL nhưng mới học JavaScript:
1. Nghĩa từng dòng.
2. Chạy tay với 1 bộ dữ liệu cụ thể (ghi rõ giá trị đầu vào, giá trị từng biến sau mỗi dòng, giá trị trả về) dưới dạng bảng.
3. So sánh với 1 công thức Excel hoặc câu SQL tương đương.
Không sửa code.
```

### X4 — Nộp câu trả lời kiểm tra hiểu bài

```text
Đây là câu trả lời của tôi cho 3 câu hỏi kiểm tra M<số>:
1. <…>
2. <…>
3. <…>
Chấm từng câu: Đúng / Đúng một phần / Sai, giải thích phần thiếu hoặc sai bằng ví dụ khác. Không sửa code.
```

### X5 — Mở cuộc hội thoại mới giữa chừng

```text
Tiếp tục dự án StudyHub. Đọc SPEC.md, .agents/rules/*, .agents/skills/*/SKILL.md và PROGRESS.md. Chạy git status và git log --oneline -10.
Cho tôi biết: chặng gần nhất đã duyệt, chặng tiếp theo theo SPEC mục 12 (kèm bài "Học trước"), phần BẠN LÀM nào còn dở (tìm chuỗi "TODO (BẠN LÀM)" trong code), và có thay đổi nào chưa commit không. Không viết code. DỪNG chờ tôi.
```
