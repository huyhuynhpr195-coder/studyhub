// Màn hình Lộ trình 30 bài và 4 Checkpoint Giai đoạn 6 theo SPEC F2

import { el } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { STAGES } from '../core/seed.js';
import { getToday } from '../core/dates.js';
import { applyLessonStatus, percentDone } from '../core/progress.js';
import { STATUS_LABELS, buildLessonCard, buildCheckpointBox } from './roadmap-card.js';

let selectedStage = 'all';
let selectedStatus = 'all';

function buildFilterBar(onFilterChange) {
  const stageSelect = el('select', { id: 'filter-stage', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả giai đoạn' }),
    ...STAGES.map((s) => el('option', { value: String(s.id), text: `GĐ${s.id} — ${s.title}` })),
  ]);
  stageSelect.value = selectedStage;
  stageSelect.addEventListener('change', () => {
    selectedStage = stageSelect.value;
    onFilterChange();
  });

  const statusSelect = el('select', { id: 'filter-status', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả trạng thái' }),
    ...Object.entries(STATUS_LABELS).map(([val, label]) => el('option', { value: val, text: label })),
  ]);
  statusSelect.value = selectedStatus;
  statusSelect.addEventListener('change', () => {
    selectedStatus = statusSelect.value;
    onFilterChange();
  });

  return el('div', { class: 'toolbar' }, [
    el('div', { class: 'form__field' }, [
      el('label', { for: 'filter-stage', class: 'form__label', text: 'Giai đoạn' }),
      stageSelect,
    ]),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'filter-status', class: 'form__label', text: 'Trạng thái' }),
      statusSelect,
    ]),
  ]);
}

function openNoteDialog(container, lesson, setState) {
  const noteInput = el('textarea', {
    id: 'lesson-note-input',
    class: 'form__input',
    rows: '6',
    maxlength: '2000',
  });
  noteInput.value = lesson.note ?? '';
  const errEl = el('p', { class: 'form__error', 'aria-live': 'polite' });
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const saveBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Lưu ghi chú' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: `Ghi chú bài ${lesson.id}` }),
    el('p', { class: 'text-muted', text: lesson.title }),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'lesson-note-input', class: 'form__label', text: 'Nội dung ghi chú (tối đa 2000 ký tự)' }),
      noteInput,
      errEl,
    ]),
    el('div', { class: 'dialog__actions' }, [cancelBtn, saveBtn]),
  ]);

  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  saveBtn.addEventListener('click', () => {
    const trimmed = noteInput.value.trim();
    if (trimmed.length > 2000) {
      errEl.textContent = 'Tối đa 2000 ký tự';
      return;
    }
    close();
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((item) => (item.id === lesson.id ? { ...item, note: trimmed } : item)),
    }));
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function handleListChange(target, setState) {
  const today = getToday();
  if (target.dataset.action === 'lesson-status') {
    const { lessonId } = target.dataset;
    const newStatus = target.value;
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((item) =>
        item.id === lessonId ? applyLessonStatus(item, newStatus, today) : item
      ),
    }));
    showToast('Đã lưu');
  } else if (target.dataset.action === 'checkpoint-toggle') {
    const { checkpointId } = target.dataset;
    const checked = target.checked;
    setState((prev) => ({
      ...prev,
      checkpoints: prev.checkpoints.map((cp) =>
        cp.id === checkpointId
          ? { ...cp, status: checked ? 'passed' : 'pending', passedAt: checked ? today : null }
          : cp
      ),
    }));
    showToast('Đã lưu');
  }
}

function attachListHandlers(listEl, container, state, setState) {
  listEl.addEventListener('change', (event) => {
    if (event.target instanceof HTMLElement) {
      handleListChange(event.target, setState);
    }
  });
  listEl.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const openBtn = event.target.closest('[data-action="open-lesson"]');
    if (openBtn instanceof HTMLElement && openBtn.dataset.lessonId) {
      window.location.hash = `#/lesson/${openBtn.dataset.lessonId}`;
      return;
    }
    const noteBtn = event.target.closest('[data-action="open-note"]');
    const lesson = noteBtn instanceof HTMLElement
      ? state.lessons.find((item) => item.id === noteBtn.dataset.lessonId)
      : null;
    if (lesson) {
      openNoteDialog(container, lesson, setState);
    }
  });
}

function buildStageSections(state) {
  const sections = [];
  for (const stage of STAGES) {
    if (selectedStage !== 'all' && String(stage.id) !== selectedStage) {
      continue;
    }
    const stageLessons = state.lessons.filter((l) => l.stageId === stage.id);
    const visibleLessons = stageLessons.filter(
      (l) => selectedStatus === 'all' || l.status === selectedStatus
    );
    const doneInStage = stageLessons.filter((l) => l.status === 'done').length;
    if (visibleLessons.length === 0 && !(stage.id === 6 && selectedStatus === 'all')) {
      continue;
    }

    const groupChildren = [
      el('div', { class: 'stage-group__header' }, [
        el('h2', { class: 'stage-group__title', text: `Giai đoạn ${stage.id} — ${stage.title}` }),
        el('span', { class: 'badge badge--neutral', text: `${doneInStage}/${stageLessons.length} bài xong` }),
      ]),
      ...visibleLessons.map((lesson) => buildLessonCard(lesson, state.sessions)),
    ];
    if (stage.id === 6) {
      groupChildren.push(buildCheckpointBox(state.checkpoints));
    }
    sections.push(el('section', { class: 'stage-group' }, groupChildren));
  }
  return sections;
}

/**
 * Hiển thị màn hình Lộ trình 30 bài và 4 Checkpoint Giai đoạn 6 theo SPEC F2.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const { state, setState } = ctx;
  const doneCount = state.lessons.filter((l) => l.status === 'done').length;
  const pct = percentDone(state.lessons);

  const rerender = () => {
    container.replaceChildren();
    render(container, ctx);
  };

  const listEl = el('div', { class: 'stack' });
  const sections = buildStageSections(state);
  if (sections.length === 0) {
    listEl.appendChild(el('p', { class: 'empty-state', text: 'Không có bài học nào khớp bộ lọc.' }));
  } else {
    for (const sec of sections) {
      listEl.appendChild(sec);
    }
  }
  attachListHandlers(listEl, container, state, setState);

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Lộ trình' }),
      el('p', { class: 'text-muted', text: `Đã hoàn thành ${doneCount}/${state.lessons.length} bài (${pct}%)` }),
    ]),
    buildFilterBar(rerender),
    listEl
  );
}
