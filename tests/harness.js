// Bộ chạy kiểm thử tối giản trên trình duyệt theo SPEC mục 10

const results = [];

/**
 * So sánh sâu hai giá trị bằng JSON.stringify; ném lỗi nếu khác nhau.
 *
 * @param {unknown} actual - Giá trị thực tế.
 * @param {unknown} expected - Giá trị kỳ vọng.
 * @returns {void} Không trả về giá trị.
 */
export function assertEqual(actual, expected) {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`expected ${expectedJson}, got ${actualJson}`);
  }
}

/**
 * Đăng ký và chạy một ca kiểm thử; bắt mọi lỗi ném ra thành FAIL.
 *
 * @param {string} name - Tên ca kiểm thử.
 * @param {() => void} fn - Hàm chứa các lệnh assert.
 * @returns {void} Không trả về giá trị.
 */
export function test(name, fn) {
  try {
    fn();
    results.push({ ok: true, name, message: `✅ PASS ${name}` });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    results.push({ ok: false, name, message: `❌ FAIL ${name} — ${detail}` });
  }
}

/**
 * In toàn bộ kết quả kiểm thử ra trang HTML và F12 Console.
 *
 * @returns {void} Không trả về giá trị.
 */
export function printSummary() {
  const listEl = document.getElementById('results');
  const summaryEl = document.getElementById('summary');
  let pass = 0;
  let fail = 0;

  for (const item of results) {
    if (item.ok) {
      pass += 1;
    } else {
      fail += 1;
    }
    console.log(item.message);
    if (listEl) {
      const li = document.createElement('li');
      li.textContent = item.message;
      li.style.padding = '4px 0';
      listEl.appendChild(li);
    }
  }

  const totalText = `Tổng: ${pass} pass / ${fail} fail`;
  console.log(totalText);
  if (summaryEl) {
    summaryEl.textContent = totalText;
  }
}
