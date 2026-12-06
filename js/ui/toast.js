// Hiển thị banner cảnh báo cố định và toast thông báo ngắn theo SPEC R8, R9.3

import { el, clear } from './dom.js';

let toastTimerId = null;

/**
 * Hiện một banner thông báo cố định trong #banner-region kèm nút Đóng.
 *
 * @param {string} message - Nội dung cảnh báo cần hiển thị.
 * @returns {void} Không trả về giá trị.
 */
export function showBanner(message) {
  const region = document.getElementById('banner-region');
  if (!region) {
    return;
  }

  clear(region);
  const closeBtn = el('button', {
    type: 'button',
    class: 'btn btn--ghost banner__close',
    text: 'Đóng',
  });
  closeBtn.addEventListener('click', () => {
    clear(region);
  });

  const banner = el('div', { class: 'banner', role: 'alert' }, [
    el('p', { class: 'banner__text', text: message }),
    closeBtn,
  ]);
  region.appendChild(banner);
}

/**
 * Hiện thông báo ngắn trong #toast-region trong 3000 ms theo SPEC R9.3.
 *
 * @param {string} message - Nội dung thông báo cần hiển thị.
 * @returns {void} Không trả về giá trị.
 */
export function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) {
    return;
  }

  if (toastTimerId !== null) {
    clearTimeout(toastTimerId);
    toastTimerId = null;
  }

  clear(region);
  region.appendChild(el('div', { class: 'toast', text: message }));
  toastTimerId = setTimeout(() => {
    clear(region);
    toastTimerId = null;
  }, 3000);
}
