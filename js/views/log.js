// Màn hình Nhật ký buổi học theo SPEC F3

import { el } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday } from '../core/dates.js';
import { validateSession } from '../core/validate.js';
import { applyLessonStatus, currentLesson } from '../core/progress.js';

const ERROR_FIELDS = ['date', 'lessonId', 'minutes', 'note'];
let selectedLessonFilter = 'all';

function clearFormErrors(form) {
  for (const field of ERROR_FIELDS) {
    const errEl = form.querySelector(`#err-${field}`);
    if (errEl) {
      errEl.textContent = '';
    }
  }
}

function showFormErrors(form, errors) {
  for (const [field, message] of Object.entries(errors)) {
    const errEl = form.querySelector(`#err-${field}`);
    if (errEl) {
      errEl.textContent = message;
    }
  }
}

// Xử lý gửi form Nhật ký theo đúng hợp đồng SPEC R8 và F3
function handleSessionSubmit(event, ctx) {
  event.preventDefault();
  const form = event.target;
  clearFormErrors(form);

  const formData = new FormData(form);
  const today = getToday();
  const lessonIds = ctx.state.lessons.map((l) => l.id);
  const result = validateSession(
    {
      date: formData.get('date'),
      lessonId: formData.get('lessonId'),
      minutes: formData.get('minutes'),
      note: formData.get('note'),
    },
    { lessonIds, today }
  );

  if (!result.ok) {
    showFormErrors(form, result.errors);
    return;
  }

  const newSession = { id: crypto.randomUUID(), ...result.value };
  form.reset();
  ctx.setState((prev) => ({
    ...prev,
    lessons: prev.lessons.map((lesson) =>
      lesson.id === newSession.lessonId && lesson.status === 'not_started'
        ? applyLessonStatus(lesson, 'in_progress', today)
        : lesson
    ),
    sessions: [...prev.sessions, newSession],
  }));
  showToast('Đã lưu');
}

function buildField(id, labelText, inputEl, errorId) {
  return el('div', { class: 'form__field' }, [
    el('label', { for: id, class: 'form__label', text: labelText }),
    inputEl,
    el('p', { id: errorId, class: 'form__error', 'aria-live': 'polite' }),
  ]);
}

function buildSessionForm(ctx) {
  const today = getToday();
  const defaultLessonId = currentLesson(ctx.state.lessons)?.id ?? '7.3';
  const dateInput = el('input', {
    id: 'session-date', name: 'date', type: 'date', class: 'form__input', max: today, value: today,
  });
  const lessonSelect = el(
    'select',
    { id: 'session-lesson', name: 'lessonId', class: 'form__input' },
    ctx.state.lessons.map((l) => el('option', { value: l.id, text: `${l.id} — ${l.title}` }))
  );
  lessonSelect.value = defaultLessonId;
  const minutesInput = el('input', {
    id: 'session-minutes', name: 'minutes', type: 'number', class: 'form__input',
    min: '1', max: '600', step: '1', placeholder: 'Ví dụ: 45',
  });
  const noteInput = el('textarea', {
    id: 'session-note', name: 'note', class: 'form__input', maxlength: '500', rows: '2',
    placeholder: 'Nội dung đã làm trong buổi học...',
  });

  const form = el('form', { class: 'card form', novalidate: '' }, [
    el('h2', { text: 'Ghi buổi học mới' }),
    el('div', { class: 'form__grid' }, [
      buildField('session-date', 'Ngày học', dateInput, 'err-date'),
      buildField('session-lesson', 'Bài học', lessonSelect, 'err-lessonId'),
      buildField('session-minutes', 'Số phút (1–600)', minutesInput, 'err-minutes'),
    ]),
    buildField('session-note', 'Ghi chú (tối đa 500 ký tự)', noteInput, 'err-note'),
    el('div', { class: 'row' }, [
      el('button', { type: 'submit', class: 'btn btn--primary', text: 'Lưu buổi học' }),
    ]),
  ]);
  form.addEventListener('submit', (event) => handleSessionSubmit(event, ctx));
  return form;
}

function openDeleteDialog(container, session, setState) {
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const confirmBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Xóa' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Xác nhận xóa buổi học' }),
    el('p', { text: `Xóa buổi học ngày ${session.date} — bài ${session.lessonId} (${session.minutes} phút)?` }),
    el('div', { class: 'dialog__actions' }, [cancelBtn, confirmBtn]),
  ]);

  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  confirmBtn.addEventListener('click', () => {
    close();
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((item) => item.id !== session.id),
    }));
    showToast('Đã lưu');
  });

  container.appendChild(dialog);
  dialog.showModal();
}

function buildFilterBar(lessons, onChange) {
  const select = el('select', { id: 'log-filter-lesson', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả bài học' }),
    ...lessons.map((l) => el('option', { value: l.id, text: `${l.id} — ${l.title}` })),
  ]);
  select.value = selectedLessonFilter;
  select.addEventListener('change', () => {
    selectedLessonFilter = select.value;
    onChange();
  });

  return el('div', { class: 'toolbar' }, [
    el('div', { class: 'form__field' }, [
      el('label', { for: 'log-filter-lesson', class: 'form__label', text: 'Lọc theo bài học' }),
      select,
    ]),
  ]);
}

function buildSessionRow(session) {
  return el('tr', {}, [
    el('td', { class: 'mono', text: session.date }),
    el('td', { class: 'mono', text: session.lessonId }),
    el('td', { text: String(session.minutes) }),
    el('td', { text: session.note }),
    el('td', {}, [
      el('button', {
        type: 'button',
        class: 'btn btn--danger',
        'data-action': 'delete-session',
        'data-session-id': session.id,
        text: 'Xóa',
      }),
    ]),
  ]);
}

function buildSessionTable(container, sessions, setState) {
  const filtered = sessions.filter(
    (s) => selectedLessonFilter === 'all' || s.lessonId === selectedLessonFilter
  );
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  const totalMinutes = sorted.reduce((sum, s) => sum + s.minutes, 0);
  const summaryText = `Tổng: ${totalMinutes} phút (${(totalMinutes / 60).toFixed(1)} giờ)`;

  if (sorted.length === 0) {
    return el('div', { class: 'stack' }, [
      el('p', { class: 'empty-state', text: 'Chưa có buổi học nào.' }),
      el('p', { class: 'table__summary', text: summaryText }),
    ]);
  }

  const tbody = el('tbody', {}, sorted.map(buildSessionRow));
  tbody.addEventListener('click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('[data-action="delete-session"]') : null;
    const found = btn ? sessions.find((item) => item.id === btn.dataset.sessionId) : null;
    if (found) {
      openDeleteDialog(container, found, setState);
    }
  });

  const headers = ['Ngày', 'Bài', 'Phút', 'Ghi chú', 'Xóa'].map((h) => el('th', { text: h }));
  return el('div', { class: 'card' }, [
    el('div', { class: 'table-wrap' }, [
      el('table', { class: 'table' }, [el('thead', {}, [el('tr', {}, headers)]), tbody]),
    ]),
    el('p', { class: 'table__summary', text: summaryText }),
  ]);
}

/**
 * Hiển thị màn hình Nhật ký buổi học theo SPEC F3.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const rerender = () => {
    container.replaceChildren();
    render(container, ctx);
  };

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Nhật ký' }),
      el('p', { class: 'text-muted', text: 'Ghi lại các buổi học và theo dõi thời lượng thực tế.' }),
    ]),
    el('div', { class: 'stack' }, [
      buildSessionForm(ctx),
      buildFilterBar(ctx.state.lessons, rerender),
      buildSessionTable(container, ctx.state.sessions, ctx.setState),
    ])
  );
}
