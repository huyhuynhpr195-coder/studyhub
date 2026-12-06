// Tiện ích xử lý ngày giờ địa phương theo SPEC R1

function pad2(num) {
  return String(num).padStart(2, '0');
}

function parseYmd(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Chuyển đổi đối tượng Date sang chuỗi ngày lịch "YYYY-MM-DD" theo giờ máy địa phương.
 *
 * @param {Date} date - Đối tượng Date cần định dạng.
 * @returns {string} Chuỗi ngày dạng "YYYY-MM-DD".
 */
export function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Lấy ngày hôm nay dạng "YYYY-MM-DD" theo giờ máy địa phương.
 *
 * @returns {string} Ngày hiện tại dạng "YYYY-MM-DD".
 */
export function getToday() {
  return toLocalDateString(new Date());
}

/**
 * Cộng (hoặc trừ) số ngày vào một chuỗi ngày "YYYY-MM-DD".
 *
 * @param {string} ymd - Chuỗi ngày gốc dạng "YYYY-MM-DD".
 * @param {number} n - Số ngày cần cộng (có thể âm).
 * @returns {string} Chuỗi ngày kết quả dạng "YYYY-MM-DD".
 */
export function addDays(ymd, n) {
  const date = parseYmd(ymd);
  date.setDate(date.getDate() + n);
  return toLocalDateString(date);
}

/**
 * Tìm ngày Thứ Hai đầu tuần (tuần bắt đầu từ Thứ Hai) của một ngày cho trước.
 *
 * @param {string} ymd - Chuỗi ngày dạng "YYYY-MM-DD".
 * @returns {string} Chuỗi ngày Thứ Hai cùng tuần dạng "YYYY-MM-DD".
 */
export function startOfWeek(ymd) {
  const date = parseYmd(ymd);
  const dayOfWeek = date.getDay();
  // getDay(): 0 là Chủ Nhật -> lùi 6 ngày; Thứ Hai (1) -> lùi 0 ngày
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addDays(ymd, diff);
}

/**
 * Định dạng chuỗi thời gian ISO 8601 sang "dd/mm/yyyy HH:mm" theo giờ địa phương.
 *
 * @param {string} iso - Chuỗi thời gian ISO 8601.
 * @returns {string} Chuỗi thời gian định dạng Việt Nam "dd/mm/yyyy HH:mm".
 */
export function formatDateTimeVN(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}
