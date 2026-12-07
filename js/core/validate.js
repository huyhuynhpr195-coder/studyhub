// Các hàm kiểm tra dữ liệu người dùng nhập theo SPEC R5 và R8

const ALLOWED_TAGS = new Set(['html', 'css', 'js', 'git', 'cli', 'system', 'other']);
const ALLOWED_BUG_STATUSES = new Set(['open', 'resolved']);
const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidYmd(str) {
  if (typeof str !== 'string' || !YMD_PATTERN.test(str)) {
    return false;
  }
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function validateDateField(rawDate, today, errors) {
  const date = String(rawDate ?? '').trim();
  if (!isValidYmd(date)) {
    errors.date = 'Ngày không hợp lệ';
    return date;
  }
  if (today && date > today) {
    errors.date = 'Ngày không được ở tương lai';
  }
  return date;
}

function validateText(raw, { required = false, max }, field, errors) {
  const value = String(raw ?? '').trim();
  if (required && value.length === 0) {
    errors[field] = 'Không được để trống';
  } else if (value.length > max) {
    errors[field] = `Tối đa ${max} ký tự`;
  }
  return value;
}

function validateOptionalLessonId(raw, lessonIds, errors) {
  const value = raw === null || raw === undefined ? '' : String(raw).trim();
  if (value === '') {
    return null;
  }
  if (!Array.isArray(lessonIds) || !lessonIds.includes(value)) {
    errors.lessonId = 'Bài học không hợp lệ';
  }
  return value;
}

function validateLayer(raw, errors) {
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return null;
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 6) {
    errors.layer = 'Tầng phải từ 1 đến 6 hoặc Chưa xác định';
    return null;
  }
  return num;
}

function buildResult(errors, value) {
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value };
}

/**
 * Kiểm tra dữ liệu nhập cho một buổi học (Session).
 *
 * @param {object} input - Dữ liệu từ form buổi học.
 * @param {{ lessonIds: string[], today: string }} ctx - Ngữ cảnh kiểm tra.
 * @returns {{ ok: true, value: object } | { ok: false, errors: Record<string, string> }} Kết quả kiểm tra.
 */
export function validateSession(input, { lessonIds = [], today = '' } = {}) {
  const data = input ?? {};
  const errors = {};
  const date = validateDateField(data.date, today, errors);
  const lessonId = String(data.lessonId ?? '').trim();
  if (!lessonIds.includes(lessonId)) {
    errors.lessonId = 'Bài học không hợp lệ';
  }
  const rawMinutes = String(data.minutes ?? '').trim();
  const minutes = Number(rawMinutes);
  if (rawMinutes === '' || !Number.isInteger(minutes) || minutes < 1 || minutes > 600) {
    errors.minutes = 'Số phút phải là số nguyên từ 1 đến 600';
  }
  const note = validateText(data.note, { max: 500 }, 'note', errors);
  return buildResult(errors, { date, lessonId, minutes, note });
}

/**
 * Kiểm tra dữ liệu nhập cho một Flashcard (Card).
 *
 * @param {object} input - Dữ liệu từ form thẻ.
 * @param {{ lessonIds: string[] }} ctx - Ngữ cảnh chứa danh sách mã bài học hợp lệ.
 * @returns {{ ok: true, value: object } | { ok: false, errors: Record<string, string> }} Kết quả kiểm tra.
 */
export function validateCard(input, { lessonIds = [] } = {}) {
  const data = input ?? {};
  const errors = {};
  const front = validateText(data.front, { required: true, max: 200 }, 'front', errors);
  const back = validateText(data.back, { required: true, max: 1000 }, 'back', errors);
  const etymology = validateText(data.etymology, { max: 300 }, 'etymology', errors);
  const example = validateText(data.example, { max: 500 }, 'example', errors);
  const tag = String(data.tag ?? 'other').trim();
  if (!ALLOWED_TAGS.has(tag)) {
    errors.tag = 'Nhãn không hợp lệ';
  }
  const lessonId = validateOptionalLessonId(data.lessonId, lessonIds, errors);
  return buildResult(errors, { front, back, etymology, example, tag, lessonId });
}

/**
 * Kiểm tra dữ liệu nhập cho một bản ghi lỗi (Bug).
 *
 * @param {object} input - Dữ liệu từ form sổ lỗi.
 * @param {{ lessonIds: string[], today: string }} ctx - Ngữ cảnh kiểm tra.
 * @returns {{ ok: true, value: object } | { ok: false, errors: Record<string, string> }} Kết quả kiểm tra.
 */
export function validateBug(input, { lessonIds = [], today = '' } = {}) {
  const data = input ?? {};
  const errors = {};
  const date = validateDateField(data.date, today, errors);
  const title = validateText(data.title, { required: true, max: 120 }, 'title', errors);
  const errorMessage = validateText(data.errorMessage, { max: 2000 }, 'errorMessage', errors);
  const layer = validateLayer(data.layer, errors);
  const lessonId = validateOptionalLessonId(data.lessonId, lessonIds, errors);
  const cause = validateText(data.cause, { max: 1000 }, 'cause', errors);
  const fix = validateText(data.fix, { max: 1000 }, 'fix', errors);
  const status = String(data.status ?? 'open').trim();
  if (!ALLOWED_BUG_STATUSES.has(status)) {
    errors.status = 'Trạng thái không hợp lệ';
  }
  return buildResult(errors, { date, title, errorMessage, layer, lessonId, cause, fix, status });
}

/**
 * Kiểm tra mục tiêu giờ học mỗi tuần (số nguyên từ 1 đến 60).
 *
 * @param {object | number | string} input - Giá trị mục tiêu hoặc đối tượng chứa weeklyGoalHours.
 * @returns {{ ok: true, value: { weeklyGoalHours: number } } | { ok: false, errors: Record<string, string> }} Kết quả kiểm tra.
 */
export function validateWeeklyGoal(input) {
  const raw = input !== null && typeof input === 'object' ? input.weeklyGoalHours : input;
  const str = String(raw ?? '').trim();
  const num = Number(str);
  if (str === '' || !Number.isInteger(num) || num < 1 || num > 60) {
    return { ok: false, errors: { weeklyGoalHours: 'Mục tiêu phải là số nguyên từ 1 đến 60' } };
  }
  return { ok: true, value: { weeklyGoalHours: num } };
}

/**
 * Kiểm tra dữ liệu nhập cho một câu hỏi phát sinh (Question) theo SPEC R5 và 5.3.
 *
 * @param {object} input - Dữ liệu từ form câu hỏi ({ date, lessonId, text }).
 * @param {{ lessonIds: string[], today: string }} ctx - Ngữ cảnh kiểm tra.
 * @returns {{ ok: true, value: object } | { ok: false, errors: Record<string, string> }} Kết quả kiểm tra.
 */
export function validateQuestion(input, { lessonIds = [], today = '' } = {}) {
  const data = input ?? {};
  const errors = {};
  const date = validateDateField(data.date, today, errors);
  const lessonId = validateOptionalLessonId(data.lessonId, lessonIds, errors);
  const text = validateText(data.text, { required: true, max: 500 }, 'text', errors);
  return buildResult(errors, { date, lessonId, text });
}
