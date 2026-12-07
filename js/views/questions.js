// Màn hình Sổ câu hỏi phát sinh khi học theo SPEC F8

import { el, clear } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday } from '../core/dates.js';
import { validateQuestion } from '../core/validate.js';
import { currentLesson } from '../core/progress.js';

const ERR_FIELDS = ['text', 'lessonId', 'date'];
let statusFilter = 'open';

function makeField(id, label, inputEl, errId) {
  return el('div', { class: 'form__field' }, [
    el('label', { for: id, class: 'form__label', text: label }),
    inputEl,
    el('p', { id: errId, class: 'form__error', 'aria-live': 'polite' }),
  ]);
}

function handleQuestionSubmit(event, ctx) {
  event.preventDefault();
  const form = event.target;
  for (const f of ERR_FIELDS) {
    const node = form.querySelector(`#err-${f}`);
    if (node) { node.textContent = ''; }
  }
  const fd = new FormData(form);
  const res = validateQuestion(
    { date: fd.get('date'), lessonId: fd.get('lessonId'), text: fd.get('text') },
    { lessonIds: ctx.state.lessons.map((l) => l.id), today: getToday() }
  );
  if (!res.ok) {
    for (const [k, msg] of Object.entries(res.errors)) {
      const node = form.querySelector(`#err-${k}`);
      if (node) { node.textContent = msg; }
    }
    return;
  }

  const newQuestion = {
    id: crypto.randomUUID(),
    ...res.value,
    answer: '',
    status: 'open',
    answeredAt: null,
  };
  form.reset();
  ctx.setState((prev) => ({ ...prev, questions: [...prev.questions, newQuestion] }));
  showToast('Đã lưu');
}

function buildQuestionForm(ctx) {
  const today = getToday();
  const defaultLessonId = currentLesson(ctx.state.lessons)?.id ?? '';
  const textIn = el('textarea', {
    id: 'q-text', name: 'text', class: 'form__input', maxlength: '500', rows: '2',
    placeholder: 'Ghi nhanh thắc mắc phát sinh khi học...',
  });
  const lessonSel = el('select', { id: 'q-lesson', name: 'lessonId', class: 'form__input' }, [
    el('option', { value: '', text: 'Chung' }),
    ...ctx.state.lessons.map((l) => el('option', { value: l.id, text: `${l.id} — ${l.title}` })),
  ]);
  lessonSel.value = defaultLessonId;
  const dateIn = el('input', {
    id: 'q-date', name: 'date', type: 'date', class: 'form__input', max: today, value: today,
  });

  const form = el('form', { class: 'card form', novalidate: '' }, [
    el('h2', { text: 'Thêm câu hỏi mới' }),
    makeField('q-text', 'Câu hỏi * (tối đa 500 ký tự)', textIn, 'err-text'),
    el('div', { class: 'form__grid' }, [
      makeField('q-lesson', 'Bài học', lessonSel, 'err-lessonId'),
      makeField('q-date', 'Ngày ghi', dateIn, 'err-date'),
    ]),
    el('div', { class: 'row' }, [
      el('button', { type: 'submit', class: 'btn btn--primary', text: 'Lưu câu hỏi' }),
    ]),
  ]);
  form.addEventListener('submit', (e) => handleQuestionSubmit(e, ctx));
  return form;
}

function openAnswerDialog(container, question, setState) {
  const input = el('textarea', {
    id: 'q-answer-input', class: 'form__input', rows: '5', maxlength: '2000',
  });
  input.value = question.answer ?? '';
  const errEl = el('p', { class: 'form__error', 'aria-live': 'polite' });
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const saveBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Lưu' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Ghi câu trả lời' }),
    el('p', { class: 'text-muted', text: question.text }),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'q-answer-input', class: 'form__label', text: 'Câu trả lời (tối đa 2000 ký tự)' }),
      input,
      errEl,
    ]),
    el('div', { class: 'dialog__actions' }, [cancelBtn, saveBtn]),
  ]);
  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  saveBtn.addEventListener('click', () => {
    const trimmed = input.value.trim();
    if (trimmed.length === 0) {
      errEl.textContent = 'Không được để trống';
      return;
    }
    if (trimmed.length > 2000) {
      errEl.textContent = 'Tối đa 2000 ký tự';
      return;
    }
    close();
    const today = getToday();
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === question.id ? { ...q, answer: trimmed, status: 'answered', answeredAt: today } : q
      ),
    }));
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function openDeleteQuestionDialog(container, question, setState) {
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const delBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Xóa' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Xác nhận xóa câu hỏi' }),
    el('p', { text: `Xóa câu hỏi "${question.text}"?` }),
    el('div', { class: 'dialog__actions' }, [cancelBtn, delBtn]),
  ]);
  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  delBtn.addEventListener('click', () => {
    close();
    setState((prev) => ({ ...prev, questions: prev.questions.filter((q) => q.id !== question.id) }));
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function buildQuestionCard(q) {
  const isAnswered = q.status === 'answered';
  const actions = [
    el('button', { type: 'button', class: 'btn btn--primary', 'data-action': 'answer', 'data-id': q.id, text: 'Ghi câu trả lời' }),
  ];
  if (isAnswered) {
    actions.push(el('button', { type: 'button', class: 'btn btn--ghost', 'data-action': 'reopen', 'data-id': q.id, text: 'Mở lại' }));
  }
  actions.push(el('button', { type: 'button', class: 'btn btn--danger', 'data-action': 'delete', 'data-id': q.id, text: 'Xóa' }));

  const body = [
    el('div', { class: 'row' }, [
      el('span', { class: 'mono', text: q.date }),
      el('span', { class: 'code-tag', text: q.lessonId ?? 'Chung' }),
      el('span', {
        class: isAnswered ? 'badge badge--success' : 'badge badge--neutral',
        text: isAnswered ? 'Đã có câu trả lời' : 'Chưa giải đáp',
      }),
    ]),
    el('p', { text: q.text }),
  ];
  if (q.answer) {
    body.push(el('p', { class: 'text-muted', text: `Trả lời: ${q.answer}` }));
  }
  body.push(el('div', { class: 'row' }, actions));
  return el('article', { class: 'card stack' }, body);
}

function buildQuestionList(container, ctx) {
  const filtered = ctx.state.questions.filter(
    (q) => statusFilter === 'all' || q.status === statusFilter
  );
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  if (sorted.length === 0) {
    return el('p', { class: 'empty-state', text: 'Chưa có câu hỏi nào.' });
  }
  const listEl = el('div', { class: 'stack' }, sorted.map(buildQuestionCard));
  listEl.addEventListener('click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('button[data-action]') : null;
    const q = btn ? ctx.state.questions.find((item) => item.id === btn.dataset.id) : null;
    if (!q) { return; }
    if (btn.dataset.action === 'answer') {
      openAnswerDialog(container, q, ctx.setState);
    } else if (btn.dataset.action === 'reopen') {
      ctx.setState((prev) => ({
        ...prev,
        questions: prev.questions.map((item) =>
          item.id === q.id ? { ...item, status: 'open', answeredAt: null } : item
        ),
      }));
      showToast('Đã lưu');
    } else if (btn.dataset.action === 'delete') {
      openDeleteQuestionDialog(container, q, ctx.setState);
    }
  });
  return listEl;
}

/**
 * Hiển thị màn hình Sổ câu hỏi theo SPEC F8.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const rerender = () => { clear(container); render(container, ctx); };
  const openCount = ctx.state.questions.filter((q) => q.status === 'open').length;

  const filterSel = el('select', { id: 'q-filter-status', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả' }),
    el('option', { value: 'open', text: 'Chưa giải đáp' }),
    el('option', { value: 'answered', text: 'Đã có câu trả lời' }),
  ]);
  filterSel.value = statusFilter;
  filterSel.addEventListener('change', () => { statusFilter = filterSel.value; rerender(); });

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Câu hỏi' }),
      el('p', { class: 'text-muted', text: `Chưa giải đáp: ${openCount} câu` }),
    ]),
    el('div', { class: 'stack' }, [
      buildQuestionForm(ctx),
      el('div', { class: 'toolbar' }, [
        el('div', { class: 'form__field' }, [
          el('label', { for: 'q-filter-status', class: 'form__label', text: 'Lọc theo trạng thái' }),
          filterSel,
        ]),
      ]),
      buildQuestionList(container, ctx),
    ])
  );
}
