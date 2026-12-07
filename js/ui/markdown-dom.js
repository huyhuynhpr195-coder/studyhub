// Dựng cây DOM an toàn từ kết quả parseMarkdown bằng el() và textContent theo SPEC F9, R8, S1

import { el } from './dom.js';

/**
 * Chuyển danh sách token inline thành mảng nút DOM hoặc chuỗi văn bản an toàn.
 * Liên kết nội bộ dạng #... dùng <button type="button"> để không kích hoạt router hashchange.
 *
 * @param {Array<object>} tokens - Mảng token từ parseInline.
 * @param {{ onAnchorClick?: (targetId: string) => void }} [options={}] - Tùy chọn cuộn nội bộ.
 * @returns {Array<Node | string>} Danh sách nút con truyền vào el().
 */
export function renderInlineNodes(tokens, options = {}) {
  const { onAnchorClick } = options;
  const nodes = [];
  for (const tok of tokens ?? []) {
    if (tok.type === 'text') {
      nodes.push(tok.text);
    } else if (tok.type === 'code') {
      nodes.push(el('code', { class: 'md-inline-code', text: tok.text }));
    } else if (tok.type === 'bold') {
      nodes.push(el('strong', {}, renderInlineNodes(tok.children, options)));
    } else if (tok.type === 'italic') {
      nodes.push(el('em', {}, renderInlineNodes(tok.children, options)));
    } else if (tok.type === 'anchor') {
      const btn = el('button', { type: 'button', class: 'md-anchor-btn' }, renderInlineNodes(tok.children, options));
      btn.addEventListener('click', () => onAnchorClick?.(tok.target));
      nodes.push(btn);
    } else if (tok.type === 'link') {
      const isExternal = /^https?:\/\//i.test(tok.href);
      const props = isExternal
        ? { class: 'md-link', href: tok.href, target: '_blank', rel: 'noopener noreferrer' }
        : { class: 'md-link', href: tok.href };
      nodes.push(el('a', props, renderInlineNodes(tok.children, options)));
    }
  }
  return nodes;
}

/**
 * Dựng khung Mục lục tự động từ danh sách tiêu đề cấp 2 bằng các nút cuộn mượt.
 *
 * @param {Array<{ id: string, text: string }>} toc - Danh sách mục lục từ parseMarkdown.
 * @param {(targetId: string) => void} onSelect - Hàm xử lý khi bấm một mục trong mục lục.
 * @returns {HTMLElement | null} Phần tử nav mục lục hoặc null nếu không có tiêu đề cấp 2.
 */
export function renderToc(toc, onSelect) {
  if (!Array.isArray(toc) || toc.length === 0) {
    return null;
  }
  const items = toc.map((entry) => {
    const btn = el('button', { type: 'button', class: 'lesson-toc__btn', text: entry.text });
    btn.addEventListener('click', () => onSelect?.(entry.id));
    return el('li', {}, [btn]);
  });
  return el('nav', { class: 'card lesson-toc', 'aria-label': 'Mục lục bài học' }, [
    el('h2', { class: 'lesson-toc__title', text: 'Mục lục bài học' }),
    el('ul', { class: 'lesson-toc__list' }, items),
  ]);
}

function buildTableElement(block, inlineOpts) {
  const headRow = el('tr', {}, block.headers.map((cell) =>
    el('th', {}, renderInlineNodes(cell.inlines, inlineOpts))
  ));
  const bodyRows = block.rows.map((row) =>
    el('tr', {}, row.map((cell) => el('td', {}, renderInlineNodes(cell.inlines, inlineOpts))))
  );
  return el('div', { class: 'table-wrap md-table-wrap' }, [
    el('table', { class: 'table md-table' }, [
      el('thead', {}, [headRow]),
      el('tbody', {}, bodyRows),
    ]),
  ]);
}

function buildListElement(block, inlineOpts) {
  const isOrdered = block.type === 'ol';
  const props = isOrdered && block.start > 1
    ? { class: 'md-list', start: String(block.start) }
    : { class: 'md-list' };
  const liNodes = block.items.map((item) => {
    const children = [...renderInlineNodes(item.inlines, inlineOpts)];
    if (item.subItems?.length > 0) {
      const subLis = item.subItems.map((sub) => el('li', {}, renderInlineNodes(sub.inlines, inlineOpts)));
      children.push(el('ul', { class: 'md-list__sub' }, subLis));
    }
    return el('li', {}, children);
  });
  return el(isOrdered ? 'ol' : 'ul', props, liNodes);
}

function buildChecklistElement(block, stateRef, options) {
  const { checkedSet, onToggleCheck, inlineOpts } = options;
  const rows = block.items.map((item) => {
    const inputId = `lesson-check-${stateRef.index}`;
    stateRef.index += 1;
    const key = item.text.trim();
    const checkbox = el('input', { type: 'checkbox', id: inputId, class: 'md-checklist__input' });
    checkbox.checked = checkedSet ? checkedSet.has(key) : Boolean(item.checked);
    checkbox.addEventListener('change', () => onToggleCheck?.(key, checkbox.checked, inputId));
    return el('li', { class: 'md-checklist__item' }, [
      checkbox,
      el('label', { for: inputId, class: 'md-checklist__label' }, renderInlineNodes(item.inlines, inlineOpts)),
    ]);
  });
  return el('ul', { class: 'md-checklist' }, rows);
}

/**
 * Dựng toàn bộ danh sách khối Markdown thành phần tử bài đọc an toàn bằng nút DOM thuần.
 *
 * @param {Array<object>} blocks - Danh sách khối cấu trúc từ parseMarkdown.
 * @param {{
 *   checkedItems?: string[],
 *   onToggleCheck?: (itemText: string, checked: boolean, inputId: string) => void,
 *   onAnchorClick?: (targetId: string) => void
 * }} [options={}] - Trạng thái checklist và các callback tương tác.
 * @returns {HTMLElement} Phần tử chứa toàn bộ nội dung bài học.
 */
export function renderMarkdownBlocks(blocks, options = {}) {
  const { checkedItems, onToggleCheck, onAnchorClick } = options;
  const checkedSet = Array.isArray(checkedItems) ? new Set(checkedItems) : null;
  const inlineOpts = { onAnchorClick };
  const checkCounter = { index: 0 };
  const root = el('div', { class: 'card md-content' });

  for (const block of blocks ?? []) {
    if (block.type === 'heading') {
      const level = Math.min(Math.max(block.level, 1), 6);
      root.appendChild(el(`h${level}`, {
        class: `md-heading md-heading--h${level}`,
        'data-anchor': block.id,
      }, renderInlineNodes(block.inlines, inlineOpts)));
    } else if (block.type === 'paragraph') {
      root.appendChild(el('p', { class: 'md-p' }, renderInlineNodes(block.inlines, inlineOpts)));
    } else if (block.type === 'hr') {
      root.appendChild(el('hr', { class: 'md-hr' }));
    } else if (block.type === 'code') {
      root.appendChild(el('pre', { class: 'code-block md-pre' }, [el('code', { text: block.code })]));
    } else if (block.type === 'blockquote') {
      root.appendChild(el('blockquote', { class: 'md-quote' }, renderInlineNodes(block.inlines, inlineOpts)));
    } else if (block.type === 'table') {
      root.appendChild(buildTableElement(block, inlineOpts));
    } else if (block.type === 'ul' || block.type === 'ol') {
      root.appendChild(buildListElement(block, inlineOpts));
    } else if (block.type === 'checklist') {
      root.appendChild(buildChecklistElement(block, checkCounter, { checkedSet, onToggleCheck, inlineOpts }));
    }
  }
  return root;
}
