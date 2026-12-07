// Phân tích hash bài học và tạo đường dẫn tài liệu an toàn theo SPEC F9, R8

import { LESSONS } from './seed.js';

const LESSON_HASH_PREFIX = '#/lesson/';
const SAFE_LESSON_ID_RE = /^[0-9A-D.]+$/;
const LESSON_ID_SET = new Set(LESSONS.map((item) => item.id));

/**
 * Trích mã bài học từ chuỗi hash dạng "#/lesson/<id>".
 *
 * @param {string} hash - Chuỗi location.hash cần phân tích.
 * @returns {string | null} Mã bài sau tiền tố "#/lesson/", hoặc null nếu rỗng hay sai tiền tố.
 */
export function parseLessonHash(hash) {
  if (typeof hash !== 'string' || !hash.startsWith(LESSON_HASH_PREFIX)) {
    return null;
  }
  const rawId = hash.slice(LESSON_HASH_PREFIX.length);
  return rawId.length > 0 ? rawId : null;
}

/**
 * Trả về đường dẫn tương đối tới file Markdown của bài học nếu mã hợp lệ và nằm trong 30 bài.
 * Chống tấn công Path Traversal bằng biểu thức ký tự cho phép và tập trắng LESSONS.
 *
 * @param {string} lessonId - Mã bài học cần kiểm tra.
 * @returns {string | null} Đường dẫn "./docs/lessons/<id>.md" hoặc null nếu không hợp lệ.
 */
export function lessonDocPath(lessonId) {
  if (typeof lessonId !== 'string' || !SAFE_LESSON_ID_RE.test(lessonId)) {
    return null;
  }
  if (!LESSON_ID_SET.has(lessonId)) {
    return null;
  }
  return `./docs/lessons/${lessonId}.md`;
}
