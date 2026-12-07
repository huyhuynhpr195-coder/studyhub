// Màn hình danh sách System Drill theo SPEC F6

import { el } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { STAGES } from '../core/seed.js';
import { getToday } from '../core/dates.js';

function buildDrillRow(drill) {
  const checkId = `drill-done-${drill.id}`;
  const noteId = `drill-note-${drill.id}`;
  const checkbox = el('input', {
    type: 'checkbox',
    id: checkId,
    'data-action': 'drill-done',
    'data-id': drill.id,
  });
  checkbox.checked = Boolean(drill.done);

  const noteInput = el('input', {
    type: 'text',
    id: noteId,
    class: 'form__input',
    maxlength: '500',
    placeholder: 'Ghi chú ngắn sau khi thực hành...',
    'data-action': 'drill-note',
    'data-id': drill.id,
  });
  noteInput.value = drill.note ?? '';

  return el('article', { class: 'card drill-row' }, [
    el('div', { class: 'drill-row__top' }, [
      el('label', { for: checkId, class: 'checkbox-label' }, [
        checkbox,
        el('span', { class: 'code-tag', text: drill.id }),
        el('span', { text: drill.title }),
      ]),
      drill.done && drill.doneAt
        ? el('span', { class: 'badge badge--success', text: `Đã làm (${drill.doneAt})` })
        : el('span', { class: 'badge badge--neutral', text: 'Chưa làm' }),
    ]),
    el('div', { class: 'form__field' }, [
      el('label', { for: noteId, class: 'sr-only', text: `Ghi chú cho drill ${drill.id}` }),
      noteInput,
    ]),
  ]);
}

function handleDrillChange(event, setState) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) {
    return;
  }
  const drillId = target.dataset.id;
  if (!drillId) {
    return;
  }

  if (target.dataset.action === 'drill-done') {
    const checked = target.checked;
    const today = getToday();
    setState((prev) => ({
      ...prev,
      drills: prev.drills.map((d) =>
        d.id === drillId ? { ...d, done: checked, doneAt: checked ? today : null } : d
      ),
    }));
    showToast('Đã lưu');
  } else if (target.dataset.action === 'drill-note') {
    const trimmed = target.value.trim().slice(0, 500);
    setState((prev) => ({
      ...prev,
      drills: prev.drills.map((d) => (d.id === drillId ? { ...d, note: trimmed } : d)),
    }));
    showToast('Đã lưu');
  }
}

/**
 * Hiển thị màn hình danh sách System Drill nhóm theo giai đoạn theo SPEC F6.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const { state, setState } = ctx;
  const doneCount = state.drills.filter((d) => d.done).length;
  const listEl = el('div', { class: 'stack' });

  for (const stage of STAGES) {
    const stageDrills = state.drills.filter((d) => d.stageId === stage.id);
    if (stageDrills.length === 0) {
      continue;
    }
    const stageDone = stageDrills.filter((d) => d.done).length;
    listEl.appendChild(
      el('section', { class: 'stage-group' }, [
        el('div', { class: 'stage-group__header' }, [
          el('h2', { class: 'stage-group__title', text: `Giai đoạn ${stage.id} — ${stage.title}` }),
          el('span', { class: 'badge badge--neutral', text: `${stageDone}/${stageDrills.length} đã làm` }),
        ]),
        ...stageDrills.map(buildDrillRow),
      ])
    );
  }

  listEl.addEventListener('change', (event) => handleDrillChange(event, setState));

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Drill' }),
      el('p', { class: 'text-muted', text: `Đã làm ${doneCount}/${state.drills.length} drill` }),
    ]),
    listEl
  );
}
