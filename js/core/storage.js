// Lớp lưu trữ dữ liệu cục bộ bằng localStorage theo SPEC R6

import { getToday } from './dates.js';
import { createSeedState } from './seed.js';

const STORAGE_KEY = 'studyhub:v1';
const CORRUPT_PREFIX = 'studyhub:corrupt:';

function isValidLessonCheckedItems(lesson) {
  if (!lesson || typeof lesson !== 'object') {
    return false;
  }
  if (lesson.checkedItems === undefined) {
    return true;
  }
  return Array.isArray(lesson.checkedItems) && lesson.checkedItems.every((x) => typeof x === 'string');
}

/**
 * Kiểm tra cấu trúc một đối tượng AppState có hợp lệ theo SPEC R6.5 hay không.
 *
 * @param {unknown} obj - Đối tượng cần kiểm tra.
 * @returns {boolean} True nếu hợp lệ, ngược lại false.
 */
export function isValidState(obj) {
  if (!obj || typeof obj !== 'object') {
    return false;
  }
  if (obj.schemaVersion !== 1) {
    return false;
  }
  const arrays = [
    obj.lessons,
    obj.checkpoints,
    obj.sessions,
    obj.cards,
    obj.bugs,
    obj.drills,
    obj.questions,
  ];
  if (!arrays.every(Array.isArray)) {
    return false;
  }
  if (obj.lessons.length !== 30 || obj.checkpoints.length !== 4 || obj.drills.length !== 26) {
    return false;
  }
  if (!obj.lessons.every(isValidLessonCheckedItems)) {
    return false;
  }
  const goal = obj.settings?.weeklyGoalHours;
  return Number.isInteger(goal) && goal >= 1 && goal <= 60;
}

/**
 * Lưu AppState vào localStorage và cập nhật dấu thời gian updatedAt.
 *
 * @param {object} state - Trạng thái ứng dụng cần lưu.
 * @returns {{ ok: boolean }} Kết quả lưu dữ liệu.
 */
export function saveState(state) {
  try {
    const next = { ...state, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

function createFreshState() {
  return createSeedState(new Date().toISOString(), getToday());
}

/**
 * Tải AppState từ localStorage; tự khởi tạo hoặc sao lưu dữ liệu hỏng nếu cần (R6.1–R6.2).
 *
 * @returns {{ state: object, recovered: boolean }} Trạng thái tải được và cờ khôi phục.
 */
export function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: createFreshState(), recovered: false };
  }

  if (raw === null) {
    const fresh = createFreshState();
    saveState(fresh);
    return { state: fresh, recovered: false };
  }

  try {
    const parsed = JSON.parse(raw);
    if (isValidState(parsed)) {
      return { state: parsed, recovered: false };
    }
  } catch {
    // Dữ liệu JSON lỗi sẽ được sao lưu và khởi tạo lại bên dưới
  }

  try {
    localStorage.setItem(`${CORRUPT_PREFIX}${Date.now()}`, raw);
  } catch {
    // Bỏ qua nếu bộ nhớ đầy không sao lưu được bản hỏng
  }

  const fresh = createFreshState();
  saveState(fresh);
  return { state: fresh, recovered: true };
}
