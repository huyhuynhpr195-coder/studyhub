// Logic thuật toán ôn tập Leitner cho Flashcard theo SPEC R4

import { getToday } from './dates.js';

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
