// Bộ kiểm thử đơn vị cho lớp js/core/ theo SPEC mục 10

import { test, assertEqual, printSummary } from './harness.js';
import { toLocalDateString, addDays, startOfWeek } from '../js/core/dates.js';
import { createSeedState } from '../js/core/seed.js';
import { validateSession, validateCard, validateBug } from '../js/core/validate.js';
import { isValidState } from '../js/core/storage.js';

const SEED = createSeedState('2026-12-06T10:00:00.000Z', '2026-12-06');
const LESSON_IDS = SEED.lessons.map((l) => l.id);

test('T1 toLocalDateString không lùi ngày ở 06:30 sáng', () => {
  assertEqual(toLocalDateString(new Date(2026, 11, 6, 6, 30)), '2026-12-06');
});

test('T2 addDays đúng khi qua năm và năm nhuận', () => {
  assertEqual(addDays('2026-12-31', 1), '2027-01-01');
  assertEqual(addDays('2028-02-28', 1), '2028-02-29');
});

test('T3 startOfWeek Chủ Nhật trả về Thứ Hai cùng tuần', () => {
  assertEqual(startOfWeek('2026-12-06'), '2026-11-30');
});

test('T9 validateSession kiểm tra số phút hợp lệ và không hợp lệ', () => {
  const ctx = { lessonIds: LESSON_IDS, today: '2026-12-06' };
  const base = { date: '2026-12-06', lessonId: '2.5', note: '' };
  for (const bad of ['', 'abc', '1.5', 0, 601]) {
    const res = validateSession({ ...base, minutes: bad }, ctx);
    assertEqual(res.ok, false);
  }
  const good = validateSession({ ...base, minutes: 45 }, ctx);
  assertEqual(good.ok, true);
  assertEqual(good.value.minutes, 45);
});

test('T10 validateCard từ chối front rỗng hoặc quá 200 ký tự', () => {
  const ctx = { lessonIds: LESSON_IDS };
  const base = { back: 'Giải thích hợp lệ', tag: 'js', lessonId: null };
  assertEqual(validateCard({ ...base, front: '   ' }, ctx).ok, false);
  assertEqual(validateCard({ ...base, front: 'a'.repeat(201) }, ctx).ok, false);
});

test('T11 isValidState phân biệt state hợp lệ và state hỏng', () => {
  assertEqual(isValidState(SEED), true);
  const { drills: _removed, ...noDrills } = SEED;
  assertEqual(isValidState(noDrills), false);
  assertEqual(isValidState({ ...SEED, schemaVersion: 2 }), false);
});

test('T16 validateBug kiểm tra layer và ngày tương lai', () => {
  const ctx = { lessonIds: LESSON_IDS, today: '2026-12-06' };
  const base = { date: '2026-12-06', title: 'Lỗi cổng 5500', status: 'open' };
  assertEqual(validateBug({ ...base, layer: 7 }, ctx).ok, false);
  assertEqual(validateBug({ ...base, layer: null }, ctx).ok, true);
  const future = validateBug({ ...base, date: '2026-12-07', layer: 2 }, ctx);
  assertEqual(future.ok, false);
  assertEqual(future.errors.date, 'Ngày không được ở tương lai');
});

printSummary();
