// Màn hình Flashcard Leitner 5 hộp theo SPEC F4

import { el, clear } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday } from '../core/dates.js';
import { validateCard } from '../core/validate.js';
import { dueQueue, reviewCard } from '../core/leitner.js';

const TAG_LABELS = {
  html: 'HTML', css: 'CSS', js: 'JavaScript', git: 'Git', cli: 'Dòng lệnh', system: 'Hệ thống', other: 'Khác',
};
const ERR_FIELDS = ['front', 'back', 'etymology', 'example', 'tag', 'lessonId'];

let activeTab = 'review';
let isFlipped = false;
let editingId = null;
let searchQuery = '';
let activeKeyHandler = null;

function detachShortcuts() {
  if (activeKeyHandler) {
    window.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }
}

function attachShortcuts(onFlip, onRate) {
  detachShortcuts();
  activeKeyHandler = (event) => {
    if (window.location.hash !== '#/cards' || activeTab !== 'review') { return; }
    const tag = event.target instanceof HTMLElement ? event.target.tagName : '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.querySelector('dialog[open]')) { return; }
    if (event.code === 'Space' && !isFlipped) { event.preventDefault(); onFlip(); }
    else if (isFlipped && event.key === '1') { onRate('forget'); }
    else if (isFlipped && event.key === '2') { onRate('remember'); }
  };
  window.addEventListener('keydown', activeKeyHandler);
}

function buildCardBack(card) {
  const parts = [el('p', { class: 'flashcard__back', text: card.back })];
  if (card.etymology) { parts.push(el('p', { class: 'text-muted', text: `Từ nguyên: ${card.etymology}` })); }
  if (card.example) { parts.push(el('p', { class: 'mono', text: `Ví dụ: ${card.example}` })); }
  return parts;
}

function buildReviewPanel(ctx, rerender) {
  const today = getToday();
  const queue = dueQueue(ctx.state.cards, today);
  if (queue.length === 0) {
    detachShortcuts();
    return el('div', { class: 'card empty-state', role: 'tabpanel' }, [el('p', { text: 'Hôm nay bạn đã ôn xong.' })]);
  }
  const card = queue[0];
  const doFlip = () => { isFlipped = true; rerender(); };
  const doRate = (rating) => {
    isFlipped = false;
    ctx.setState((prev) => ({
      ...prev,
      cards: prev.cards.map((item) => (item.id === card.id ? reviewCard(item, rating, today) : item)),
    }));
    showToast('Đã lưu');
  };
  attachShortcuts(doFlip, doRate);

  const flipBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Lật thẻ (Space)' });
  flipBtn.addEventListener('click', doFlip);
  const forgetBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Chưa nhớ (1)' });
  forgetBtn.addEventListener('click', () => doRate('forget'));
  const rememberBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Nhớ (2)' });
  rememberBtn.addEventListener('click', () => doRate('remember'));

  return el('div', { class: 'card flashcard', role: 'tabpanel' }, [
    el('div', { class: 'row' }, [
      el('span', { class: 'badge badge--neutral', text: `Còn ${queue.length} thẻ cần ôn` }),
      el('span', { class: 'badge badge--neutral', text: TAG_LABELS[card.tag] ?? card.tag }),
      el('span', { class: 'badge badge--neutral', text: `Hộp ${card.box}` }),
    ]),
    el('p', { class: 'flashcard__front', text: card.front }),
    ...(isFlipped ? buildCardBack(card) : []),
    el('div', { class: 'row' }, isFlipped ? [forgetBtn, rememberBtn] : [flipBtn]),
  ]);
}

function makeField(id, label, inputEl, errId) {
  return el('div', { class: 'form__field' }, [
    el('label', { for: id, class: 'form__label', text: label }),
    inputEl,
    el('p', { id: errId, class: 'form__error', 'aria-live': 'polite' }),
  ]);
}

function handleCardSubmit(event, ctx) {
  event.preventDefault();
  const form = event.target;
  for (const f of ERR_FIELDS) {
    const node = form.querySelector(`#err-${f}`);
    if (node) { node.textContent = ''; }
  }
  const fd = new FormData(form);
  const res = validateCard(
    Object.fromEntries(ERR_FIELDS.map((f) => [f, fd.get(f)])),
    { lessonIds: ctx.state.lessons.map((l) => l.id) }
  );
  if (!res.ok) {
    for (const [k, msg] of Object.entries(res.errors)) {
      const node = form.querySelector(`#err-${k}`);
      if (node) { node.textContent = msg; }
    }
    return;
  }

  const today = getToday();
  if (editingId) {
    const targetId = editingId;
    editingId = null;
    ctx.setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === targetId ? { ...c, ...res.value } : c)),
    }));
  } else {
    const newCard = {
      id: crypto.randomUUID(), ...res.value, box: 1, dueDate: today,
      createdAt: new Date().toISOString(), lastReviewedAt: null,
    };
    ctx.setState((prev) => ({ ...prev, cards: [...prev.cards, newCard] }));
  }
  showToast('Đã lưu');
}

function buildCardInputs(lessons, editing) {
  const frontIn = el('input', { id: 'card-front', name: 'front', type: 'text', class: 'form__input', maxlength: '200' });
  const backIn = el('textarea', { id: 'card-back', name: 'back', class: 'form__input', maxlength: '1000', rows: '2' });
  const etymIn = el('input', { id: 'card-etym', name: 'etymology', type: 'text', class: 'form__input', maxlength: '300' });
  const exIn = el('textarea', { id: 'card-example', name: 'example', class: 'form__input', maxlength: '500', rows: '2' });
  const tagSel = el('select', { id: 'card-tag', name: 'tag', class: 'form__input' },
    Object.entries(TAG_LABELS).map(([k, v]) => el('option', { value: k, text: v })));
  const lessonSel = el('select', { id: 'card-lesson', name: 'lessonId', class: 'form__input' }, [
    el('option', { value: '', text: 'Chung' }),
    ...lessons.map((l) => el('option', { value: l.id, text: `${l.id} — ${l.title}` })),
  ]);
  frontIn.value = editing?.front ?? '';
  backIn.value = editing?.back ?? '';
  etymIn.value = editing?.etymology ?? '';
  exIn.value = editing?.example ?? '';
  tagSel.value = editing?.tag ?? 'other';
  lessonSel.value = editing?.lessonId ?? '';
  return { frontIn, backIn, etymIn, exIn, tagSel, lessonSel };
}

function buildCardForm(ctx, rerender) {
  const editing = editingId ? ctx.state.cards.find((c) => c.id === editingId) : null;
  const { frontIn, backIn, etymIn, exIn, tagSel, lessonSel } = buildCardInputs(ctx.state.lessons, editing);
  const actions = [el('button', { type: 'submit', class: 'btn btn--primary', text: editing ? 'Cập nhật thẻ' : 'Thêm thẻ' })];
  if (editing) {
    const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy sửa' });
    cancelBtn.addEventListener('click', () => { editingId = null; rerender(); });
    actions.push(cancelBtn);
  }
  const form = el('form', { class: 'card form', novalidate: '' }, [
    el('h2', { text: editing ? 'Sửa thẻ' : 'Thêm thẻ mới' }),
    el('div', { class: 'form__grid' }, [
      makeField('card-front', 'Mặt trước *', frontIn, 'err-front'),
      makeField('card-tag', 'Tag', tagSel, 'err-tag'),
      makeField('card-lesson', 'Bài học', lessonSel, 'err-lessonId'),
      makeField('card-etym', 'Từ nguyên (tùy chọn)', etymIn, 'err-etymology'),
    ]),
    makeField('card-back', 'Mặt sau *', backIn, 'err-back'),
    makeField('card-example', 'Ví dụ (tùy chọn)', exIn, 'err-example'),
    el('div', { class: 'row' }, actions),
  ]);
  form.addEventListener('submit', (e) => handleCardSubmit(e, ctx));
  return form;
}

function openDeleteCardDialog(container, card, setState) {
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const delBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Xóa' });
  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Xác nhận xóa thẻ' }),
    el('p', { text: `Xóa thẻ "${card.front}"?` }),
    el('div', { class: 'dialog__actions' }, [cancelBtn, delBtn]),
  ]);
  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  delBtn.addEventListener('click', () => {
    close();
    if (editingId === card.id) { editingId = null; }
    setState((prev) => ({ ...prev, cards: prev.cards.filter((c) => c.id !== card.id) }));
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function renderCardTable(tableHost, container, ctx, rerender) {
  clear(tableHost);
  const q = searchQuery.trim().toLowerCase();
  const list = ctx.state.cards.filter(
    (c) => q === '' || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q)
  );
  if (list.length === 0) {
    tableHost.appendChild(el('p', { class: 'empty-state', text: 'Chưa có thẻ nào.' }));
    return;
  }
  const tbody = el('tbody', {}, list.map((c) => el('tr', {}, [
    el('td', { text: c.front }),
    el('td', { text: TAG_LABELS[c.tag] ?? c.tag }),
    el('td', { text: String(c.box) }),
    el('td', { class: 'mono', text: c.dueDate }),
    el('td', {}, [el('button', { type: 'button', class: 'btn btn--ghost', 'data-action': 'edit', 'data-id': c.id, text: 'Sửa' })]),
    el('td', {}, [el('button', { type: 'button', class: 'btn btn--danger', 'data-action': 'delete', 'data-id': c.id, text: 'Xóa' })]),
  ])));
  tbody.addEventListener('click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('button[data-action]') : null;
    const card = btn ? ctx.state.cards.find((c) => c.id === btn.dataset.id) : null;
    if (!card) { return; }
    if (btn.dataset.action === 'edit') { editingId = card.id; rerender(); }
    else if (btn.dataset.action === 'delete') { openDeleteCardDialog(container, card, ctx.setState); }
  });
  const headers = ['Mặt trước', 'Tag', 'Hộp', 'Ngày ôn kế tiếp', 'Sửa', 'Xóa'].map((h) => el('th', { text: h }));
  tableHost.appendChild(el('div', { class: 'card table-wrap' }, [
    el('table', { class: 'table' }, [el('thead', {}, [el('tr', {}, headers)]), tbody]),
  ]));
}

function buildManagePanel(container, ctx, rerender) {
  detachShortcuts();
  const tableHost = el('div');
  const searchIn = el('input', {
    id: 'card-search', type: 'search', class: 'form__input', placeholder: 'Tìm theo mặt trước hoặc mặt sau...',
  });
  searchIn.value = searchQuery;
  searchIn.addEventListener('input', () => { searchQuery = searchIn.value; renderCardTable(tableHost, container, ctx, rerender); });
  renderCardTable(tableHost, container, ctx, rerender);
  return el('div', { class: 'stack', role: 'tabpanel' }, [
    buildCardForm(ctx, rerender),
    el('div', { class: 'toolbar' }, [
      el('div', { class: 'form__field' }, [el('label', { for: 'card-search', class: 'form__label', text: 'Tìm kiếm thẻ' }), searchIn]),
    ]),
    tableHost,
  ]);
}

/**
 * Hiển thị màn hình Flashcard gồm tab Ôn hôm nay và tab Quản lý thẻ theo SPEC F4.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const rerender = () => { clear(container); render(container, ctx); };
  const tabReview = el('button', {
    type: 'button', role: 'tab', class: 'tab', 'aria-selected': String(activeTab === 'review'), text: 'Ôn hôm nay',
  });
  tabReview.addEventListener('click', () => { activeTab = 'review'; isFlipped = false; rerender(); });
  const tabManage = el('button', {
    type: 'button', role: 'tab', class: 'tab', 'aria-selected': String(activeTab === 'manage'), text: 'Quản lý thẻ',
  });
  tabManage.addEventListener('click', () => { activeTab = 'manage'; rerender(); });

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Flashcard' }),
      el('p', { class: 'text-muted', text: 'Ôn tập thuật ngữ theo hệ thống Leitner 5 hộp.' }),
    ]),
    el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Chế độ Flashcard' }, [tabReview, tabManage]),
    activeTab === 'review' ? buildReviewPanel(ctx, rerender) : buildManagePanel(container, ctx, rerender)
  );
}
