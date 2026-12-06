/**
 * Tạo phần tử DOM an toàn với thuộc tính và danh sách nút con.
 * Quy ước SPEC R8: props.class gán className, props.text gán textContent,
 * các khóa khác dùng setAttribute; phần tử con kiểu chuỗi dùng createTextNode.
 *
 * @param {string} tag - Tên thẻ HTML cần tạo (ví dụ: 'div', 'h1', 'p').
 * @param {Record<string, unknown>} [props={}] - Các thuộc tính cần gắn cho phần tử.
 * @param {Array<Node | string | number | null | undefined>} [children=[]] - Danh sách nút con.
 * @returns {HTMLElement} Phần tử DOM vừa được tạo.
 */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined) {
      continue;
    }
    if (key === 'class') {
      node.className = String(value);
    } else if (key === 'text') {
      node.textContent = String(value);
    } else {
      node.setAttribute(key, String(value));
    }
  }

  for (const child of children ?? []) {
    if (child === null || child === undefined) {
      continue;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }

  return node;
}

/**
 * Xóa toàn bộ các nút con bên trong một nút DOM.
 *
 * @param {Element} node - Phần tử DOM cần làm rỗng nội dung.
 * @returns {void} Không trả về giá trị.
 */
export function clear(node) {
  node.replaceChildren();
}
