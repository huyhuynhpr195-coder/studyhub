// Màn hình Bảng điều khiển (Tổng quan) theo SPEC F1

import { el } from '../ui/dom.js';
import { getToday } from '../core/dates.js';
import { percentDone, weekMinutes, streak, currentLesson } from '../core/progress.js';
import { dueQueue } from '../core/leitner.js';

function buildStatCard(label, valueText, { accent = false, extra = [] } = {}) {
  const cls = accent ? 'card stat-card card--accent' : 'card stat-card';
  return el('article', { class: cls }, [
    el('p', { class: 'stat-card__label', text: label }),
    el('p', { class: 'stat-card__value', text: valueText }),
    ...extra,
  ]);
}

function buildNavButton(text, hash, variant = 'ghost') {
  const btn = el('button', { type: 'button', class: `btn btn--${variant}`, text });
  btn.addEventListener('click', () => {
    window.location.hash = hash;
  });
  return btn;
}

function buildCardsGrid(state, today) {
  const doneCount = state.lessons.filter((l) => l.status === 'done').length;
  const pct = percentDone(state.lessons);
  const curr = currentLesson(state.lessons);
  const currText = curr ? `${curr.id} — ${curr.title}` : 'Bạn đã hoàn thành toàn bộ lộ trình';
  const weekHrs = (weekMinutes(state.sessions, today) / 60).toFixed(1);
  const goalHrs = state.settings.weeklyGoalHours;
  const streakDays = streak(state.sessions, today);
  const dueCount = dueQueue(state.cards, today).length;
  const openBugs = state.bugs.filter((b) => b.status === 'open').length;

  const progressBar = el('progress', {
    class: 'progress-bar',
    value: String(pct),
    max: '100',
    'aria-label': 'Tiến độ hoàn thành lộ trình',
  });

  return el('section', { class: 'card-grid', 'aria-label': 'Chỉ số tổng quan' }, [
    buildStatCard('Tiến độ', `${doneCount}/${state.lessons.length} bài (${pct}%)`, { extra: [progressBar] }),
    buildStatCard('Bài hiện tại', currText, { extra: [buildNavButton('Mở lộ trình', '#/roadmap')] }),
    buildStatCard('Giờ tuần này', `${weekHrs}/${goalHrs} h`),
    buildStatCard('Chuỗi ngày học', `${streakDays} ngày`, { accent: true }),
    buildStatCard('Thẻ cần ôn hôm nay', `${dueCount} thẻ`, {
      accent: true,
      extra: dueCount > 0 ? [buildNavButton('Ôn ngay', '#/cards', 'primary')] : [],
    }),
    buildStatCard('Lỗi đang mở', String(openBugs)),
  ]);
}

function buildRecentSessions(sessions) {
  const recent = [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  if (recent.length === 0) {
    return el('section', { class: 'stack' }, [
      el('h2', { text: '5 buổi học gần nhất' }),
      el('p', { class: 'empty-state', text: 'Chưa có buổi học nào.' }),
    ]);
  }

  const list = el(
    'ul',
    { class: 'recent-list' },
    recent.map((s) => {
      const notePart = s.note ? ` · ${s.note}` : '';
      return el('li', { class: 'recent-list__item' }, [
        el('span', { class: 'mono', text: s.date }),
        ' · ',
        el('span', { class: 'code-tag', text: s.lessonId }),
        ` · ${s.minutes} phút${notePart}`,
      ]);
    })
  );

  return el('section', { class: 'card' }, [
    el('h2', { text: '5 buổi học gần nhất' }),
    list,
  ]);
}

/**
 * Hiển thị màn hình Bảng điều khiển (Tổng quan) theo SPEC F1.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const { state } = ctx;
  const today = getToday();

  container.append(
    el('div', { class: 'page-header' }, [
      el('h1', { text: 'Tổng quan' }),
      el('p', { class: 'text-muted', text: 'Theo dõi nhanh tiến độ lộ trình, giờ học tuần và việc cần ôn hôm nay.' }),
    ]),
    el('div', { class: 'stack' }, [
      buildCardsGrid(state, today),
      buildRecentSessions(state.sessions),
    ])
  );
}
