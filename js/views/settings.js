// Màn hình Cài đặt, sao lưu, khôi phục và tóm tắt tiến độ theo SPEC F7

import { el, clear } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday, formatDateTimeVN } from '../core/dates.js';
import { createSeedState } from '../core/seed.js';
import { validateWeeklyGoal } from '../core/validate.js';
import { isValidState } from '../core/storage.js';
import { buildSummary } from '../core/summary.js';

function buildGoalSection(ctx) {
  const goalIn = el('input', {
    id: 'weekly-goal', name: 'weeklyGoalHours', type: 'number',
    class: 'form__input form__input--compact', min: '1', max: '60', step: '1',
  });
  goalIn.value = String(ctx.state.settings.weeklyGoalHours);
  const errEl = el('p', { id: 'err-weeklyGoalHours', class: 'form__error', 'aria-live': 'polite' });

  const form = el('form', { class: 'card form', novalidate: '' }, [
    el('h2', { text: 'Mục tiêu giờ học mỗi tuần' }),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'weekly-goal', class: 'form__label', text: 'Số giờ/tuần (1–60)' }),
      el('div', { class: 'row' }, [
        goalIn,
        el('button', { type: 'submit', class: 'btn btn--primary', text: 'Lưu' }),
      ]),
      errEl,
    ]),
  ]);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errEl.textContent = '';
    const res = validateWeeklyGoal(goalIn.value);
    if (!res.ok) {
      errEl.textContent = res.errors.weeklyGoalHours;
      return;
    }
    ctx.setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, weeklyGoalHours: res.value.weeklyGoalHours },
    }));
    showToast('Đã lưu');
  });
  return form;
}

function buildSummarySection(state) {
  const fallbackHost = el('div', { id: 'summary-fallback' });
  const copyBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Sao chép tóm tắt' });

  copyBtn.addEventListener('click', async () => {
    const text = buildSummary(state, getToday());
    clear(fallbackHost);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép tóm tắt');
    } catch {
      const ta = el('textarea', {
        id: 'summary-output', class: 'form__input mono', rows: '12', readonly: '',
      });
      ta.value = text;
      fallbackHost.append(
        el('label', { for: 'summary-output', class: 'form__label', text: 'Không tự sao chép được — hãy chọn và chép thủ công:' }),
        ta
      );
    }
  });

  return el('section', { class: 'card stack' }, [
    el('h2', { text: 'Tóm tắt tiến độ' }),
    el('p', { class: 'text-muted', text: 'Tạo báo cáo ngắn để gửi mentor hoặc lưu nhật ký hàng tuần.' }),
    el('div', { class: 'row' }, [copyBtn]),
    fallbackHost,
  ]);
}

function openImportDialog(container, parsed, setState) {
  const cancelBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Hủy' });
  const replaceBtn = el('button', { type: 'button', class: 'btn btn--danger', text: 'Thay thế' });
  const countsText = `${parsed.sessions.length} buổi học, ${parsed.cards.length} thẻ, ${parsed.bugs.length} lỗi, ${parsed.questions.length} câu hỏi`;

  const dialog = el('dialog', { class: 'dialog' }, [
    el('h2', { class: 'dialog__title', text: 'Xác nhận nhập sao lưu' }),
    el('p', { text: `Bản sao lưu gồm: ${countsText}. Thao tác này sẽ thay thế toàn bộ dữ liệu hiện tại.` }),
    el('div', { class: 'dialog__actions' }, [cancelBtn, replaceBtn]),
  ]);
  const close = () => { dialog.close(); dialog.remove(); };
  cancelBtn.addEventListener('click', close);
  replaceBtn.addEventListener('click', () => {
    close();
    setState(() => parsed);
    showToast('Đã lưu');
  });
  container.appendChild(dialog);
  dialog.showModal();
}

function triggerBackupDownload(state) {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = el('a', { href: url, download: `studyhub-backup-${getToday()}.json` });
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildBackupSection(container, ctx) {
  const exportBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Xuất sao lưu (.json)' });
  exportBtn.addEventListener('click', () => triggerBackupDownload(ctx.state));

  const fileIn = el('input', {
    id: 'import-backup', type: 'file', accept: '.json,application/json', class: 'form__input',
  });
  const errEl = el('p', { id: 'err-import', class: 'form__error', 'aria-live': 'polite' });
  fileIn.addEventListener('change', async () => {
    errEl.textContent = '';
    const file = fileIn.files?.[0];
    if (!file) { return; }
    try {
      const parsed = JSON.parse(await file.text());
      if (!isValidState(parsed)) { errEl.textContent = 'File sao lưu không hợp lệ'; }
      else { openImportDialog(container, parsed, ctx.setState); }
    } catch {
      errEl.textContent = 'File sao lưu không hợp lệ';
    }
    fileIn.value = '';
  });

  return el('section', { class: 'card stack' }, [
    el('h2', { text: 'Sao lưu & khôi phục' }),
    el('div', { class: 'row' }, [exportBtn]),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'import-backup', class: 'form__label', text: 'Nhập sao lưu (.json)' }),
      fileIn,
      errEl,
    ]),
  ]);
}

function buildDangerSection(setState) {
  const confirmIn = el('input', {
    id: 'confirm-reset', type: 'text', class: 'form__input form__input--compact', placeholder: 'Gõ XOA',
  });
  const resetBtn = el('button', {
    type: 'button', class: 'btn btn--danger', disabled: '', text: 'Xóa toàn bộ dữ liệu',
  });

  confirmIn.addEventListener('input', () => {
    resetBtn.disabled = confirmIn.value !== 'XOA';
  });
  resetBtn.addEventListener('click', () => {
    if (confirmIn.value !== 'XOA') { return; }
    setState(() => createSeedState(new Date().toISOString(), getToday()));
    showToast('Đã lưu');
  });

  return el('section', { class: 'card danger-zone stack' }, [
    el('h2', { text: 'Xóa toàn bộ dữ liệu' }),
    el('p', { class: 'text-muted', text: 'Khởi tạo lại ứng dụng về dữ liệu mẫu ban đầu. Không thể hoàn tác nếu chưa sao lưu.' }),
    el('div', { class: 'form__field' }, [
      el('label', { for: 'confirm-reset', class: 'form__label', text: 'Gõ đúng chữ XOA để bật nút xóa' }),
      el('div', { class: 'row' }, [confirmIn, resetBtn]),
    ]),
  ]);
}

/**
 * Hiển thị màn hình Cài đặt, sao lưu, khôi phục và tóm tắt tiến độ theo SPEC F7.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const lastSaved = formatDateTimeVN(ctx.state.updatedAt);

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Cài đặt' }),
      el('p', { class: 'text-muted', text: `Lưu lần cuối: ${lastSaved}` }),
    ]),
    el('div', { class: 'stack' }, [
      buildGoalSection(ctx),
      buildSummarySection(ctx.state),
      buildBackupSection(container, ctx),
      buildDangerSection(ctx.setState),
    ])
  );
}
