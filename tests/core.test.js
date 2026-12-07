// Bộ kiểm thử đơn vị cho lớp js/core/ theo SPEC mục 10

import { test, assertEqual } from './harness.js';
import { toLocalDateString, addDays, startOfWeek } from '../js/core/dates.js';
import { createSeedState } from '../js/core/seed.js';
import { validateSession, validateCard, validateBug, validateQuestion } from '../js/core/validate.js';
import { isValidState } from '../js/core/storage.js';
import {
  applyLessonStatus,
  percentDone,
  lessonMinutes,
  weekMinutes,
  currentLesson,
  streak,
  countByLayer,
} from '../js/core/progress.js';
import { dueQueue, reviewCard, INTERVALS } from '../js/core/leitner.js';
import { buildSummary } from '../js/core/summary.js';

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

test('T11 isValidState phân biệt state hợp lệ, dữ liệu cũ thiếu checkedItems và state hỏng', () => {
  assertEqual(isValidState(SEED), true);
  const legacyLessons = SEED.lessons.map(({ checkedItems: _ignored, ...rest }) => rest);
  assertEqual(isValidState({ ...SEED, lessons: legacyLessons }), true);
  const badChecked = SEED.lessons.map((l, i) => (i === 0 ? { ...l, checkedItems: [123] } : l));
  assertEqual(isValidState({ ...SEED, lessons: badChecked }), false);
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

test('T4 percentDone tính đúng phần trăm làm tròn xuống', () => {
  assertEqual(percentDone([]), 0);
  const eightDone = SEED.lessons.map((l, idx) => (idx < 8 ? { ...l, status: 'done' } : l));
  assertEqual(percentDone(eightDone), 26);
  const allDone = SEED.lessons.map((l) => ({ ...l, status: 'done' }));
  assertEqual(percentDone(allDone), 100);
});

test('T12 Bất biến cho percentDone không đổi mảng đầu vào', () => {
  const input = SEED.lessons.map((l) => ({ ...l }));
  const before = JSON.stringify(input);
  percentDone(input);
  assertEqual(JSON.stringify(input), before);
});

test('T13 applyLessonStatus cập nhật startedAt và completedAt đúng R2', () => {
  const lesson = { ...SEED.lessons[0] };
  const doneLesson = applyLessonStatus(lesson, 'done', '2026-12-06');
  assertEqual(doneLesson.status, 'done');
  assertEqual(doneLesson.startedAt, '2026-12-06');
  assertEqual(doneLesson.completedAt, '2026-12-06');
  assertEqual(lesson.status, 'not_started');

  const resetLesson = applyLessonStatus(doneLesson, 'not_started', '2026-12-06');
  assertEqual(resetLesson.startedAt, null);
  assertEqual(resetLesson.completedAt, null);
});

test('T14 lessonMinutes cộng tổng phút theo bài học', () => {
  const sessions = [
    { id: '1', date: '2026-12-05', lessonId: '2.5', minutes: 45, note: '' },
    { id: '2', date: '2026-12-06', lessonId: '2.5', minutes: 30, note: '' },
    { id: '3', date: '2026-12-06', lessonId: '3.1', minutes: 60, note: '' },
  ];
  assertEqual(lessonMinutes(sessions, '2.5'), 75);
  assertEqual(lessonMinutes(sessions, '1.1'), 0);
});

test('T6 currentLesson chọn bài đang học đầu tiên hoặc null khi xong hết', () => {
  const withInProgress = SEED.lessons.map((l) => (l.id === '2.5' ? { ...l, status: 'in_progress' } : l));
  assertEqual(currentLesson(withInProgress).id, '2.5');
  const allDone = SEED.lessons.map((l) => ({ ...l, status: 'done' }));
  assertEqual(currentLesson(allDone), null);
});

test('T15 weekMinutes chỉ cộng các buổi từ Thứ Hai đến hôm nay', () => {
  const sessions = [
    { id: '1', date: '2026-11-29', lessonId: '1.1', minutes: 100, note: '' },
    { id: '2', date: '2026-11-30', lessonId: '1.2', minutes: 60, note: '' },
    { id: '3', date: '2026-12-06', lessonId: '1.3', minutes: 45, note: '' },
  ];
  assertEqual(weekMinutes(sessions, '2026-12-06'), 105);
});

test('T5 streak đếm đúng chuỗi ngày liên tục tính từ hôm nay hoặc hôm qua', () => {
  const s1 = [{ date: '2026-12-06' }, { date: '2026-12-05' }];
  assertEqual(streak(s1, '2026-12-06'), 2);
  assertEqual(streak([{ date: '2026-12-05' }], '2026-12-06'), 1);
  assertEqual(streak([{ date: '2026-12-04' }], '2026-12-06'), 0);
  assertEqual(streak([], '2026-12-06'), 0);
});

test('T8 dueQueue lấy tối đa 20 thẻ đến hạn đúng thứ tự và loại thẻ tương lai', () => {
  const cards = [];
  for (let i = 1; i <= 25; i += 1) {
    const day = String((i % 5) + 1).padStart(2, '0');
    const sec = String(i).padStart(2, '0');
    cards.push({ id: `c${i}`, dueDate: `2026-12-${day}`, createdAt: `2026-12-01T00:00:${sec}.000Z` });
  }
  cards.push({ id: 'future', dueDate: '2026-12-07', createdAt: '2026-12-01T00:00:00.000Z' });
  const before = JSON.stringify(cards);
  const queue = dueQueue(cards, '2026-12-06');
  assertEqual(queue.length, 20);
  assertEqual(queue.some((c) => c.id === 'future'), false);
  assertEqual(queue[0].dueDate, '2026-12-01');
  assertEqual(JSON.stringify(cards), before);
});

test('T7 reviewCard cập nhật đúng hộp và ngày ôn kế tiếp mà không đổi thẻ gốc', () => {
  assertEqual(INTERVALS, { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 });
  const box5 = { id: 'c1', front: 'A', back: 'B', box: 5, dueDate: '2026-12-06', lastReviewedAt: null };
  const afterRemember = reviewCard(box5, 'remember', '2026-12-06');
  assertEqual(afterRemember.box, 5);
  assertEqual(afterRemember.dueDate, '2026-12-22');
  assertEqual(afterRemember.lastReviewedAt, '2026-12-06');
  assertEqual(box5.dueDate, '2026-12-06');

  const box3 = { id: 'c2', front: 'C', back: 'D', box: 3, dueDate: '2026-12-06', lastReviewedAt: null };
  const afterForget = reviewCard(box3, 'forget', '2026-12-06');
  assertEqual(afterForget.box, 1);
  assertEqual(afterForget.dueDate, '2026-12-07');
  assertEqual(box3.box, 3);
});

test('T18 countByLayer đếm đủ 7 khóa cho mảng có lỗi và mảng rỗng', () => {
  const bugs = [{ layer: 2 }, { layer: 2 }, { layer: null }, { layer: 5 }];
  assertEqual(countByLayer(bugs), { 1: 0, 2: 2, 3: 0, 4: 0, 5: 1, 6: 0, unknown: 1 });
  assertEqual(countByLayer([]), { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, unknown: 0 });
});

test('T19 validateQuestion kiểm tra nội dung rỗng, quá dài, ngày tương lai và hợp lệ', () => {
  const ctx = { lessonIds: LESSON_IDS, today: '2026-12-06' };
  const base = { date: '2026-12-06', lessonId: null };
  assertEqual(validateQuestion({ ...base, text: '   ' }, ctx).ok, false);
  assertEqual(validateQuestion({ ...base, text: 'a'.repeat(501) }, ctx).ok, false);
  assertEqual(validateQuestion({ ...base, date: '2026-12-07', text: 'Hợp lệ?' }, ctx).ok, false);
  const valid = validateQuestion({ ...base, text: 'Khi nào dùng let?' }, ctx);
  assertEqual(valid.ok, true);
  assertEqual(valid.value.lessonId, null);
});

test('T17 buildSummary khớp từng dòng với mẫu SPEC R7.5', () => {
  const state = createSeedState('2026-12-06T10:00:00.000Z', '2026-12-06');
  const lessons = state.lessons.map((l) => {
    if (l.order <= 7) { return { ...l, status: 'done' }; }
    if (l.order === 8) { return { ...l, status: 'in_progress' }; }
    return l;
  });
  // Cần 8 bài xong -> 1.1..2.4 là 7 bài? Kiểm tra lại: 1.1(1),1.2(2),1.3(3),2.1(4),2.2(5),2.3(6),2.4(7) = 7 bài; mẫu R7.5 ghi 8/30 bài (26%)
  // Đặt thêm bài 3.1 (order 9) done để có đúng 8/30 bài xong trong khi bài 2.5 (order 8) vẫn in_progress
  const lessonsFixed = lessons.map((l) => (l.id === '3.1' ? { ...l, status: 'done' } : l));
  const sessions = [
    { id: 's0', date: '2026-11-20', lessonId: '1.1', minutes: 1470, note: '' },
    { id: 's1', date: '2026-12-03', lessonId: '2.1', minutes: 90, note: '' },
    { id: 's2', date: '2026-12-04', lessonId: '2.2', minutes: 100, note: '' },
    { id: 's3', date: '2026-12-05', lessonId: '2.3', minutes: 100, note: '' },
    { id: 's4', date: '2026-12-06', lessonId: '2.5', minutes: 100, note: '' },
  ];
  const drills = state.drills.map((d, idx) => (idx < 7 ? { ...d, done: true, doneAt: '2026-12-06' } : d));
  const bugs = [
    { id: 'b1', status: 'open', layer: 2 },
    { id: 'b2', status: 'open', layer: 5 },
    { id: 'b3', status: 'resolved', layer: 1 },
  ];
  const cards = state.cards.map((c, idx) => ({ ...c, dueDate: idx < 5 ? '2026-12-06' : '2026-12-10' }));
  const questions = [
    { id: 'q2', date: '2026-12-05', lessonId: null, text: 'Khi nào dùng let thay vì const?', answer: '', status: 'open', answeredAt: null },
    { id: 'q1', date: '2026-12-04', lessonId: '3.1', text: 'Closure khác gì biến toàn cục?', answer: '', status: 'open', answeredAt: null },
  ];
  const fixture = { ...state, lessons: lessonsFixed, sessions, drills, bugs, cards, questions };
  const expected = [
    '=== TÓM TẮT TIẾN ĐỘ (StudyHub) — 2026-12-06 ===',
    'Hoàn thành: 8/30 bài (26%)',
    'Bài hiện tại: 2.5 — BEM, căn thẻ, Git Branch/PR & GitHub Pages',
    'Giờ học tuần này: 6.5h / mục tiêu 10h',
    'Tổng giờ: 31.0h',
    'Chuỗi ngày học: 4 ngày',
    'Checkpoint GĐ6: 6A: Chưa | 6B: Chưa | 6C: Chưa | 6D: Chưa',
    'Drill đã làm: 7/26',
    'Lỗi đang mở: 2',
    'Thẻ cần ôn hôm nay: 5',
    'Câu hỏi chưa giải đáp: 2',
    '- [3.1] Closure khác gì biến toàn cục?',
    '- [chung] Khi nào dùng let thay vì const?',
  ].join('\n');
  assertEqual(buildSummary(fixture, '2026-12-06'), expected);
});
