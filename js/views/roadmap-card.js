// Các thành phần dựng thẻ bài học và hộp Checkpoint cho màn hình Lộ trình theo SPEC F2, R8

import { el } from '../ui/dom.js';
import { lessonMinutes } from '../core/progress.js';

export const STATUS_LABELS = {
  not_started: 'Chưa học',
  in_progress: 'Đang học',
  done: 'Xong',
};

const OVER_FLOOR_TEXT = 'Vượt sàn 3h — bình thường với bài nặng';

function buildLessonActions(lesson) {
  const selectId = `lesson-status-${lesson.id}`;
  const statusSelect = el('select', {
    id: selectId,
    class: 'form__input form__input--compact',
    'data-action': 'lesson-status',
    'data-lesson-id': lesson.id,
  }, Object.entries(STATUS_LABELS).map(([val, label]) => el('option', { value: val, text: label })));
  statusSelect.value = lesson.status;

  return el('div', { class: 'lesson-card__actions' }, [
    el('label', { for: selectId, class: 'sr-only', text: `Trạng thái bài ${lesson.id}` }),
    statusSelect,
    el('button', {
      type: 'button',
      class: 'btn btn--primary',
      'data-action': 'open-lesson',
      'data-lesson-id': lesson.id,
      text: 'Đọc bài',
    }),
    el('button', {
      type: 'button',
      class: 'btn btn--ghost',
      'data-action': 'open-note',
      'data-lesson-id': lesson.id,
      text: lesson.note ? 'Ghi chú *' : 'Ghi chú',
    }),
  ]);
}

/**
 * Dựng một thẻ bài học trên màn hình Lộ trình kèm trạng thái, nút Đọc bài và Ghi chú.
 *
 * @param {object} lesson - Thực thể bài học trong AppState.
 * @param {Array<object>} sessions - Danh sách các buổi học để tính tổng giờ.
 * @returns {HTMLElement} Phần tử article biểu diễn thẻ bài học.
 */
export function buildLessonCard(lesson, sessions) {
  const mins = lessonMinutes(sessions, lesson.id);
  const hoursText = `${(mins / 60).toFixed(1)}h / ${lesson.baselineHours}h sàn`;
  const metaItems = [el('span', { class: 'text-muted', text: hoursText })];
  if (mins > lesson.baselineHours * 60) {
    metaItems.push(el('span', { class: 'badge badge--neutral', text: OVER_FLOOR_TEXT }));
  }

  return el('article', { class: 'card lesson-card' }, [
    el('div', { class: 'lesson-card__info' }, [
      el('div', { class: 'lesson-card__top' }, [
        el('span', { class: 'code-tag', text: lesson.id }),
        el('h3', { class: 'lesson-card__title', text: lesson.title }),
      ]),
      el('div', { class: 'lesson-card__meta' }, metaItems),
    ]),
    buildLessonActions(lesson),
  ]);
}

/**
 * Dựng hộp đánh dấu 4 Checkpoint (6A–6D) trong nhóm Giai đoạn 6.
 *
 * @param {Array<object>} checkpoints - Danh sách 4 thực thể Checkpoint.
 * @returns {HTMLElement} Phần tử thẻ chứa 4 dòng checkbox Checkpoint.
 */
export function buildCheckpointBox(checkpoints) {
  const items = checkpoints.map((cp) => {
    const inputId = `checkpoint-${cp.id}`;
    const checkbox = el('input', {
      type: 'checkbox',
      id: inputId,
      'data-action': 'checkpoint-toggle',
      'data-checkpoint-id': cp.id,
    });
    checkbox.checked = cp.status === 'passed';
    const statusText = cp.status === 'passed' ? `Đạt (${cp.passedAt ?? ''})` : 'Chưa đạt';
    return el('div', { class: 'checkpoint-row' }, [
      el('label', { for: inputId, class: 'checkbox-label' }, [
        checkbox,
        `Checkpoint ${cp.id} — Đạt`,
      ]),
      el('span', {
        class: cp.status === 'passed' ? 'badge badge--success' : 'badge badge--neutral',
        text: statusText,
      }),
    ]);
  });

  return el('div', { class: 'card checkpoint-box' }, [
    el('h3', { class: 'checkpoint-box__title', text: 'Checkpoint Giai đoạn 6 (6A–6D)' }),
    ...items,
  ]);
}
