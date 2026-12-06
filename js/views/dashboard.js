import { el } from '../ui/dom.js';

/**
 * Hiển thị khung giữ chỗ cho màn hình Tổng quan (Dashboard).
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung chính của màn hình.
 * @param {Record<string, unknown>} [ctx={}] - Ngữ cảnh ứng dụng (rỗng ở chặng M1).
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const section = el('section', { class: 'view-placeholder' }, [
    el('h1', { class: 'view-placeholder__title', text: 'Tổng quan' }),
    el('p', {
      class: 'view-placeholder__desc',
      text: 'Màn hình này sẽ được xây ở chặng M5',
    }),
  ]);
  container.appendChild(section);
}
