// Các hàm tính toán tiến độ học tập thuần túy theo SPEC R2 và R3

import { getToday, startOfWeek, addDays } from './dates.js';

/**
 * Tạo đối tượng Lesson mới với trạng thái cập nhật theo đúng SPEC R2.1–R2.3.
 *
 * @param {object} lesson - Bài học hiện tại (không bị thay đổi).
 * @param {'not_started' | 'in_progress' | 'done'} newStatus - Trạng thái mới.
 * @param {string} [today=getToday()] - Ngày hiện tại dạng "YYYY-MM-DD".
 * @returns {object} Đối tượng Lesson mới sau khi cập nhật trạng thái.
 */
export function applyLessonStatus(lesson, newStatus, today = getToday()) {
  if (newStatus === 'in_progress') {
    return {
      ...lesson,
      status: 'in_progress',
      startedAt: lesson.startedAt ?? today,
      completedAt: null,
    };
  }
  if (newStatus === 'done') {
    return {
      ...lesson,
      status: 'done',
      startedAt: lesson.startedAt ?? today,
      completedAt: today,
    };
  }
  return {
    ...lesson,
    status: 'not_started',
    startedAt: null,
    completedAt: null,
  };
}

/**
 * Tính phần trăm bài học đã hoàn thành (làm tròn xuống) theo SPEC R3.1.
 *
 * @param {Array<{ status: string }>} lessons - Danh sách bài học.
 * @returns {number} Phần trăm hoàn thành là số nguyên từ 0 đến 100.
 */
export function percentDone(lessons) {
  if (!Array.isArray(lessons) || lessons.length === 0) {
    return 0;
  }
  const doneCount = lessons.filter((item) => item.status === 'done').length;
  return Math.floor((doneCount / lessons.length) * 100);
}

/**
 * Tính tổng số phút đã học của một bài học cụ thể theo SPEC R3.2.
 *
 * @param {Array<{ lessonId: string, minutes: number }>} sessions - Danh sách buổi học.
 * @param {string} lessonId - Mã bài học cần tính tổng phút.
 * @returns {number} Tổng số phút học của bài đó (0 nếu chưa có buổi nào).
 */
export function lessonMinutes(sessions, lessonId) {
  if (!Array.isArray(sessions)) {
    return 0;
  }
  return sessions.reduce(
    (sum, item) => (item.lessonId === lessonId ? sum + item.minutes : sum),
    0
  );
}

/**
 * Tính tổng số phút học trong tuần hiện tại (Thứ Hai đến hôm nay) theo SPEC R3.3.
 *
 * @param {Array<{ date: string, minutes: number }>} sessions - Danh sách buổi học.
 * @param {string} [today=getToday()] - Ngày hôm nay dạng "YYYY-MM-DD".
 * @returns {number} Tổng số phút học trong tuần.
 */
export function weekMinutes(sessions, today = getToday()) {
  if (!Array.isArray(sessions)) {
    return 0;
  }
  const weekStart = startOfWeek(today);
  return sessions.reduce(
    (sum, item) => (item.date >= weekStart && item.date <= today ? sum + item.minutes : sum),
    0
  );
}

/**
 * Xác định bài học hiện tại theo thứ tự ưu tiên SPEC R3.5.
 *
 * @param {Array<{ order: number, status: string }>} lessons - Danh sách bài học.
 * @returns {object | null} Bài đang học đầu tiên, hoặc chưa học đầu tiên, hoặc null nếu xong hết.
 */
export function currentLesson(lessons) {
  if (!Array.isArray(lessons) || lessons.length === 0) {
    return null;
  }
  const ordered = [...lessons].sort((a, b) => a.order - b.order);
  const inProgress = ordered.find((item) => item.status === 'in_progress');
  if (inProgress) {
    return inProgress;
  }
  return ordered.find((item) => item.status === 'not_started') ?? null;
}

/**
 * Tính chuỗi ngày học liên tục tính đến hôm nay hoặc hôm qua theo SPEC R3.4.
 *
 * @param {Array<{ date: string }>} sessions - Danh sách buổi học.
 * @param {string} [today=getToday()] - Ngày hôm nay dạng "YYYY-MM-DD".
 * @returns {number} Số ngày học liên tiếp (số nguyên ≥ 0).
 */
export function streak(sessions, today = getToday()) {
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return 0;
  }
  const dateSet = new Set(sessions.map((item) => item.date));
  const yesterday = addDays(today, -1);
  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  if (!cursor) {
    return 0;
  }
  let count = 0;
  while (dateSet.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/**
 * Thống kê số lượng lỗi theo 6 tầng chẩn đoán và nhóm Chưa xác định theo SPEC R8.
 *
 * @param {Array<{ layer: number | null }>} bugs - Danh sách lỗi.
 * @returns {{ 1: number, 2: number, 3: number, 4: number, 5: number, 6: number, unknown: number }} Bảng đếm đủ 7 khóa.
 */
export function countByLayer(bugs) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, unknown: 0 };
  if (!Array.isArray(bugs)) {
    return counts;
  }
  for (const bug of bugs) {
    const layer = bug?.layer;
    if (Number.isInteger(layer) && layer >= 1 && layer <= 6) {
      counts[layer] += 1;
    } else {
      counts.unknown += 1;
    }
  }
  return counts;
}
