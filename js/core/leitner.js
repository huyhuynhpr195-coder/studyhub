// Logic thuật toán ôn tập Leitner cho Flashcard theo SPEC R4

import { getToday, addDays } from './dates.js';

export const INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };

/**
 * Chấm kết quả ôn một thẻ Flashcard và trả về thẻ mới theo SPEC R4.1–R4.3.
 *
 * @param {object} card - Đối tượng Card hiện tại (không bị thay đổi).
 * @param {'remember' | 'forget'} rating - Kết quả ôn ('remember' hoặc 'forget').
 * @param {string} [today=getToday()] - Ngày hôm nay dạng "YYYY-MM-DD".
 * @returns {object} Đối tượng Card mới với box, dueDate và lastReviewedAt đã cập nhật.
 */
export function reviewCard(card, rating, today = getToday()) {
  const nextBox = rating === 'remember' ? Math.min(card.box + 1, 5) : 1;
  return {
    ...card,
    box: nextBox,
    dueDate: addDays(today, INTERVALS[nextBox]),
    lastReviewedAt: today,
  };
}

/**
 * Lấy hàng đợi thẻ đến hạn ôn hôm nay (dueDate <= today), sắp xếp tăng dần theo SPEC R4.5.
 *
 * @param {Array<{ dueDate: string, createdAt: string }>} cards - Danh sách thẻ hiện có.
 * @param {string} [today=getToday()] - Ngày hôm nay dạng "YYYY-MM-DD".
 * @param {number} [limit=20] - Số thẻ tối đa cần lấy.
 * @returns {Array<object>} Mảng mới chứa tối đa limit thẻ đến hạn.
 */
export function dueQueue(cards, today = getToday(), limit = 20) {
  if (!Array.isArray(cards) || cards.length === 0) {
    return [];
  }
  return [...cards]
    .filter((card) => card.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt))
    .slice(0, limit);
}
