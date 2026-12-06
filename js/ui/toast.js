// Hiển thị banner cảnh báo cố định theo SPEC R8

import { el, clear } from './dom.js';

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
