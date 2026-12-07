// Dữ liệu khởi tạo cố định theo SPEC mục 5.4

export const STAGES = [
  { id: 1, title: 'Nền tảng Web, UI/UX & Git' },
  { id: 2, title: 'Giao diện tĩnh HTML/CSS' },
  { id: 3, title: 'JavaScript tương tác' },
  { id: 4, title: 'WSL2, TypeScript & API Contract' },
  { id: 5, title: 'Front-end Next.js' },
  { id: 6, title: 'Back-end Express + PostgreSQL' },
  { id: 7, title: 'Hiệu năng, Cloud & Triển khai' },
];

export const LESSONS = [
  { order: 1, id: '1.1', stageId: 1, title: 'Capstone & Wireframing' },
  { order: 2, id: '1.2', stageId: 1, title: 'Client-Server, DNS/HTTP, Terminal & Git' },
  { order: 3, id: '1.3', stageId: 1, title: 'Phân cấp thị giác, màu 60-30-10 & Typography' },
  { order: 4, id: '2.1', stageId: 2, title: 'Semantic HTML5 & SEO' },
  { order: 5, id: '2.2', stageId: 2, title: 'HTML5 Forms & Regex Validation' },
  { order: 6, id: '2.3', stageId: 2, title: 'CSS Variables & Box Model' },
  { order: 7, id: '2.4', stageId: 2, title: 'Flexbox, Grid, Positioning & Mobile-First' },
  { order: 8, id: '2.5', stageId: 2, title: 'BEM, căn thẻ, Git Branch/PR & GitHub Pages' },
  { order: 9, id: '3.1', stageId: 3, title: 'Biến, hàm, Closure, Spread, ?. ?? & 7 Array Methods' },
  { order: 10, id: '3.2', stageId: 3, title: 'DOM & Event Delegation' },
  { order: 11, id: '3.3', stageId: 3, title: 'Xử lý Form & localStorage' },
  { order: 12, id: '3.4', stageId: 3, title: 'Event Loop, Promise, async/await & fetch' },
  { order: 13, id: '4.1', stageId: 4, title: 'Cài WSL2 Ubuntu, nvm, ESLint/Prettier' },
  { order: 14, id: '4.2', stageId: 4, title: 'TypeScript cốt lõi' },
  { order: 15, id: '4.3', stageId: 4, title: 'REST API Contract, Zod & MSW' },
  { order: 16, id: '5.1', stageId: 5, title: 'Next.js 16 App Router & TailwindCSS' },
  { order: 17, id: '5.2', stageId: 5, title: 'Routing, proxy.ts & Core Hooks' },
  { order: 18, id: '5.3', stageId: 5, title: 'Data Fetching & TanStack Query' },
  { order: 19, id: '5.4', stageId: 5, title: 'React Hook Form + Zod & Shadcn UI' },
  { order: 20, id: '6A.1', stageId: 6, title: 'Kiến trúc Express, Pino, Zod & /health' },
  { order: 21, id: '6A.2', stageId: 6, title: 'Vitest + Supertest & GitHub Actions CI' },
  { order: 22, id: '6B.1', stageId: 6, title: 'Docker, PostgreSQL & lược đồ 10 bảng' },
  { order: 23, id: '6B.2', stageId: 6, title: 'Migration, Seed CLI & pg Pool' },
  { order: 24, id: '6C.1', stageId: 6, title: 'CRUD, Soft Delete & SQL Transaction' },
  { order: 25, id: '6C.2', stageId: 6, title: 'Upload Cloudflare R2 & tích hợp thật' },
  { order: 26, id: '6D.1', stageId: 6, title: 'Session Argon2, RBAC 3 tầng & SoD' },
  { order: 27, id: '6D.2', stageId: 6, title: 'Google OAuth, Rate Limit, Helmet & CSRF' },
  { order: 28, id: '7.1', stageId: 7, title: 'Lighthouse, Docker Prod, Backup & Restore' },
  { order: 29, id: '7.2', stageId: 7, title: 'Triển khai Neon + Render + Vercel' },
  { order: 30, id: '7.3', stageId: 7, title: 'Giám sát lỗi & mô phỏng sự cố' },
];

export const CHECKPOINTS = ['6A', '6B', '6C', '6D'];

export const DRILLS = [
  { id: 'D1.1', stageId: 1, title: 'nslookup: phân giải tên miền ra IP' },
  { id: 'D1.2', stageId: 1, title: 'Đi lại thư mục ẩn & đường dẫn tương đối bằng CLI' },
  { id: 'D1.3', stageId: 1, title: 'Đọc mã trạng thái HTTP trong F12 Network' },
  { id: 'D2.1', stageId: 2, title: 'netstat + tasklist: truy cổng 5500 ra tiến trình' },
  { id: 'D2.2', stageId: 2, title: 'curl.exe -I: đọc header HTTP thô' },
  { id: 'D2.3', stageId: 2, title: 'Phân biệt hoa/thường tên file Windows vs Linux' },
  { id: 'D3.1', stageId: 3, title: 'Chrome Task Manager: vòng lặp chặn Call Stack' },
  { id: 'D3.2', stageId: 3, title: 'Lỗi CORS trên trình duyệt vs curl -v' },
  { id: 'D3.3', stageId: 3, title: 'Lần theo Stack Trace của TypeError' },
  { id: 'D4.1', stageId: 4, title: 'Cổng zombie: ss/lsof + kill -9' },
  { id: 'D4.2', stageId: 4, title: 'chmod & ls -la: lỗi EACCES' },
  { id: 'D4.3', stageId: 4, title: 'dig, nc -zv, curl -v trong WSL2' },
  { id: 'D5.1', stageId: 5, title: 'process.pid ở Server vs Client Component' },
  { id: 'D5.2', stageId: 5, title: 'curl -i đọc HTML do Next.js render' },
  { id: 'D5.3', stageId: 5, title: 'Giả lập 3G chậm & lỗi 500 với TanStack Query' },
  { id: 'D6A.1', stageId: 6, title: 'curl preflight OPTIONS kiểm tra CORS' },
  { id: 'D6A.2', stageId: 6, title: 'grep log pino lọc level 50' },
  { id: 'D6B.1', stageId: 6, title: 'Container thoát ngay: docker ps -a / logs / inspect' },
  { id: 'D6B.2', stageId: 6, title: 'Lỗi xác thực Postgres trong container' },
  { id: 'D6C.1', stageId: 6, title: 'Lần 1 request qua 3 tiến trình' },
  { id: 'D6C.2', stageId: 6, title: 'Cạn pool kết nối khi quên client.release()' },
  { id: 'D6D.1', stageId: 6, title: 'Vòng lặp curl gây HTTP 429' },
  { id: 'D6D.2', stageId: 6, title: 'Kiểm tra cookie, OAuth redirect & SoD bằng curl' },
  { id: 'D7.1', stageId: 7, title: '502/504 khi Render cold start' },
  { id: 'D7.2', stageId: 7, title: 'Đầy ổ đĩa ENOSPC: df -h + lsof' },
  { id: 'D7.3', stageId: 7, title: 'OOM-Killer Exit Code 137' },
];

export const SAMPLE_CARDS = [
  {
    front: 'Box Model',
    back: 'Mỗi phần tử là 1 hộp gồm content → padding → border → margin',
    tag: 'css',
    lessonId: '2.3',
  },
  {
    front: 'Flexbox flex: 1',
    back: 'Phần tử con giãn ra chiếm hết khoảng trống còn lại theo trục chính',
    tag: 'css',
    lessonId: '2.4',
  },
  {
    front: 'BEM',
    back: 'Quy ước tên lớp Block__Element--Modifier',
    tag: 'css',
    lessonId: '2.5',
  },
  {
    front: 'Closure',
    back: 'Hàm "nhớ" biến của phạm vi bên ngoài nơi nó được tạo',
    tag: 'js',
    lessonId: '3.1',
  },
  {
    front: '?? (Nullish Coalescing)',
    back: 'Chỉ lấy giá trị mặc định khi vế trái là null hoặc undefined; 0 và "" được giữ nguyên',
    tag: 'js',
    lessonId: '3.1',
  },
  {
    front: 'localStorage',
    back: 'Kho khóa–giá trị dạng chuỗi trong trình duyệt, giữ lại sau khi đóng tab',
    tag: 'js',
    lessonId: '3.3',
  },
  {
    front: 'EADDRINUSE',
    back: 'Lỗi cổng đã có tiến trình khác đang lắng nghe (Tầng 2 – Port)',
    tag: 'system',
    lessonId: '2.5',
  },
  {
    front: 'git commit --amend',
    back: 'Sửa commit gần nhất (nội dung hoặc thông điệp) thay vì tạo commit mới',
    tag: 'git',
    lessonId: '1.2',
  },
];

function createInitialCard(card, nowIso, todayYmd) {
  return {
    id: crypto.randomUUID(),
    front: card.front,
    back: card.back,
    etymology: '',
    example: '',
    tag: card.tag,
    lessonId: card.lessonId,
    box: 1,
    dueDate: todayYmd,
    createdAt: nowIso,
    lastReviewedAt: null,
  };
}

/**
 * Tạo đối tượng AppState khởi tạo từ dữ liệu seed theo SPEC 5.2–5.4.
 *
 * @param {string} nowIso - Thời điểm tạo dạng ISO 8601 đầy đủ.
 * @param {string} todayYmd - Ngày hiện tại dạng "YYYY-MM-DD".
 * @returns {object} Đối tượng AppState hợp lệ ban đầu.
 */
export function createSeedState(nowIso, todayYmd) {
  return {
    schemaVersion: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
    lessons: LESSONS.map((item) => ({
      ...item,
      baselineHours: 3,
      status: 'not_started',
      startedAt: null,
      completedAt: null,
      note: '',
      checkedItems: [],
    })),
    checkpoints: CHECKPOINTS.map((id) => ({ id, status: 'pending', passedAt: null })),
    sessions: [],
    cards: SAMPLE_CARDS.map((card) => createInitialCard(card, nowIso, todayYmd)),
    bugs: [],
    drills: DRILLS.map((drill) => ({ ...drill, done: false, doneAt: null, note: '' })),
    questions: [],
    settings: { weeklyGoalHours: 10 },
  };
}
