# SPEC.md — StudyHub: Sổ tay Tự học Full-stack (v2.0)

> File này là **nguồn sự thật duy nhất** (single source of truth). Agent phải đọc toàn bộ file này trước mỗi chặng. Nếu yêu cầu trong prompt mâu thuẫn với SPEC.md, agent phải DỪNG và hỏi, không tự chọn.

## 1. Mục tiêu sản phẩm

StudyHub là web app chạy trên trình duyệt, giúp **một người tự học** theo dõi lộ trình 30 bài học full-stack (7 giai đoạn), ghi giờ học, ôn thuật ngữ bằng flashcard, ghi sổ lỗi theo chuỗi chẩn đoán 6 tầng, đánh dấu System Drill và ghi lại câu hỏi phát sinh khi học.

- Người dùng: 1 người, dùng máy Windows, trình duyệt Chrome bản mới nhất.
- Không có đăng nhập, không có server, không có cơ sở dữ liệu. Dữ liệu nằm trong `localStorage` của trình duyệt.
- Ngôn ngữ giao diện: **tiếng Việt có dấu**. Tên biến, hàm, file trong code: **tiếng Anh**. Chú thích (comment) trong code: **tiếng Việt**.

## 2. Phạm vi

### 2.1 Trong phạm vi (9 tính năng)

| Mã | Tính năng | Màn hình (route) |
| :--- | :--- | :--- |
| F1 | Bảng điều khiển (Dashboard) | `#/dashboard` |
| F2 | Lộ trình 30 bài + 4 Checkpoint GĐ6 | `#/roadmap` |
| F3 | Nhật ký buổi học | `#/log` |
| F4 | Flashcard thuật ngữ (Leitner 5 hộp) | `#/cards` |
| F5 | Sổ lỗi theo 6 tầng | `#/bugs` |
| F6 | Danh sách System Drill | `#/drills` |
| F7 | Sao lưu, khôi phục, tóm tắt tiến độ, cài đặt | `#/settings` |
| F8 | Sổ câu hỏi (ghi thắc mắc khi học, đánh dấu đã có câu trả lời) | `#/questions` |
| F9 | Đọc bài học trực tiếp (Markdown, mục lục tự động, tự nghiệm thu) | `#/lesson/<id>` |

### 2.2 Ngoài phạm vi (agent KHÔNG được làm)

- Đăng nhập, tài khoản, đồng bộ đám mây, backend, API, chat AI trong app (cần backend giữ API key — để dành cho sau Giai đoạn 6).
- Đồng hồ bấm giờ / Pomodoro, thông báo đẩy, PWA/offline service worker.
- Chế độ tối (dark mode). Biểu đồ (chart). Đa ngôn ngữ.
- Bất kỳ thư viện, framework, CDN, font tải ngoài nào.

## 3. Công nghệ đã khóa

| Hạng mục | Lựa chọn bắt buộc | Cấm dùng |
| :--- | :--- | :--- |
| Cấu trúc | HTML5 ngữ nghĩa, 1 file `index.html` | Nhiều trang HTML cho các màn hình |
| Giao diện | CSS3 thuần, biến `:root`, đặt tên lớp BEM | Tailwind, Bootstrap, Sass, CSS-in-JS |
| Logic | JavaScript ES2022 thuần, ES Modules (`type="module"`) | React, Vue, jQuery, TypeScript, bất kỳ gói npm nào |
| Lưu trữ | `localStorage`, 1 khóa duy nhất `studyhub:v1` | IndexedDB, cookie, server |
| Chạy local | VS Code extension **Live Server** (cổng 5500) hoặc `python -m http.server 5500` | Mở trực tiếp file bằng `file://` (ES Modules sẽ bị chặn) |
| Kiểm thử | Trang `tests/index.html` tự viết, chạy trong trình duyệt | Jest, Vitest, Node.js |
| Triển khai | GitHub Pages (nhánh `main`, thư mục gốc) | Vercel, Netlify |

Lý do: khớp đúng phần người học đang học (HTML/CSS/JS, Giai đoạn 2–3), không cần cài Node.js, người học đọc hiểu và duyệt được từng dòng code.

## 4. Cấu trúc thư mục bắt buộc

```text
studyhub/
├── index.html
├── SPEC.md
├── PROMPTS.md            (bộ prompt, người dùng dán vào Agent)
├── PROGRESS.md           (nhật ký duyệt chặng, agent cập nhật)
├── README.md
├── .gitignore
├── .agents/
│   ├── rules/
│   │   ├── 01-project.md
│   │   └── 02-teaching.md
│   └── skills/
│       ├── next-milestone/
│       │   └── SKILL.md
│       └── self-audit/
│           └── SKILL.md
├── css/
│   ├── tokens.css        (biến :root: màu, cỡ chữ, khoảng cách)
│   ├── base.css          (reset, body, typography, focus)
│   ├── layout.css        (header, nav, main, lưới)
│   ├── components.css    (button, card, form, badge, table, toast)
│   └── lesson.css        (bố cục đọc bài học, mục lục, khối Markdown, checklist)
├── docs/
│   └── lessons/
│       ├── <mã-bài>.md   (ví dụ 1.1.md, 1.2.md, 6A.1.md)
│       └── SAVE_POINT.md
├── js/
│   ├── app.js            (điểm khởi động + router)
│   ├── store.js          (giữ state trong RAM, getState / setState)
│   ├── core/             (logic thuần, KHÔNG chạm DOM, có test)
│   │   ├── dates.js
│   │   ├── storage.js
│   │   ├── seed.js
│   │   ├── validate.js
│   │   ├── progress.js
│   │   ├── leitner.js
│   │   ├── summary.js
│   │   ├── route.js
│   │   └── markdown.js
│   ├── ui/
│   │   ├── dom.js          (hàm tạo phần tử an toàn)
│   │   ├── toast.js        (thông báo ngắn)
│   │   └── markdown-dom.js (dựng cây DOM Markdown và mục lục an toàn)
│   └── views/
│       ├── dashboard.js
│       ├── roadmap.js
│       ├── roadmap-card.js (hàm dựng thẻ bài học và hộp Checkpoint cho Lộ trình)
│       ├── lesson.js
│       ├── log.js
│       ├── cards.js
│       ├── bugs.js
│       ├── drills.js
│       ├── questions.js
│       └── settings.js
└── tests/
    ├── index.html
    ├── harness.js
    ├── core.test.js
    └── markdown.test.js
```

Quy tắc:
- File trong `js/core/` **không được** dùng `document`, `window`, `localStorage` (ngoại trừ `storage.js` được dùng `localStorage`).
- `js/store.js` export đúng 4 hàm: `initStore()` (gọi `loadState`, trả `{ recovered }`); `getState()` (trả state hiện tại); `setState(updater)` (`updater` là hàm nhận state cũ, trả state mới; `setState` gọi `saveState`, nếu lưu lỗi thì gọi `showBanner` với câu ở R6.3, rồi gọi hàm đã đăng ký qua `onChange`); `onChange(fn)` (đăng ký 1 hàm render lại route hiện tại).
- Mọi file màn hình chính trong `js/views/` export đúng 1 hàm `render(container, { state, setState })` (riêng `roadmap-card.js` là module phụ trợ tách từ `roadmap.js`, export `buildLessonCard` và `buildCheckpointBox`). View không được gọi `localStorage` trực tiếp.
- Ở M1 (chưa có store.js), router gọi `render(container, {})`; từ M2 router truyền `ctx = { state: getState(), setState }`. Trong toàn bộ SPEC, `ctx` luôn chỉ gồm đúng 2 trường `state` và `setState`.

### 4.1 Router & điều hướng

| Route | Nhãn trên nav | View |
| :--- | :--- | :--- |
| `#/dashboard` | Tổng quan | `views/dashboard.js` |
| `#/roadmap` | Lộ trình | `views/roadmap.js` |
| `#/log` | Nhật ký | `views/log.js` |
| `#/cards` | Flashcard | `views/cards.js` |
| `#/bugs` | Sổ lỗi | `views/bugs.js` |
| `#/drills` | Drill | `views/drills.js` |
| `#/questions` | Câu hỏi | `views/questions.js` |
| `#/settings` | Cài đặt | `views/settings.js` |
| `#/lesson/<id>` | *(thuộc Lộ trình trên nav)* | `views/lesson.js` |

- Router lắng nghe sự kiện `hashchange` và `DOMContentLoaded`.
- Mọi hash bắt đầu bằng `#/lesson/` được định tuyến vào `views/lesson.js`; link "Lộ trình" (`#/roadmap`) trên nav được đánh dấu `aria-current="page"`, `document.title` là `"Bài <id> · StudyHub"` nếu mã bài hợp lệ hoặc `"Không tìm thấy bài · StudyHub"` nếu mã bài không hợp lệ.
- Hash rỗng hoặc không khớp bảng route trên → `location.replace('#/dashboard')`.
- Mỗi lần đổi route: xóa nội dung `<main id="app">`, gọi `render` của view, cập nhật `aria-current="page"` trên link nav, đổi `document.title`, đặt focus vào `#app` với `appEl.focus({ preventScroll: true })`. Khi vẽ lại cùng route do `setState`, không gọi `appEl.focus()`.

## 5. Mô hình dữ liệu

### 5.1 Khóa lưu trữ

- Khóa chính: `studyhub:v1` — chứa 1 chuỗi JSON của đối tượng `AppState`.
- Khóa dự phòng khi dữ liệu hỏng: `studyhub:corrupt:<epochMillis>`.

### 5.2 AppState

```js
{
  schemaVersion: 1,                 // số nguyên, hiện tại luôn = 1
  createdAt: "2026-12-06T13:00:00.000Z",  // ISO 8601 đầy đủ
  updatedAt: "2026-12-06T13:00:00.000Z",
  lessons: Lesson[],                // đúng 30 phần tử
  checkpoints: Checkpoint[],        // đúng 4 phần tử: 6A, 6B, 6C, 6D
  sessions: Session[],
  cards: Card[],
  bugs: Bug[],
  drills: Drill[],                  // đúng 26 phần tử
  questions: Question[],
  settings: { weeklyGoalHours: 10 } // số nguyên 1..60
}
```

### 5.3 Các thực thể

| Thực thể | Trường | Kiểu & ràng buộc |
| :--- | :--- | :--- |
| Lesson | `id` | chuỗi cố định từ seed, ví dụ `"2.5"`, `"6A.1"` |
| Lesson | `stageId` | số nguyên 1..7 |
| Lesson | `order` | số nguyên 1..30, thứ tự học |
| Lesson | `title` | chuỗi từ seed, không cho sửa |
| Lesson | `baselineHours` | số, luôn = 3 (giờ sàn) |
| Lesson | `status` | `"not_started"` \| `"in_progress"` \| `"done"` |
| Lesson | `startedAt` | `"YYYY-MM-DD"` hoặc `null` |
| Lesson | `completedAt` | `"YYYY-MM-DD"` hoặc `null` |
| Lesson | `note` | chuỗi, tối đa 2000 ký tự, mặc định `""` |
| Lesson | `checkedItems` | `string[]`, mảng chuỗi nội dung ô tự nghiệm thu đã `trim()`, mặc định `[]` |
| Checkpoint | `id` | `"6A"` \| `"6B"` \| `"6C"` \| `"6D"` |
| Checkpoint | `status` | `"pending"` \| `"passed"` |
| Checkpoint | `passedAt` | `"YYYY-MM-DD"` hoặc `null` |
| Session | `id` | chuỗi từ `crypto.randomUUID()` |
| Session | `date` | `"YYYY-MM-DD"`, không được lớn hơn ngày hôm nay |
| Session | `lessonId` | phải trùng 1 `Lesson.id` có thật |
| Session | `minutes` | số nguyên 1..600 |
| Session | `note` | chuỗi, tối đa 500 ký tự |
| Card | `id` | `crypto.randomUUID()` |
| Card | `front` | chuỗi bắt buộc sau khi `trim()`, 1..200 ký tự |
| Card | `back` | chuỗi bắt buộc sau khi `trim()`, 1..1000 ký tự |
| Card | `etymology` | chuỗi, tối đa 300 ký tự, mặc định `""` |
| Card | `example` | chuỗi, tối đa 500 ký tự, mặc định `""` |
| Card | `tag` | `"html"` \| `"css"` \| `"js"` \| `"git"` \| `"cli"` \| `"system"` \| `"other"` |
| Card | `lessonId` | 1 `Lesson.id` hoặc `null` |
| Card | `box` | số nguyên 1..5 |
| Card | `dueDate` | `"YYYY-MM-DD"` |
| Card | `createdAt` | ISO 8601 đầy đủ |
| Card | `lastReviewedAt` | `"YYYY-MM-DD"` hoặc `null` |
| Bug | `id` | `crypto.randomUUID()` |
| Bug | `date` | `"YYYY-MM-DD"`, không lớn hơn hôm nay |
| Bug | `title` | bắt buộc sau `trim()`, 1..120 ký tự |
| Bug | `errorMessage` | chuỗi, tối đa 2000 ký tự |
| Bug | `layer` | số nguyên 1..6 hoặc `null` (= "Chưa xác định") |
| Bug | `lessonId` | 1 `Lesson.id` hoặc `null` |
| Bug | `cause` | chuỗi, tối đa 1000 ký tự |
| Bug | `fix` | chuỗi, tối đa 1000 ký tự |
| Bug | `status` | `"open"` \| `"resolved"` |
| Drill | `id` | chuỗi cố định từ seed, ví dụ `"D2.1"` |
| Drill | `stageId` | số nguyên 1..7 |
| Drill | `title` | chuỗi từ seed, không cho sửa |
| Drill | `done` | boolean |
| Drill | `doneAt` | `"YYYY-MM-DD"` hoặc `null` |
| Drill | `note` | chuỗi, tối đa 500 ký tự |
| Question | `id` | `crypto.randomUUID()` |
| Question | `date` | `"YYYY-MM-DD"`, không lớn hơn hôm nay |
| Question | `lessonId` | 1 `Lesson.id` hoặc `null` |
| Question | `text` | bắt buộc sau `trim()`, 1..500 ký tự |
| Question | `answer` | chuỗi, tối đa 2000 ký tự, mặc định `""` |
| Question | `status` | `"open"` \| `"answered"` |
| Question | `answeredAt` | `"YYYY-MM-DD"` hoặc `null` |

Tên 6 tầng (dùng cho `Bug.layer`): 1 = Network, 2 = Port, 3 = Process, 4 = Service, 5 = Log, 6 = Resource.

### 5.4 Dữ liệu khởi tạo (seed) — `js/core/seed.js`

**7 giai đoạn (`STAGES`)**: 1 Nền tảng Web, UI/UX & Git · 2 Giao diện tĩnh HTML/CSS · 3 JavaScript tương tác · 4 WSL2, TypeScript & API Contract · 5 Front-end Next.js · 6 Back-end Express + PostgreSQL · 7 Hiệu năng, Cloud & Triển khai.

**30 bài học (`LESSONS`)** — tất cả `status: "not_started"`, `baselineHours: 3`:

| order | id | stageId | title |
| :--- | :--- | :--- | :--- |
| 1 | 1.1 | 1 | Capstone & Wireframing |
| 2 | 1.2 | 1 | Client-Server, DNS/HTTP, Terminal & Git |
| 3 | 1.3 | 1 | Phân cấp thị giác, màu 60-30-10 & Typography |
| 4 | 2.1 | 2 | Semantic HTML5 & SEO |
| 5 | 2.2 | 2 | HTML5 Forms & Regex Validation |
| 6 | 2.3 | 2 | CSS Variables & Box Model |
| 7 | 2.4 | 2 | Flexbox, Grid, Positioning & Mobile-First |
| 8 | 2.5 | 2 | BEM, căn thẻ, Git Branch/PR & GitHub Pages |
| 9 | 3.1 | 3 | Biến, hàm, Closure, Spread, ?. ?? & 7 Array Methods |
| 10 | 3.2 | 3 | DOM & Event Delegation |
| 11 | 3.3 | 3 | Xử lý Form & localStorage |
| 12 | 3.4 | 3 | Event Loop, Promise, async/await & fetch |
| 13 | 4.1 | 4 | Cài WSL2 Ubuntu, nvm, ESLint/Prettier |
| 14 | 4.2 | 4 | TypeScript cốt lõi |
| 15 | 4.3 | 4 | REST API Contract, Zod & MSW |
| 16 | 5.1 | 5 | Next.js 16 App Router & TailwindCSS |
| 17 | 5.2 | 5 | Routing, proxy.ts & Core Hooks |
| 18 | 5.3 | 5 | Data Fetching & TanStack Query |
| 19 | 5.4 | 5 | React Hook Form + Zod & Shadcn UI |
| 20 | 6A.1 | 6 | Kiến trúc Express, Pino, Zod & /health |
| 21 | 6A.2 | 6 | Vitest + Supertest & GitHub Actions CI |
| 22 | 6B.1 | 6 | Docker, PostgreSQL & lược đồ 10 bảng |
| 23 | 6B.2 | 6 | Migration, Seed CLI & pg Pool |
| 24 | 6C.1 | 6 | CRUD, Soft Delete & SQL Transaction |
| 25 | 6C.2 | 6 | Upload Cloudflare R2 & tích hợp thật |
| 26 | 6D.1 | 6 | Session Argon2, RBAC 3 tầng & SoD |
| 27 | 6D.2 | 6 | Google OAuth, Rate Limit, Helmet & CSRF |
| 28 | 7.1 | 7 | Lighthouse, Docker Prod, Backup & Restore |
| 29 | 7.2 | 7 | Triển khai Neon + Render + Vercel |
| 30 | 7.3 | 7 | Giám sát lỗi & mô phỏng sự cố |

**4 Checkpoint (`CHECKPOINTS`)**: `6A`, `6B`, `6C`, `6D`, tất cả `status: "pending"`, `passedAt: null`.

**26 Drill (`DRILLS`)** — tất cả `done: false`:

| id | stageId | title |
| :--- | :--- | :--- |
| D1.1 | 1 | nslookup: phân giải tên miền ra IP |
| D1.2 | 1 | Đi lại thư mục ẩn & đường dẫn tương đối bằng CLI |
| D1.3 | 1 | Đọc mã trạng thái HTTP trong F12 Network |
| D2.1 | 2 | netstat + tasklist: truy cổng 5500 ra tiến trình |
| D2.2 | 2 | curl.exe -I: đọc header HTTP thô |
| D2.3 | 2 | Phân biệt hoa/thường tên file Windows vs Linux |
| D3.1 | 3 | Chrome Task Manager: vòng lặp chặn Call Stack |
| D3.2 | 3 | Lỗi CORS trên trình duyệt vs curl -v |
| D3.3 | 3 | Lần theo Stack Trace của TypeError |
| D4.1 | 4 | Cổng zombie: ss/lsof + kill -9 |
| D4.2 | 4 | chmod & ls -la: lỗi EACCES |
| D4.3 | 4 | dig, nc -zv, curl -v trong WSL2 |
| D5.1 | 5 | process.pid ở Server vs Client Component |
| D5.2 | 5 | curl -i đọc HTML do Next.js render |
| D5.3 | 5 | Giả lập 3G chậm & lỗi 500 với TanStack Query |
| D6A.1 | 6 | curl preflight OPTIONS kiểm tra CORS |
| D6A.2 | 6 | grep log pino lọc level 50 |
| D6B.1 | 6 | Container thoát ngay: docker ps -a / logs / inspect |
| D6B.2 | 6 | Lỗi xác thực Postgres trong container |
| D6C.1 | 6 | Lần 1 request qua 3 tiến trình |
| D6C.2 | 6 | Cạn pool kết nối khi quên client.release() |
| D6D.1 | 6 | Vòng lặp curl gây HTTP 429 |
| D6D.2 | 6 | Kiểm tra cookie, OAuth redirect & SoD bằng curl |
| D7.1 | 7 | 502/504 khi Render cold start |
| D7.2 | 7 | Đầy ổ đĩa ENOSPC: df -h + lsof |
| D7.3 | 7 | OOM-Killer Exit Code 137 |

**8 flashcard mẫu (`SAMPLE_CARDS`)** — tất cả `box: 1`, `dueDate` = ngày tạo, `lessonId` như bảng:

| front | back | tag | lessonId |
| :--- | :--- | :--- | :--- |
| Box Model | Mỗi phần tử là 1 hộp gồm content → padding → border → margin | css | 2.3 |
| Flexbox `flex: 1` | Phần tử con giãn ra chiếm hết khoảng trống còn lại theo trục chính | css | 2.4 |
| BEM | Quy ước tên lớp Block__Element--Modifier | css | 2.5 |
| Closure | Hàm "nhớ" biến của phạm vi bên ngoài nơi nó được tạo | js | 3.1 |
| `??` (Nullish Coalescing) | Chỉ lấy giá trị mặc định khi vế trái là null hoặc undefined; 0 và "" được giữ nguyên | js | 3.1 |
| localStorage | Kho khóa–giá trị dạng chuỗi trong trình duyệt, giữ lại sau khi đóng tab | js | 3.3 |
| EADDRINUSE | Lỗi cổng đã có tiến trình khác đang lắng nghe (Tầng 2 – Port) | system | 2.5 |
| `git commit --amend` | Sửa commit gần nhất (nội dung hoặc thông điệp) thay vì tạo commit mới | git | 1.2 |

Mỗi card mẫu có `etymology: ""`, `example: ""`, `lastReviewedAt: null`.

**Câu hỏi**: seed tạo `questions: []` (mảng rỗng).

## 6. Quy tắc nghiệp vụ (bắt buộc đúng từng chữ)

### R1 — Ngày tháng
- R1.1 Mọi ngày "lịch" lưu dạng `"YYYY-MM-DD"` theo **giờ máy địa phương**.
- R1.2 Hàm `toLocalDateString(date)` trong `dates.js` phải ghép `getFullYear()`, `getMonth()+1`, `getDate()` có đệm số 0. **Cấm** dùng `date.toISOString().slice(0,10)` vì ở múi giờ UTC+7, trước 07:00 sáng nó trả về ngày hôm trước.
- R1.3 Tuần bắt đầu **Thứ Hai 00:00** và kết thúc **Chủ Nhật 23:59** theo giờ địa phương.
- R1.4 `addDays("YYYY-MM-DD", n)` trả về chuỗi `"YYYY-MM-DD"`; phải đúng khi qua tháng và qua năm (ví dụ `addDays("2026-12-31", 1) === "2027-01-01"`).

### R2 — Trạng thái bài học
- R2.1 Chuyển sang `in_progress`: nếu `startedAt === null` thì gán `startedAt = hôm nay`; `completedAt = null`.
- R2.2 Chuyển sang `done`: gán `completedAt = hôm nay`; nếu `startedAt === null` thì gán `startedAt = hôm nay`.
- R2.3 Chuyển sang `not_started`: gán `startedAt = null`, `completedAt = null`.
- R2.4 Khi thêm 1 Session cho bài đang `not_started`: tự chuyển bài đó sang `in_progress` theo R2.1. Bài đang `done` thì giữ nguyên `done`.

### R3 — Tính toán tiến độ (`progress.js`, hàm thuần)
- R3.1 `percentDone = Math.floor(doneCount / totalLessons * 100)`; nếu `totalLessons === 0` trả về `0`.
- R3.2 `lessonMinutes(sessions, lessonId)` = tổng `minutes` của các session có `lessonId` đó. Giờ hiển thị = phút / 60, `toFixed(1)`.
- R3.3 `weekMinutes(sessions, today)` = tổng `minutes` của session có `startOfWeek(today) <= date <= today`. Giờ hiển thị = phút / 60, `toFixed(1)`.
- R3.4 `streak`: tập các ngày có ≥ 1 session. Nếu hôm nay có trong tập thì đếm lùi từ hôm nay; nếu không mà hôm qua có thì đếm lùi từ hôm qua; nếu cả hai không có thì `streak = 0`. Đếm lùi dừng ở ngày đầu tiên không có session.
- R3.5 `currentLesson`: bài đầu tiên theo `order` có `status === "in_progress"`; nếu không có, bài đầu tiên có `status === "not_started"`; nếu tất cả `done` trả về `null` và giao diện hiện "Bạn đã hoàn thành toàn bộ lộ trình".
- R3.6 Huy hiệu "Vượt sàn": hiện khi `lessonMinutes > baselineHours * 60`. Nội dung cố định: "Vượt sàn 3h — bình thường với bài nặng". Màu trung tính (xám/xanh dương), **không** dùng màu đỏ.
- R3.7 Không hàm nào được làm thay đổi mảng/đối tượng đầu vào; khi sắp xếp dùng `[...arr].sort(...)`.

### R4 — Flashcard Leitner (`leitner.js`)
- R4.1 Khoảng cách theo hộp: `INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 }` (đơn vị: ngày).
- R4.2 Bấm "Nhớ": `box = Math.min(box + 1, 5)`. Bấm "Chưa nhớ": `box = 1`.
- R4.3 Sau khi chấm: `dueDate = addDays(hôm nay, INTERVALS[box mới])`, `lastReviewedAt = hôm nay`.
- R4.4 Thẻ mới tạo: `box = 1`, `dueDate = hôm nay`.
- R4.5 Hàng đợi ôn hôm nay: thẻ có `dueDate <= hôm nay` (so sánh chuỗi `"YYYY-MM-DD"` là hợp lệ), sắp xếp `dueDate` tăng dần rồi `createdAt` tăng dần, lấy tối đa **20** thẻ.

### R5 — Kiểm tra dữ liệu nhập (`validate.js`)
- R5.1 Mỗi hàm `validateX(input)` trả về đúng 1 trong 2 dạng: `{ ok: true, value }` hoặc `{ ok: false, errors: { tenTruong: "thông báo tiếng Việt" } }`. Không bao giờ ném lỗi (throw) cho dữ liệu người dùng.
- R5.2 Mọi chuỗi được `trim()` trước khi kiểm tra độ dài.
- R5.3 `minutes` phải qua `Number.isInteger(Number(x))` và nằm trong 1..600. Chuỗi rỗng, `"abc"`, `"1.5"`, `0`, `601` đều sai.
- R5.4 Ngày lớn hơn hôm nay bị từ chối với thông báo "Ngày không được ở tương lai".
- R5.6 Khóa trong `errors` trùng đúng tên trường của thực thể ở mục 5.3 (ví dụ `minutes`, `date`, `lessonId`, `front`, `text`, `layer`, `weeklyGoalHours`). Câu thông báo dùng đúng bảng sau:

| Trường hợp | Câu thông báo |
| :--- | :--- |
| Trường bắt buộc rỗng sau `trim()` | Không được để trống |
| Chuỗi dài quá giới hạn N | Tối đa N ký tự (thay N bằng số) |
| `minutes` sai | Số phút phải là số nguyên từ 1 đến 600 |
| `date` không đúng dạng YYYY-MM-DD | Ngày không hợp lệ |
| `date` lớn hơn hôm nay | Ngày không được ở tương lai |
| `lessonId` không có trong 30 bài | Bài học không hợp lệ |
| `layer` không phải 1..6 hoặc null | Tầng phải từ 1 đến 6 hoặc Chưa xác định |
| `tag` không thuộc 7 giá trị | Nhãn không hợp lệ |
| `weeklyGoalHours` sai | Mục tiêu phải là số nguyên từ 1 đến 60 |

- R5.5 Khi form không hợp lệ: hiện thông báo lỗi ngay dưới từng ô sai, không lưu, giữ nguyên dữ liệu đã nhập.

### R6 — Lưu trữ (`storage.js`)
- R6.1 `loadState()`: nếu khóa `studyhub:v1` không tồn tại → tạo state từ seed, lưu, trả về.
- R6.2 Nếu `JSON.parse` lỗi hoặc dữ liệu không qua `isValidState()` → sao chuỗi gốc sang `studyhub:corrupt:<Date.now()>`, tạo state mới từ seed, và trả kèm cờ `recovered: true` để giao diện hiện banner "Dữ liệu cũ bị lỗi đã được sao lưu riêng; ứng dụng đã khởi tạo lại."
- R6.3 `saveState(state)`: cập nhật `updatedAt`, gọi `localStorage.setItem` trong `try...catch`. Nếu lỗi (ví dụ `QuotaExceededError` hoặc trình duyệt chặn storage) → trả `{ ok: false }` và giao diện hiện banner "Không lưu được dữ liệu. Hãy xuất bản sao lưu ngay."
- R6.4 Mọi thao tác thêm/sửa/xóa: tạo state mới bằng spread (`{ ...state, sessions: [...state.sessions, newSession] }`), gọi `saveState`, rồi render lại màn hình hiện tại.
- R6.5 `isValidState(obj)` trả `true` chỉ khi: `obj.schemaVersion === 1`; `lessons`, `checkpoints`, `sessions`, `cards`, `bugs`, `drills`, `questions` đều là mảng; `lessons.length === 30`; `checkpoints.length === 4`; `drills.length === 26`; `settings.weeklyGoalHours` là số nguyên 1..60; mỗi phần tử trong `lessons` có thể thiếu `checkedItems` (tương thích dữ liệu cũ), nhưng nếu có mặt (`!== undefined`) thì phải là mảng mà mọi phần tử đều là `string`.

### R7 — Sao lưu & khôi phục (F7)
- R7.1 Xuất: tải về file `studyhub-backup-YYYY-MM-DD.json` chứa `JSON.stringify(state, null, 2)` (dùng `Blob` + `URL.createObjectURL` + thẻ `<a download>`, sau đó `URL.revokeObjectURL`), giữ nguyên toàn bộ `lessons[i].checkedItems`.
- R7.2 Nhập: chọn file `.json` → đọc bằng `file.text()` → `JSON.parse` → `isValidState`. Nếu sai: hiện "File sao lưu không hợp lệ", không đổi gì. Nếu đúng: hiện hộp xác nhận ghi rõ số lượng (session, thẻ, lỗi, câu hỏi) sẽ **thay thế toàn bộ** dữ liệu hiện tại (giữ nguyên `lessons[i].checkedItems` trong bản sao lưu); chỉ ghi đè khi người dùng bấm "Thay thế".
- R7.3 Xóa toàn bộ: người dùng phải gõ đúng chữ `XOA` vào ô xác nhận thì nút "Xóa toàn bộ dữ liệu" mới bật; sau đó khởi tạo lại từ seed.
- R7.4 Hộp xác nhận dùng phần tử `<dialog>` của HTML, **không** dùng `alert()`/`confirm()`/`prompt()`.
- R7.5 Tóm tắt tiến độ: nút "Sao chép tóm tắt" ghi vào clipboard (`navigator.clipboard.writeText`) văn bản đúng mẫu dưới; nếu clipboard bị chặn thì hiện văn bản trong `<textarea readonly>` để người dùng tự chép.

```text
=== TÓM TẮT TIẾN ĐỘ (StudyHub) — 2026-12-06 ===
Hoàn thành: 8/30 bài (26%)
Bài hiện tại: 2.5 — BEM, căn thẻ, Git Branch/PR & GitHub Pages
Giờ học tuần này: 6.5h / mục tiêu 10h
Tổng giờ: 31.0h
Chuỗi ngày học: 4 ngày
Checkpoint GĐ6: 6A: Chưa | 6B: Chưa | 6C: Chưa | 6D: Chưa
Drill đã làm: 7/26
Lỗi đang mở: 2
Thẻ cần ôn hôm nay: 5
Câu hỏi chưa giải đáp: 2
- [3.1] Closure khác gì biến toàn cục?
- [chung] Khi nào dùng let thay vì const?
```

(Số liệu trong mẫu chỉ minh họa; `passed` hiển thị "Đạt", `pending` hiển thị "Chưa". Khi `currentLesson` là `null`, dòng thứ ba là `Bài hiện tại: Đã hoàn thành lộ trình`. Các dòng `- [...]` liệt kê tối đa 5 câu hỏi `open`, sắp `date` tăng dần; trong ngoặc là `lessonId`, hoặc chữ `chung` khi `lessonId` là `null`; không có câu hỏi `open` thì bỏ hẳn các dòng `- [...]`.)

### R8 — Hợp đồng hàm (tên, tham số, giá trị trả về — agent phải dùng đúng tên này)

| File | Hàm | Tham số | Trả về |
| :--- | :--- | :--- | :--- |
| dates.js | `toLocalDateString` | `date: Date` | `"YYYY-MM-DD"` |
| dates.js | `getToday` | không | `toLocalDateString(new Date())` (đặt tên `getToday` để không trùng tên tham số `today` ở các hàm khác) |
| dates.js | `addDays` | `ymd: string, n: number` | `"YYYY-MM-DD"` |
| dates.js | `startOfWeek` | `ymd: string` | `"YYYY-MM-DD"` của Thứ Hai cùng tuần |
| dates.js | `formatDateTimeVN` | `iso: string` | `"dd/mm/yyyy HH:mm"` giờ địa phương |
| seed.js | `createSeedState` | `nowIso: string, todayYmd: string` | `AppState` mới |
| validate.js | `validateSession` | `input, { lessonIds: string[], today: string }` | `{ ok, value }` \| `{ ok:false, errors }` |
| validate.js | `validateCard` | `input, { lessonIds }` | như trên |
| validate.js | `validateBug` | `input, { lessonIds, today }` | như trên |
| validate.js | `validateWeeklyGoal` | `input` | như trên |
| validate.js | `validateQuestion` | `input, { lessonIds, today }` | như trên |
| storage.js | `loadState` | không | `{ state, recovered: boolean }` |
| storage.js | `saveState` | `state` | `{ ok: boolean }` |
| storage.js | `isValidState` | `obj` | `boolean` |
| progress.js | `applyLessonStatus` | `lesson, newStatus, today` | Lesson mới (R2.1–R2.3) |
| progress.js | `percentDone` | `lessons` | số nguyên 0..100 |
| progress.js | `lessonMinutes` | `sessions, lessonId` | số nguyên phút |
| progress.js | `weekMinutes` | `sessions, today` | số nguyên phút |
| progress.js | `streak` | `sessions, today` | số nguyên ≥ 0 |
| progress.js | `currentLesson` | `lessons` | Lesson \| `null` |
| progress.js | `countByLayer` | `bugs` | `{ 1, 2, 3, 4, 5, 6, unknown }` — mỗi khóa là số lỗi, đủ 7 khóa kể cả khi bằng 0 |
| leitner.js | `reviewCard` | `card, rating: "remember" \| "forget", today` | Card mới |
| leitner.js | `dueQueue` | `cards, today, limit = 20` | Card[] mới |
| summary.js | `buildSummary` | `state, today` | chuỗi đúng mẫu R7.5 |
| route.js | `parseLessonHash` | `hash: string` | `string \| null` (trích mã sau `#/lesson/`, rỗng hoặc sai tiền tố trả `null`) |
| route.js | `lessonDocPath` | `lessonId: string` | `"./docs/lessons/<id>.md" \| null` (chỉ nhận ký tự `[0-9A-D.]` và thuộc 30 bài trong `LESSONS`) |
| markdown.js | `parseInline` | `text: string` | `InlineToken[]` (phân tích inline, lọc `javascript:` và `.md` lạ, đổi `./<id>.md` hoặc `<id>.md` thuộc 30 bài thành `#/lesson/<id>`, tách `#...` thành nút cuộn nội bộ) |
| markdown.js | `parseMarkdown` | `mdText: string` | `{ blocks: Block[], toc: { id: string, text: string }[] }` (phân tích khối Markdown và trích mục lục tự động từ tiêu đề `## ` ngoài khối code) |
| ui/dom.js | `el` | `tag: string, props = {}, children = []` | phần tử DOM; `props.class` → `className`, `props.text` → `textContent`, khóa khác → `setAttribute`; phần tử con kiểu chuỗi được thêm bằng `document.createTextNode` |
| ui/dom.js | `clear` | `node` | không trả về; xóa mọi con của `node` |
| ui/toast.js | `showToast` | `message: string` | không trả về; hiện 3000 ms trong `#toast-region` |
| ui/toast.js | `showBanner` | `message: string` | không trả về; hiện banner cố định trong `#banner-region` có nút "Đóng" |
| ui/markdown-dom.js | `renderInlineNodes` | `tokens, options` | `Array<Node \| string>` (dựng nút DOM inline bằng `el()`, dùng `<button type="button">` cho `#...`) |
| ui/markdown-dom.js | `renderToc` | `toc, onSelect` | `HTMLElement \| null` (dựng mục lục bằng `<button type="button">` gọi `scrollIntoView({ behavior: 'smooth' })`) |
| ui/markdown-dom.js | `renderMarkdownBlocks` | `blocks, options` | `HTMLElement` (dựng cây DOM bài học và các ô checklist có `<label for>`) |
| views/roadmap-card.js | `buildLessonCard` | `lesson, sessions` | `HTMLElement` (thẻ bài học trên Lộ trình kèm nút "Đọc bài" dẫn tới `#/lesson/<id>`) |
| views/roadmap-card.js | `buildCheckpointBox` | `checkpoints` | `HTMLElement` (hộp 4 Checkpoint Giai đoạn 6) |
| views/lesson.js | `render` | `container, ctx` | không trả về; hiển thị màn hình đọc bài học `#/lesson/<id>` theo F9 |
| views/log.js | `handleSessionSubmit` | `event, ctx` | không trả về; xử lý gửi form Nhật ký theo F3 (hàm nội bộ của log.js, không export) |

Giờ hiển thị = phút / 60, `toFixed(1)`. Đổi phút sang giờ chỉ ở tầng view.

### R9 — Hành vi giao diện chung
- R9.1 Mọi nút Xóa (session, thẻ, lỗi, câu hỏi) mở `<dialog>` xác nhận có 2 nút "Hủy" và "Xóa".
- R9.2 Sửa thẻ hoặc lỗi giữ nguyên `id`; sửa thẻ giữ nguyên `createdAt`, `box`, `dueDate`, `lastReviewedAt`.
- R9.3 Sau mỗi lần lưu thành công: hiện toast "Đã lưu" trong 3000 ms ở vùng `aria-live="polite"`.
- R9.4 Danh sách trống hiện câu cố định: Nhật ký "Chưa có buổi học nào."; Thẻ "Chưa có thẻ nào."; Sổ lỗi "Chưa ghi lỗi nào — tốt!"; Câu hỏi "Chưa có câu hỏi nào."
- R9.5 Nhãn trạng thái bài học: `not_started` = "Chưa học", `in_progress` = "Đang học", `done` = "Xong".
- R9.6 Nếu `currentLesson` là `null`, ô Bài học trong form F3 mặc định chọn bài `7.3`.

## 7. Đặc tả từng màn hình

### F1 — Bảng điều khiển `#/dashboard` (màn hình mặc định)
Hiển thị đúng 6 thẻ số liệu theo thứ tự: (1) Tiến độ `x/30 bài (y%)` kèm thanh tiến độ `<progress>`; (2) Bài hiện tại (R3.5) kèm nút "Mở lộ trình"; (3) Giờ tuần này `a/b h` (b = `weeklyGoalHours`); (4) Chuỗi ngày học (R3.4); (5) Thẻ cần ôn hôm nay kèm nút "Ôn ngay" nếu > 0; (6) Lỗi đang mở. Bên dưới: danh sách 5 session gần nhất (sắp `date` giảm dần), mỗi dòng: ngày · mã bài · số phút · ghi chú.

### F2 — Lộ trình `#/roadmap`
- Bộ lọc: Giai đoạn (Tất cả, 1..7) và Trạng thái (Tất cả, Chưa học, Đang học, Xong). Hai bộ lọc kết hợp với nhau (AND).
- Nhóm bài theo giai đoạn, tiêu đề nhóm: "Giai đoạn N — Tên" + "k/m bài xong".
- Mỗi bài là 1 thẻ: mã bài, tiêu đề, `<select>` trạng thái (áp dụng R2), giờ thực tế / 3h sàn, huy hiệu R3.6, nút "Đọc bài" mở `#/lesson/<id>`, nút "Ghi chú" mở `<dialog>` sửa `note`.
- Trong nhóm Giai đoạn 6: thêm 4 dòng Checkpoint (6A–6D), mỗi dòng 1 checkbox "Đạt"; tích → `passed` + `passedAt = hôm nay`; bỏ tích → `pending` + `passedAt = null`.

### F3 — Nhật ký `#/log`
- Form: Ngày (`<input type="date">`, mặc định hôm nay, `max` = hôm nay), Bài học (`<select>` 30 bài, mặc định `currentLesson`), Số phút (`<input type="number" min="1" max="600" step="1">`), Ghi chú (`<textarea maxlength="500">`). Nút "Lưu buổi học".
- Bảng session: cột Ngày, Bài, Phút, Ghi chú, Xóa. Sắp `date` giảm dần. Lọc theo bài.
- Xóa 1 session cần xác nhận bằng `<dialog>`.
- Dòng tổng dưới bảng: "Tổng: X phút (Y giờ)" cho tập đang lọc.

### F4 — Flashcard `#/cards`
- 2 tab: "Ôn hôm nay" và "Quản lý thẻ".
- Ôn hôm nay: hiện số thẻ trong hàng đợi (R4.5). Hiện mặt trước; nút "Lật thẻ" hiện mặt sau + từ nguyên + ví dụ; sau khi lật mới hiện 2 nút "Nhớ" và "Chưa nhớ" (R4.2–R4.3). Hết hàng đợi: "Hôm nay bạn đã ôn xong." Phím tắt: `Space` = lật, `1` = Chưa nhớ, `2` = Nhớ; phím tắt chỉ hoạt động khi đang ở tab "Ôn hôm nay" và con trỏ không nằm trong ô nhập; `1` và `2` chỉ hoạt động sau khi đã lật thẻ.
- Quản lý thẻ: form thêm/sửa (front, back, etymology, example, tag, lessonId). Nhãn hiển thị của `tag`: html = HTML, css = CSS, js = JavaScript, git = Git, cli = Dòng lệnh, system = Hệ thống, other = Khác. Thẻ mới mặc định `tag = "other"`, `lessonId = null` (hiển thị "Chung"); bảng thẻ có cột Mặt trước, Tag, Hộp, Ngày ôn kế tiếp, Sửa, Xóa; ô tìm kiếm lọc theo `front` hoặc `back`, không phân biệt hoa thường.

### F5 — Sổ lỗi `#/bugs`
- Form: Ngày, Tiêu đề, Thông báo lỗi (textarea, font monospace), Tầng (`<select>`: Chưa xác định, 1 Network … 6 Resource), Bài học (tùy chọn), Nguyên nhân, Cách sửa, Trạng thái. Mặc định: Ngày = hôm nay, Tầng = Chưa xác định (`null`), Bài học = "Chung" (`null`), Trạng thái = `open`. Nhãn trạng thái: `open` = "Đang mở", `resolved` = "Đã xử lý".
- Danh sách: sắp `date` giảm dần; lọc theo Tầng và Trạng thái; mỗi lỗi là 1 thẻ thu gọn (`<details>`/`<summary>` hiện ngày · tiêu đề · huy hiệu tầng · trạng thái); mở ra để xem đầy đủ, nút Sửa, Xóa.
- Thống kê trên cùng: số lỗi theo từng tầng (7 ô: 1..6 + Chưa xác định).

### F6 — Drill `#/drills`
- Nhóm theo giai đoạn. Mỗi drill: checkbox "Đã làm" (tích → `doneAt = hôm nay`, bỏ → `null`), tiêu đề, ô ghi chú ngắn (lưu khi rời ô — sự kiện `change`).
- Đầu trang: "Đã làm k/26 drill".

### F7 — Cài đặt `#/settings`
- Mục tiêu giờ/tuần (`<input type="number" min="1" max="60">`, lưu khi bấm "Lưu").
- Nút "Xuất sao lưu (.json)", ô chọn file "Nhập sao lưu", nút "Sao chép tóm tắt", vùng "Xóa toàn bộ dữ liệu" (R7.1–R7.5).
- Dòng thông tin: "Lưu lần cuối: <updatedAt định dạng dd/mm/yyyy HH:mm>".

### F8 — Sổ câu hỏi `#/questions`
- Form thêm nhanh: Câu hỏi (`<textarea maxlength="500">`, bắt buộc), Bài học (`<select>`: "Chung" + 30 bài, mặc định `currentLesson`; nếu `currentLesson` là `null` thì mặc định "Chung"), Ngày (mặc định hôm nay, `max` = hôm nay). Nút "Lưu câu hỏi". Kiểm tra bằng `validateQuestion`.
- Bộ lọc trạng thái: Tất cả, Chưa giải đáp, Đã có câu trả lời. Mặc định "Chưa giải đáp". Danh sách sắp `date` giảm dần.
- Mỗi câu hỏi là 1 thẻ: ngày · mã bài (hoặc "Chung") · nội dung · trạng thái. Nút "Ghi câu trả lời" mở `<dialog>` có `<textarea maxlength="2000">`; bấm "Lưu" → nếu nội dung sau `trim()` rỗng thì hiện "Không được để trống" dưới ô và không lưu; ngược lại `answer` = nội dung đã `trim()`, `status = "answered"`, `answeredAt = hôm nay`. Nút "Mở lại" (khi đã trả lời) → `status = "open"`, `answeredAt = null`, giữ nguyên `answer`. Nút Xóa (R9.1).
- Đầu trang: "Chưa giải đáp: k câu".

### F9 — Đọc bài học trực tiếp `#/lesson/<id>`
- File bài học lấy theo quy ước cố định `./docs/lessons/<id>.md` qua `lessonDocPath(id)`. Không lưu bảng ánh xạ tên file trong `seed.js`.
- Chống Path Traversal: chỉ gọi `fetch` khi `id` chỉ chứa `[0-9A-D.]` và nằm trong 30 bài của `LESSONS`; nếu mã sai, rỗng hoặc chứa ký tự lạ (ví dụ `../../index`) thì hiện "Không tìm thấy bài" và không phát sinh request mạng nào. Nếu bài hợp lệ nhưng chưa có file `.md` (HTTP 404) thì hiện thông báo bài học chưa được soạn nội dung kèm nút quay về Lộ trình.
- Mục lục tự động trích từ các tiêu đề cấp 2 (`## `) thực tế ngoài khối code trong file Markdown. Mục lục và mọi liên kết nội bộ `#...` bắt buộc dùng `<button type="button">` gọi `element.scrollIntoView({ behavior: 'smooth' })`, giữ nguyên địa chỉ `#/lesson/<id>`.
- Liên kết tương đối `./<mã-bài>.md` hoặc `<mã-bài>.md` trong bài được tự động đổi thành `#/lesson/<mã-bài>` nếu hợp lệ trong 30 bài; liên kết `.md` khác và `javascript:` chỉ hiển thị chữ thuần không gắn link.
- Trạng thái tick ô checklist (Bảng Tự Nghiệm Thu) lưu theo chuỗi nội dung đã `trim()` của ô trong `lessons[i].checkedItems`. Nội dung `.md` đã tải được lưu vào `Map` theo mã bài; khi vẽ lại do `setState`, dựng đồng bộ từ `Map` (không `fetch` lại), khôi phục đúng `window.scrollY` trước đó và đặt lại focus vào đúng checkbox vừa tick với `{ preventScroll: true }`.
- Sau mỗi `await fetch` và `await res.text()`, kiểm tra `parseLessonHash(window.location.hash) === lessonId` để chống race condition vẽ đè khi người dùng chuyển bài nhanh.

## 8. Giao diện & trải nghiệm

### 8.1 Token thiết kế (`css/tokens.css`) — dùng đúng các giá trị này

| Biến | Giá trị | Dùng cho |
| :--- | :--- | :--- |
| `--color-bg` | `#F8FAFC` | Nền trang (60%) |
| `--color-surface` | `#FFFFFF` | Nền thẻ, form |
| `--color-text` | `#0F172A` | Chữ chính |
| `--color-text-muted` | `#475569` | Chữ phụ |
| `--color-border` | `#E2E8F0` | Viền |
| `--color-primary` | `#1D4ED8` | Nút chính, link, header (30%) |
| `--color-primary-soft` | `#EFF6FF` | Nền huy hiệu, ô nhấn |
| `--color-accent` | `#F59E0B` | Điểm nhấn (10%): CHỈ dùng làm viền trái 4px của thẻ "Chuỗi ngày học" và "Thẻ cần ôn" (không dùng làm nền vì chữ trên nền này không đạt AA); CẤM dùng làm màu chữ (tương phản 2.15:1, không đạt AA) |
| `--color-success` | `#15803D` | Trạng thái Xong / Đạt |
| `--color-danger` | `#B91C1C` | Lỗi form, nút Xóa |
| `--font-sans` | `system-ui, "Segoe UI", Roboto, sans-serif` | Toàn bộ chữ |
| `--font-mono` | `ui-monospace, Consolas, monospace` | Mã lỗi, mã bài |
| `--space-1` … `--space-6` | `4px, 8px, 12px, 16px, 24px, 32px` | Khoảng cách |
| `--radius` | `8px` | Bo góc |

### 8.2 Bố cục
- Header cố định trên cùng (`position: sticky; top: 0`): tên "StudyHub" bên trái, thanh điều hướng 8 mục bên phải.
- Điểm ngắt duy nhất: `768px`. Dưới 768px (mobile-first): nav cuộn ngang (`overflow-x: auto`), thẻ số liệu xếp 1 cột. Từ 768px: thẻ số liệu dùng CSS Grid 3 cột.
- Nội dung chính rộng tối đa `1100px`, căn giữa.
- Mục nav đang mở có `aria-current="page"` và gạch chân màu `--color-primary`.

### 8.3 Khả năng tiếp cận (a11y)
- Mọi ô nhập có `<label for>` khớp `id`.
- Mọi nút là `<button type="button">` hoặc `type="submit"` trong form.
- Có kiểu `:focus-visible` rõ ràng (viền 2px `--color-primary`).
- Thông báo (toast, lỗi form) đặt trong vùng `aria-live="polite"`.
- Độ tương phản chữ/nền đạt WCAG AA (≥ 4.5:1). Màu được phép làm màu chữ: `--color-text` (17.85:1), `--color-text-muted` (7.58:1), `--color-primary` (6.7:1), `--color-success` (5.02:1), `--color-danger` (6.47:1), chữ trắng trên nền `--color-primary` (6.7:1). `--color-accent` không bao giờ là màu chữ.

## 9. Bảo mật & chất lượng code

- S1 Dữ liệu người dùng nhập chỉ được đưa vào trang bằng `textContent` hoặc `value`. **Cấm** `innerHTML`, `outerHTML`, `insertAdjacentHTML` với bất kỳ chuỗi nào chứa dữ liệu người dùng (chống XSS). `innerHTML = ""` để xóa nội dung được phép.
- S2 Không dùng `eval`, `new Function`, `setTimeout` với chuỗi.
- Q1 Mỗi hàm ≤ 40 dòng. Mỗi file ≤ 300 dòng.
- Q2 Dùng `const`; chỉ dùng `let` khi phải gán lại; cấm `var`.
- Q3 Dùng `?.` và `??` thay vì `||` khi giá trị `0` hoặc `""` là hợp lệ.
- Q4 Thụt lề 2 dấu cách, có dấu chấm phẩy, nháy đơn cho chuỗi JS.
- Q5 Mỗi hàm export có chú thích JSDoc tiếng Việt: mô tả, `@param`, `@returns`.
- Q6 Không để lại `console.log` trong code ứng dụng (được phép trong `tests/`).
- Q7 Không lỗi nào xuất hiện trong F12 Console khi dùng mọi màn hình.

## 10. Kiểm thử

- `tests/harness.js` cung cấp `test(name, fn)` và `assertEqual(actual, expected)` (so sánh bằng `JSON.stringify`); `test` bọc `fn` trong `try...catch`, lỗi ném ra được tính là FAIL kèm `error.message`; in kết quả ra trang và Console dạng `✅ PASS tên` / `❌ FAIL tên — expected X, got Y`, cuối cùng in "Tổng: P pass / F fail".
- Mở `http://127.0.0.1:5500/tests/index.html` để chạy.
- Bắt buộc có test tối thiểu cho các trường hợp:

| Mã test | Hàm | Trường hợp |
| :--- | :--- | :--- |
| T1 | `toLocalDateString` | `new Date(2026, 11, 6, 6, 30)` → `"2026-12-06"` (không lùi ngày) |
| T2 | `addDays` | `"2026-12-31"`, 1 → `"2027-01-01"`; `"2028-02-28"`, 1 → `"2028-02-29"` |
| T3 | `startOfWeek` | `"2026-12-06"` (Chủ Nhật) → `"2026-11-30"` (Thứ Hai) |
| T4 | `percentDone` | 0 bài → 0; 8/30 → 26; 30/30 → 100 |
| T5 | `streak` | có hôm nay + hôm qua → 2; chỉ hôm qua → 1; chỉ hôm kia → 0; không session → 0 |
| T6 | `currentLesson` | có bài in_progress → bài đó; tất cả done → null |
| T7 | `reviewCard` | box 5 + "Nhớ" → vẫn 5, due +16 ngày; box 3 + "Chưa nhớ" → 1, due +1 ngày |
| T8 | `dueQueue` | 25 thẻ đến hạn → trả 20, đúng thứ tự; thẻ due ngày mai không có mặt |
| T9 | `validateSession` | minutes `""`, `"abc"`, `"1.5"`, `0`, `601` → lỗi; `45` → ok |
| T10 | `validateCard` | front `"   "` → lỗi; front 201 ký tự → lỗi |
| T11 | `isValidState` | state seed → true; thiếu `drills` → false; `schemaVersion: 2` → false |
| T12 | Bất biến | gọi `percentDone`, `dueQueue` xong, mảng đầu vào không đổi (so `JSON.stringify` trước/sau) |
| T13 | `applyLessonStatus` | not_started → done: `startedAt` và `completedAt` = hôm nay; done → not_started: cả hai = null |
| T14 | `lessonMinutes` | 2 session 45 + 30 phút cùng bài → 75; bài không có session → 0 |
| T15 | `weekMinutes` | today `"2026-12-06"`: session ngày `"2026-11-30"` được tính, `"2026-11-29"` không được tính |
| T16 | `validateBug` | `layer: 7` → lỗi; `layer: null` → ok; ngày mai → lỗi "Ngày không được ở tương lai" |
| T17 | `buildSummary` | today `"2026-12-06"`, fixture dựng sao cho ra đúng các số trong mẫu R7.5 (bài 1.1–2.4 done, 2.5 in_progress, tổng 1860 phút, 390 phút trong tuần, session 4 ngày liền 03–06/12, 7 drill done, 2 lỗi open, 5 thẻ đến hạn, 2 câu hỏi open đúng nội dung mẫu: câu bài 3.1 ngày 04/12 và câu chung ngày 05/12) → chuỗi trùng khớp từng dòng với mẫu |
| T18 | `countByLayer` | layer `[2, 2, null, 5]` → `{1:0, 2:2, 3:0, 4:0, 5:1, 6:0, unknown:1}`; mảng rỗng → đủ 7 khóa đều 0 |
| T19 | `validateQuestion` | text `"   "` → lỗi; text 501 ký tự → lỗi; ngày mai → lỗi; text hợp lệ + `lessonId: null` → ok |
| T20 | `lessonDocPath` | `"1.1"` → `"./docs/lessons/1.1.md"`; `"9.9"`, `""`, `"../x"` → `null` |
| T21 | `parseLessonHash` | `"#/lesson/2.5"` → `"2.5"`; `"#/lesson/"` và `"#/lessonx"` → `null` |
| T22 | `parseMarkdown` | khối code rào 4 dấu huyền chứa rào 3 dấu huyền bên trong vẫn là 1 khối duy nhất |
| T23 | `parseMarkdown` | bảng có ô chứa `\|` hiển thị thành `|`, số cột mọi dòng bằng nhau |
| T24 | `parseInline` | link `javascript:alert(1)` bỏ liên kết chỉ giữ chữ; link `https://` và `./` hợp lệ giữ nguyên; link bài học `./1.2.md` hoặc `1.2.md` đổi thành `#/lesson/1.2`, link `.md` khác chỉ giữ chữ |
| T25 | `parseMarkdown` | checklist `"- [ ] A"` và `"- [x] B"` ra 2 mục với trạng thái `checked` đúng |

Hàm nào phụ thuộc "hôm nay" phải nhận tham số `today` (chuỗi `"YYYY-MM-DD"`) để test được; giá trị mặc định là `getToday()`.

## 11. Tiêu chí nghiệm thu toàn sản phẩm (Definition of Done)

- [ ] AC1 Mở `http://127.0.0.1:5500/` lần đầu: thấy Dashboard, 0/30 bài (0%), F12 Console không có lỗi đỏ.
- [ ] AC2 Đổi bài 2.5 sang "Xong" → Dashboard hiện 1/30 (3%); tải lại trang (F5) vẫn giữ.
- [ ] AC3 Thêm session 200 phút cho bài 2.5 → Lộ trình hiện "3.3h / 3h sàn" và huy hiệu "Vượt sàn".
- [ ] AC4 Nhập minutes = 0 → hiện lỗi dưới ô, bảng session không đổi.
- [ ] AC5 Ôn 1 thẻ đang ở Hộp 1, bấm "Nhớ" → thẻ biến khỏi hàng đợi; tab Quản lý thẻ hiện Hộp 2, ngày ôn kế tiếp = hôm nay + 2 ngày.
- [ ] AC6 Thêm 1 lỗi tiêu đề `<img src=x onerror=alert(1)>` → hiển thị đúng nguyên văn chữ đó, không bật hộp alert.
- [ ] AC7 Xuất sao lưu → Xóa toàn bộ (gõ XOA) → Nhập lại file vừa xuất → dữ liệu trở lại như trước khi xóa.
- [ ] AC8 Trong F12 → Application → Local Storage: sửa giá trị `studyhub:v1` thành `abc` → F5 → thấy banner khôi phục, có thêm khóa `studyhub:corrupt:...`.
- [ ] AC9 F12 → Toggle device toolbar, chọn rộng 375px: không có thanh cuộn ngang ở trang (chỉ nav được cuộn ngang).
- [ ] AC10 Chỉ dùng bàn phím (Tab, Enter, Space) đi được qua toàn bộ nav và form của F3.
- [ ] AC11 `tests/index.html` chạy đủ T1–T25 và báo 0 fail.
- [ ] AC12 Bản triển khai trên GitHub Pages chạy giống bản local (kiểm tra AC1, AC2).
- [ ] AC13 Thêm 1 câu hỏi cho bài 3.1 → "Sao chép tóm tắt" có dòng `- [3.1] <nội dung>`; ghi câu trả lời → câu hỏi rời bộ lọc "Chưa giải đáp" và biến khỏi tóm tắt.
- [ ] AC14 Mở `#/lesson/1.1`, tick 2 ô, F5 → vẫn đúng bài và đúng 2 ô đã tick; xuất sao lưu rồi nhập lại → vẫn giữ 2 ô.
- [ ] AC15 Gõ `#/lesson/../../index` → hiện "Không tìm thấy bài", F12 Console không có lỗi đỏ, F12 Network không phát sinh request `fetch` nào.
- [ ] AC16 Ở `#/lesson/1.1` cuộn xuống cuối bài, tick 1 ô → trang không nhảy lên đầu, F12 Network không có request tải lại `1.1.md`; bấm 1 mục trong mục lục → cuộn mượt tới đúng mục đó, địa chỉ trên trình duyệt vẫn giữ nguyên `#/lesson/1.1`.

## 12. Chia chặng (Milestones)

Agent viết toàn bộ code. Người dùng duyệt Kế hoạch và Walkthrough của từng chặng, tự kiểm tra theo hướng dẫn, rồi gõ `DUYỆT M<số>` mới sang chặng sau. Việc học kiến thức diễn ra song song với mentor, không phải điều kiện để mở chặng.

| Chặng | Nội dung | Mã SPEC | File chính tạo/sửa | Người dùng nghiệm thu bằng |
| :--- | :--- | :--- | :--- | :--- |
| M0 | Người dùng tự chuẩn bị: thư mục, Git, SPEC, rules, skills | — | (người dùng làm) | Agent trả lời P0 đúng |
| M1 | Khung trang, token CSS, layout, router hash, 8 view rỗng | 4.1, 8 | index.html, css/*, js/app.js, js/views/* (chỉ tiêu đề), js/ui/dom.js | 8 link, 375px, Tab focus, Console sạch |
| M2 | Lớp dữ liệu: dates, seed, validate, storage, store + test harness | R1, R5, R6, R8 | js/core/dates.js, seed.js, validate.js, storage.js, js/store.js, js/ui/toast.js (showBanner), tests/* | T1, T2, T3, T9, T10, T11, T16; AC8 |
| M3 | Lộ trình + Checkpoint | F2, R2.1–R2.3, R3.1, R3.2, R3.6 | js/core/progress.js (applyLessonStatus, percentDone, lessonMinutes), js/views/roadmap.js, js/ui/toast.js (showToast) | T4, T13, T14 |
| M4 | Nhật ký buổi học | F3, R2.4, R3.3, R3.5 | js/core/progress.js (weekMinutes, currentLesson), js/views/log.js (handleSessionSubmit) | T6, T15; AC3, AC4 |
| M5 | Bảng điều khiển | F1, R3.4, R4.5 | js/core/progress.js (streak), js/core/leitner.js (dueQueue), js/views/dashboard.js | T5, T8; AC1, AC2 |
| M6 | Flashcard Leitner | F4, R4.1–R4.4 | js/core/leitner.js (INTERVALS, reviewCard), js/views/cards.js | T7; AC5 |
| M7 | Sổ lỗi + Drill + Sổ câu hỏi | F5, F6, F8 | js/core/progress.js (countByLayer), js/core/validate.js (validateQuestion), js/views/bugs.js, js/views/drills.js, js/views/questions.js | T18, T19; AC6 |
| M8 | Cài đặt, sao lưu, khôi phục, tóm tắt | F7, R7 | js/core/summary.js, js/views/settings.js | T17; AC7, AC13 |
| M9 | Rà soát a11y, responsive, AC1–AC13, README, triển khai GitHub Pages | AC12 | README.md, sửa lỗi | AC1–AC13 đều ĐẠT |
| M10 | Đọc bài học trực tiếp trên web app ở `#/lesson/<id>` | F9, 5.3, R6.5, R7, R8 | js/core/route.js, markdown.js, js/ui/markdown-dom.js, js/views/roadmap-card.js, lesson.js, css/lesson.css, tests/markdown.test.js | T20–T25; AC14–AC16 |

Mỗi chặng kết thúc khi người dùng gõ đúng câu `DUYỆT M<số>`.
