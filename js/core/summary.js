// Tạo văn bản tóm tắt tiến độ học tập đúng mẫu SPEC R7.5

import { getToday } from './dates.js';
import { percentDone, currentLesson, weekMinutes, streak } from './progress.js';
import { dueQueue } from './leitner.js';

function formatOpenQuestions(questions) {
  return [...questions]
    .filter((q) => q.status === 'open')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)
    .map((q) => `- [${q.lessonId ?? 'chung'}] ${q.text}`);
}

/**
 * Tạo chuỗi tóm tắt tiến độ nhiều dòng đúng định dạng SPEC R7.5.
 *
 * @param {object} state - Đối tượng AppState hiện tại.
 * @param {string} [today=getToday()] - Ngày hôm nay dạng "YYYY-MM-DD".
 * @returns {string} Văn bản tóm tắt nối bằng ký tự xuống dòng "\n".
 */
export function buildSummary(state, today = getToday()) {
  const doneLessons = state.lessons.filter((l) => l.status === 'done').length;
  const curr = currentLesson(state.lessons);
  const currLine = curr ? `${curr.id} — ${curr.title}` : 'Đã hoàn thành lộ trình';
  const weekHrs = (weekMinutes(state.sessions, today) / 60).toFixed(1);
  const totalHrs = (state.sessions.reduce((sum, s) => sum + s.minutes, 0) / 60).toFixed(1);
  const cpLine = state.checkpoints
    .map((cp) => `${cp.id}: ${cp.status === 'passed' ? 'Đạt' : 'Chưa'}`)
    .join(' | ');
  const openQuestions = state.questions.filter((q) => q.status === 'open');

  return [
    `=== TÓM TẮT TIẾN ĐỘ (StudyHub) — ${today} ===`,
    `Hoàn thành: ${doneLessons}/${state.lessons.length} bài (${percentDone(state.lessons)}%)`,
    `Bài hiện tại: ${currLine}`,
    `Giờ học tuần này: ${weekHrs}h / mục tiêu ${state.settings.weeklyGoalHours}h`,
    `Tổng giờ: ${totalHrs}h`,
    `Chuỗi ngày học: ${streak(state.sessions, today)} ngày`,
    `Checkpoint GĐ6: ${cpLine}`,
    `Drill đã làm: ${state.drills.filter((d) => d.done).length}/${state.drills.length}`,
    `Lỗi đang mở: ${state.bugs.filter((b) => b.status === 'open').length}`,
    `Thẻ cần ôn hôm nay: ${dueQueue(state.cards, today).length}`,
    `Câu hỏi chưa giải đáp: ${openQuestions.length}`,
    ...formatOpenQuestions(state.questions),
  ].join('\n');
}
