// Quản lý state trong RAM và đồng bộ xuống localStorage theo SPEC mục 4

import { loadState, saveState } from './core/storage.js';
import { showBanner } from './ui/toast.js';

const SAVE_ERROR_MSG = 'Không lưu được dữ liệu. Hãy xuất bản sao lưu ngay.';

let currentState = null;
let listener = null;

/**
 * Khởi tạo store bằng cách tải state từ localStorage.
 *
 * @returns {{ recovered: boolean }} Cờ báo có khôi phục từ dữ liệu hỏng hay không.
 */
export function initStore() {
  const result = loadState();
  currentState = result.state;
  return { recovered: result.recovered };
}

/**
 * Lấy đối tượng AppState hiện tại trong RAM.
 *
 * @returns {object | null} Trạng thái ứng dụng hiện tại.
 */
export function getState() {
  return currentState;
}

/**
 * Cập nhật state bằng hàm thuần updater, lưu xuống localStorage và thông báo render lại.
 *
 * @param {(prevState: object) => object} updater - Hàm nhận state cũ và trả về state mới.
 * @returns {void} Không trả về giá trị.
 */
export function setState(updater) {
  const updated = updater(currentState);
  const nextState = { ...updated, updatedAt: new Date().toISOString() };
  currentState = nextState;

  const { ok } = saveState(nextState);
  if (!ok) {
    showBanner(SAVE_ERROR_MSG);
  }
  if (typeof listener === 'function') {
    listener();
  }
}

/**
 * Đăng ký hàm lắng nghe để render lại màn hình hiện tại mỗi khi state thay đổi.
 *
 * @param {() => void} fn - Hàm gọi lại sau mỗi lần setState.
 * @returns {void} Không trả về giá trị.
 */
export function onChange(fn) {
  listener = fn;
}
