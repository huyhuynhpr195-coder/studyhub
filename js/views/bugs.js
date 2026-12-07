// Màn hình Sổ lỗi theo chuỗi chẩn đoán 6 tầng theo SPEC F5

import { el, clear } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday } from '../core/dates.js';
import { validateBug } from '../core/validate.js';
import { countByLayer } from '../core/progress.js';

const LAYERS = [
  { key: '1', label: '1 — Network' },
  { key: '2', label: '2 — Port' },
  { key: '3', label: '3 — Process' },
  { key: '4', label: '4 — Service' },
  { key: '5', label: '5 — Log' },
  { key: '6', label: '6 — Resource' },
];
const STATUS_LABELS = { open: 'Đang mở', resolved: 'Đã xử lý' };
const ERR_FIELDS = ['date', 'title', 'errorMessage', 'layer', 'lessonId', 'cause', 'fix', 'status'];

let filterLayer = 'all';
let filterStatus = 'all';
let editingBugId = null;

function layerText(layer) {
  const found = LAYERS.find((l) => Number(l.key) === layer);
  return found ? found.label : 'Chưa xác định';
}

function makeField(id, label, inputEl, errId) {
  return el('div', { class: 'form__field' }, [
    el('label', { for: id, class: 'form__label', text: label }),
    inputEl,
    el('p', { id: errId, class: 'form__error', 'aria-live': 'polite' }),
  ]);
}

function buildStatsRow(bugs) {
  const counts = countByLayer(bugs);
  const cells = [
    ...LAYERS.map((l) => ({ label: l.label, count: counts[l.key] })),
    { label: 'Chưa xác định', count: counts.unknown },
  ];
  return el(
    'section',
    { class: 'layer-stats', 'aria-label': 'Thống kê lỗi theo tầng' },
    cells.map((c) => el('div', { class: 'card layer-stats__item' }, [
      el('span', { class: 'text-muted', text: c.label }),
      el('strong', { text: String(c.count) }),
    ]))
  );
}

function handleBugSubmit(event, ctx) {
  event.preventDefault();
  const form = event.target;
  for (const f of ERR_FIELDS) {
    const node = form.querySelector(`#err-${f}`);
    if (node) { node.textContent = ''; }
  }
  const fd = new FormData(form);
  const res = validateBug(
    Object.fromEntries(ERR_FIELDS.map((f) => [f, fd.get(f)])),
    { lessonIds: ctx.state.lessons.map((l) => l.id), today: getToday() }
  );
  if (!res.ok) {
    for (const [k, msg] of Object.entries(res.errors)) {
      const node = form.querySelector(`#err-${k}`);
      if (node) { node.textContent = msg; }
    }
    return;
  }

  if (editingBugId) {
    const targetId = editingBugId;
    editingBugId = null;
    ctx.setState((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) => (b.id === targetId ? { ...b, ...res.value } : b)),
    }));
  } else {
    const newBug = { id: crypto.randomUUID(), ...res.value };
    ctx.setState((prev) => ({ ...prev, bugs: [...prev.bugs, newBug] }));
  }
  showToast('Đã lưu');
}

function buildBugInputs(lessons, editing) {
  const today = getToday();
  const dateIn = el('input', { id: 'bug-date', name: 'date', type: 'date', class: 'form__input', max: today });
  const titleIn = el('input', { id: 'bug-title', name: 'title', type: 'text', class: 'form__input', maxlength: '120' });
  const msgIn = el('textarea', { id: 'bug-msg', name: 'errorMessage', class: 'form__input mono', maxlength: '2000', rows: '3' });
  const layerSel = el('select', { id: 'bug-layer', name: 'layer', class: 'form__input' }, [
    el('option', { value: '', text: 'Chưa xác định' }),
    ...LAYERS.map((l) => el('option', { value: l.key, text: l.label })),
  ]);
  const lessonSel = el('select', { id: 'bug-lesson', name: 'lessonId', class: 'form__input' }, [
    el('option', { value: '', text: 'Chung' }),
    ...lessons.map((l) => el('option', { value: l.id, text: `${l.id} — ${l.title}` })),
  ]);
  const statusSel = el('select', { id: 'bug-status', name: 'status', class: 'form__input' },
    Object.entries(STATUS_LABELS).map(([k, v]) => el('option', { value: k, text: v })));
  const causeIn = el('textarea', { id: 'bug-cause', name: 'cause', class: 'form__input', maxlength: '1000', rows: '2' });
  const fixIn = el('textarea', { id: 'bug-fix', name: 'fix', class: 'form__input', maxlength: '1000', rows: '2' });

  dateIn.value = editing?.date ?? today;
  titleIn.value = editing?.title ?? '';
  msgIn.value = editing?.errorMessage ?? '';
  layerSel.value = editing?.layer ? String(editing.layer) : '';
  lessonSel.value = editing?.lessonId ?? '';
  statusSel.value = editing?.status ?? 'open';
  causeIn.value = editing?.cause ?? '';
  fixIn.value = editing?.fix ?? '';
  return { dateIn, titleIn, msgIn, layerSel, lessonSel, statusSel, causeIn, fixIn };
}

function buildBugForm(ctx, rerender) {
  const editing = editingBugId ? ctx.state.bugs.find((b) => b.id === editingBugId) : null;
  const f = buildBugInputs(ctx.state.lessons, editing);
  const actions = [el('button', { type: 'submit', class: 'btn btn--primary', text: editing ? 'Cập nhật lỗi' : 'Lưu lỗi' })];
  if (editing) {
    const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy sửa' });
    cancelBtn.addEventListener('click', () => { editingBugId = null; rerender(); });
    actions.push(cancelBtn);
  }
  const form = el('form', { class: 'card form', novalidate: '' }, [
    el('h2', { text: editing ? 'Sửa bản ghi lỗi' : 'Ghi lỗi mới' }),
    el('div', { class: 'form__grid' }, [
      makeField('bug-date', 'Ngày gặp lỗi', f.dateIn, 'err-date'),
      makeField('bug-title', 'Tiêu đề lỗi *', f.titleIn, 'err-title'),
      makeField('bug-layer', 'Tầng chẩn đoán', f.layerSel, 'err-layer'),
      makeField('bug-lesson', 'Bài học', f.lessonSel, 'err-lessonId'),
      makeField('bug-status', 'Trạng thái', f.statusSel, 'err-status'),
    ]),
    makeField('bug-msg', 'Thông báo lỗi (monospace)', f.msgIn, 'err-errorMessage'),
    makeField('bug-cause', 'Nguyên nhân', f.causeIn, 'err-cause'),
    makeField('bug-fix', 'Cách sửa', f.fixIn, 'err-fix'),
    el('div', { class: 'row' }, actions),
  ]);
  form.addEventListener('submit', (e) => handleBugSubmit(e, ctx));
  return form;
}

function buildFilters(rerender) {
  const layerSel = el('select', { id: 'bug-filter-layer', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả tầng' }),
    el('option', { value: 'unknown', text: 'Chưa xác định' }),
    ...LAYERS.map((l) => el('option', { value: l.key, text: l.label })),
  ]);
  layerSel.value = filterLayer;
  layerSel.addEventListener('change', () => { filterLayer = layerSel.value; rerender(); });

  const statusSel = el('select', { id: 'bug-filter-status', class: 'form__input' }, [
    el('option', { value: 'all', text: 'Tất cả trạng thái' }),
    ...Object.entries(STATUS_LABELS).map(([k, v]) => el('option', { value: k, text: v })),
  ]);
  statusSel.value = filterStatus;
  statusSel.addEventListener('change', () => { filterStatus = statusSel.value; rerender(); });

  return el('div', { class: 'toolbar' }, [
    el('div', { class: 'form__field' }, [el('label', { for: 'bug-filter-layer', class: 'form__label', text: 'Lọc theo tầng' }), layerSel]),
    el('div', { class: 'form__field' }, [el('label', { for: 'bug-filter-status', class: 'form__label', text: 'Lọc theo trạng thái' }), statusSel]),
  ]);
}

function openDeleteBugDialog(container, bug, setState) {
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const delBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Xóa' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Xác nhận xóa bản ghi lỗi' }),
    el('p', { text: `Xóa lỗi "${bug.title}"?` }),
    el('div', { class: 'dialog__actions' }, [cancelBtn, delBtn]),
  ]);
  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  delBtn.addEventListener('click', () => {
    close();
    if (editingBugId === bug.id) { editingBugId = null; }
    setState((prev) => ({ ...prev, bugs: prev.bugs.filter((b) => b.id !== bug.id) }));
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function buildBugCard(bug) {
  const statusCls = bug.status === 'resolved' ? 'badge badge--success' : 'badge badge--danger';
  const detailsBody = [
    el('p', { class: 'text-muted', text: `Bài học: ${bug.lessonId ?? 'Chung'}` }),
  ];
  if (bug.errorMessage) { detailsBody.push(el('pre', { class: 'code-block', text: bug.errorMessage })); }
  if (bug.cause) { detailsBody.push(el('p', { text: `Nguyên nhân: ${bug.cause}` })); }
  if (bug.fix) { detailsBody.push(el('p', { text: `Cách sửa: ${bug.fix}` })); }
  detailsBody.push(el('div', { class: 'row' }, [
    el('button', { type: 'button', class: 'btn btn--ghost', 'data-action': 'edit', 'data-id': bug.id, text: 'Sửa' }),
    el('button', { type: 'button', class: 'btn btn--danger', 'data-action': 'delete', 'data-id': bug.id, text: 'Xóa' }),
  ]));

  return el('details', { class: 'card bug-item' }, [
    el('summary', { class: 'bug-item__summary' }, [
      el('span', { class: 'mono', text: bug.date }),
      el('strong', { class: 'bug-item__title', text: bug.title }),
      el('span', { class: 'badge badge--neutral', text: layerText(bug.layer) }),
      el('span', { class: statusCls, text: STATUS_LABELS[bug.status] ?? bug.status }),
    ]),
    el('div', { class: 'bug-item__body' }, detailsBody),
  ]);
}

function buildBugList(container, ctx, rerender) {
  const filtered = ctx.state.bugs.filter((b) => {
    const matchLayer = filterLayer === 'all' || (filterLayer === 'unknown' ? b.layer === null : String(b.layer) === filterLayer);
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    return matchLayer && matchStatus;
  });
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  if (sorted.length === 0) {
    return el('p', { class: 'empty-state', text: 'Chưa ghi lỗi nào — tốt!' });
  }
  const listEl = el('div', { class: 'stack' }, sorted.map(buildBugCard));
  listEl.addEventListener('click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('button[data-action]') : null;
    const bug = btn ? ctx.state.bugs.find((b) => b.id === btn.dataset.id) : null;
    if (!bug) { return; }
    if (btn.dataset.action === 'edit') { editingBugId = bug.id; rerender(); }
    else if (btn.dataset.action === 'delete') { openDeleteBugDialog(container, bug, ctx.setState); }
  });
  return listEl;
}

/**
 * Hiển thị màn hình Sổ lỗi theo chuỗi chẩn đoán 6 tầng theo SPEC F5.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const rerender = () => { clear(container); render(container, ctx); };
  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Sổ lỗi' }),
      el('p', { class: 'text-muted', text: 'Ghi chép lỗi gặp phải theo chuỗi chẩn đoán 6 tầng.' }),
    ]),
    el('div', { class: 'stack' }, [
      buildStatsRow(ctx.state.bugs),
      buildBugForm(ctx, rerender),
      buildFilters(rerender),
      buildBugList(container, ctx, rerender),
    ])
  );
}
