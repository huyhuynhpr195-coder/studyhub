// Bộ kiểm thử đơn vị T20–T25 cho route.js và markdown.js theo SPEC mục 10

import { test, assertEqual, printSummary } from './harness.js';
import { parseLessonHash, lessonDocPath } from '../js/core/route.js';
import { parseInline, parseMarkdown } from '../js/core/markdown.js';

test('T20 lessonDocPath trả đường dẫn đúng cho bài hợp lệ và chặn Path Traversal', () => {
  assertEqual(lessonDocPath('1.1'), './docs/lessons/1.1.md');
  assertEqual(lessonDocPath('6A.1'), './docs/lessons/6A.1.md');
  assertEqual(lessonDocPath('9.9'), null);
  assertEqual(lessonDocPath(''), null);
  assertEqual(lessonDocPath('../x'), null);
  assertEqual(lessonDocPath('../../index'), null);
});

test('T21 parseLessonHash trích mã bài từ #/lesson/<id> và loại hash sai', () => {
  assertEqual(parseLessonHash('#/lesson/2.5'), '2.5');
  assertEqual(parseLessonHash('#/lesson/6A.1'), '6A.1');
  assertEqual(parseLessonHash('#/lesson/'), null);
  assertEqual(parseLessonHash('#/lessonx'), null);
});

test('T22 parseMarkdown giữ rào 4 dấu huyền chứa rào 3 dấu huyền làm 1 khối code duy nhất', () => {
  const sample = [
    '## Mục ngoài',
    '````markdown',
    '## Tiêu đề bên trong mẫu',
    '```text',
    'Sơ đồ ASCII',
    '```',
    '````',
  ].join('\n');
  const { blocks, toc } = parseMarkdown(sample);
  const codeBlocks = blocks.filter((b) => b.type === 'code');
  assertEqual(codeBlocks.length, 1);
  assertEqual(codeBlocks[0].code.includes('```text'), true);
  assertEqual(toc, [{ id: 'muc-ngoai', text: 'Mục ngoài' }]);
});

test('T23 parseMarkdown xử lý ký tự \\| trong bảng và chuẩn hóa số cột mọi dòng bằng nhau', () => {
  const md = [
    '| Cột 1 | Cột 2 | Cột 3 |',
    '| :--- | :--- | :--- |',
    '| A \\| B | C | D |',
    '| Thiếu ô |',
  ].join('\n');
  const { blocks } = parseMarkdown(md);
  const tbl = blocks[0];
  assertEqual(tbl.type, 'table');
  assertEqual(tbl.headers.length, 3);
  assertEqual(tbl.rows[0][0].text, 'A | B');
  assertEqual(tbl.rows.every((row) => row.length === tbl.headers.length), true);
});

test('T24 parseInline lọc javascript:, giữ https:// và ./, đổi link bài học .md hợp lệ', () => {
  assertEqual(parseInline('[Bấm](javascript:alert(1))'), [{ type: 'text', text: 'Bấm' }]);

  const ext = parseInline('[MDN](https://developer.mozilla.org)');
  assertEqual(ext[0].type, 'link');
  assertEqual(ext[0].href, 'https://developer.mozilla.org');

  const rel = parseInline('[Ảnh](./assets/demo.png)');
  assertEqual(rel[0].type, 'link');
  assertEqual(rel[0].href, './assets/demo.png');

  const l1 = parseInline('[Bài 1.2](./1.2.md)');
  const l2 = parseInline('[Bài 1.2](1.2.md)');
  assertEqual(l1[0].href, '#/lesson/1.2');
  assertEqual(l2[0].href, '#/lesson/1.2');

  assertEqual(parseInline('[Khác](./SAVE_POINT.md)'), [{ type: 'text', text: 'Khác' }]);
  assertEqual(parseInline('[Sai](9.9.md)'), [{ type: 'text', text: 'Sai' }]);

  const anc = parseInline('[Mục 1](#muc-1)');
  assertEqual(anc[0].type, 'anchor');
  assertEqual(anc[0].target, 'muc-1');
});

test('T25 parseMarkdown phân tích checklist ra đúng số mục và trạng thái checked', () => {
  const { blocks } = parseMarkdown('- [ ] A\n- [x] B');
  assertEqual(blocks.length, 1);
  assertEqual(blocks[0].type, 'checklist');
  assertEqual(blocks[0].items.length, 2);
  assertEqual(blocks[0].items[0].checked, false);
  assertEqual(blocks[0].items[0].text, 'A');
  assertEqual(blocks[0].items[1].checked, true);
  assertEqual(blocks[0].items[1].text, 'B');
});

printSummary();
