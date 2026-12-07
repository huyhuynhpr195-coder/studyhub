// Màn hình đọc bài học trực tiếp ở route động #/lesson/<id> theo SPEC F9

import { el, clear } from '../ui/dom.js';
import { showToast } from '../ui/toast.js';
import { getToday } from '../core/dates.js';
import { applyLessonStatus } from '../core/progress.js';
import { parseLessonHash, lessonDocPath } from '../core/route.js';
import { parseMarkdown } from '../core/markdown.js';
import { renderToc, renderMarkdownBlocks } from '../ui/markdown-dom.js';
import { STATUS_LABELS } from './roadmap-card.js';

// Bộ nhớ đệm nội dung Markdown đã phân tích theo mã bài để không fetch lại khi setState
const lessonDocCache = new Map();
let pendingRestore = null;

function applyPendingRestore() {
  if (!pendingRestore) {
    return;
  }
  const { scrollY, focusId } = pendingRestore;
  pendingRestore = null;
  window.scrollTo(0, scrollY);
  if (focusId) {
    document.getElementById(focusId)?.focus({ preventScroll: true });
  }
}

function renderNotFound(container) {
  pendingRestore = null;
  const backBtn = el('button', { type: 'button', class: 'btn btn--primary', text: 'Quay lại Lộ trình' });
  backBtn.addEventListener('click', () => {
    window.location.hash = '#/roadmap';
  });
  container.appendChild(
    el('section', { class: 'card stack' }, [
      el('h1', { text: 'Không tìm thấy bài' }),
      el('p', { class: 'text-muted', text: 'Mã bài học trên địa chỉ không hợp lệ hoặc không tồn tại trong lộ trình 30 bài.' }),
      el('div', { class: 'row' }, [backBtn]),
    ])
  );
}

function renderUnwrittenNotice(bodyHost, lessonId) {
  clear(bodyHost);
  const backBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: 'Quay lại Lộ trình' });
  backBtn.addEventListener('click', () => {
    window.location.hash = '#/roadmap';
  });
  bodyHost.appendChild(
    el('section', { class: 'card stack' }, [
      el('h2', { text: 'Bài học này chưa được soạn nội dung' }),
      el('p', {
        class: 'text-muted',
        text: `Chưa tìm thấy tệp docs/lessons/${lessonId}.md. Bạn có thể soạn bài này trước khi đọc trực tiếp trên ứng dụng.`,
      }),
      el('div', { class: 'row' }, [backBtn]),
    ])
  );
}

function scrollToAnchor(container, anchorId) {
  const headings = container.querySelectorAll('[data-anchor]');
  for (const node of headings) {
    if (node.getAttribute('data-anchor') === anchorId) {
      node.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  }
}

function toggleCheckedItem(lessonId, itemText, isChecked, inputId, setState) {
  pendingRestore = { scrollY: window.scrollY, focusId: inputId };
  setState((prev) => ({
    ...prev,
    lessons: prev.lessons.map((item) => {
      if (item.id !== lessonId) {
        return item;
      }
      const current = Array.isArray(item.checkedItems) ? item.checkedItems : [];
      const next = isChecked
        ? (current.includes(itemText) ? current : [...current, itemText])
        : current.filter((entry) => entry !== itemText);
      return { ...item, checkedItems: next };
    }),
  }));
  showToast('Đã lưu');
}

function buildStatusSelect(lesson, selectId, setState) {
  const statusSelect = el('select', {
    id: selectId,
    class: 'form__input form__input--compact',
  }, Object.entries(STATUS_LABELS).map(([val, label]) => el('option', { value: val, text: label })));
  statusSelect.value = lesson.status;
  statusSelect.addEventListener('change', () => {
    const today = getToday();
    pendingRestore = { scrollY: window.scrollY, focusId: selectId };
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((item) =>
        item.id === lesson.id ? applyLessonStatus(item, statusSelect.value, today) : item
      ),
    }));
    showToast('Đã lưu');
  });
  return statusSelect;
}

function buildLessonTopbar(lesson, lessons, setState) {
  const backBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: '← Lộ trình' });
  backBtn.addEventListener('click', () => { window.location.hash = '#/roadmap'; });

  const selectId = `reader-status-${lesson.id}`;
  const statusSelect = buildStatusSelect(lesson, selectId, setState);
  const prevLesson = lessons.find((item) => item.order === lesson.order - 1);
  const nextLesson = lessons.find((item) => item.order === lesson.order + 1);
  const navControls = [el('label', { for: selectId, class: 'sr-only', text: `Trạng thái bài ${lesson.id}` }), statusSelect];
  if (prevLesson) {
    const prevBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: `← Bài ${prevLesson.id}` });
    prevBtn.addEventListener('click', () => { window.location.hash = `#/lesson/${prevLesson.id}`; });
    navControls.push(prevBtn);
  }
  if (nextLesson) {
    const nextBtn = el('button', { type: 'button', class: 'btn btn--ghost', text: `Bài ${nextLesson.id} →` });
    nextBtn.addEventListener('click', () => { window.location.hash = `#/lesson/${nextLesson.id}`; });
    navControls.push(nextBtn);
  }

  return el('header', { class: 'card lesson-topbar' }, [
    el('div', { class: 'lesson-topbar__heading' }, [
      backBtn,
      el('span', { class: 'code-tag', text: lesson.id }),
      el('h1', { class: 'lesson-topbar__title', text: lesson.title }),
    ]),
    el('div', { class: 'row' }, navControls),
  ]);
}

function mountParsedLesson(bodyHost, container, lesson, parsed, setState) {
  clear(bodyHost);
  const onAnchor = (targetId) => scrollToAnchor(container, targetId);
  const tocEl = renderToc(parsed.toc, onAnchor);
  if (tocEl) {
    bodyHost.appendChild(tocEl);
  }
  const blocksEl = renderMarkdownBlocks(parsed.blocks, {
    checkedItems: Array.isArray(lesson.checkedItems) ? lesson.checkedItems : [],
    onToggleCheck: (itemText, checked, inputId) =>
      toggleCheckedItem(lesson.id, itemText, checked, inputId, setState),
    onAnchorClick: onAnchor,
  });
  bodyHost.appendChild(blocksEl);
}

async function fetchAndRenderLesson(lessonId, docPath, bodyHost, container, lesson, setState) {
  try {
    const res = await fetch(docPath);
    if (parseLessonHash(window.location.hash) !== lessonId) {
      return;
    }
    if (!res.ok) {
      if (bodyHost.isConnected) {
        renderUnwrittenNotice(bodyHost, lessonId);
      }
      return;
    }
    const mdText = await res.text();
    if (parseLessonHash(window.location.hash) !== lessonId) {
      return;
    }
    const parsed = parseMarkdown(mdText);
    lessonDocCache.set(lessonId, parsed);
    if (bodyHost.isConnected) {
      mountParsedLesson(bodyHost, container, lesson, parsed, setState);
    }
  } catch {
    if (parseLessonHash(window.location.hash) === lessonId && bodyHost.isConnected) {
      renderUnwrittenNotice(bodyHost, lessonId);
    }
  }
}

/**
 * Hiển thị màn hình đọc bài học trực tiếp ở route #/lesson/<id> theo SPEC F9.
 *
 * @param {HTMLElement} container - Phần tử chứa nội dung màn hình.
 * @param {{ state: object, setState: Function }} ctx - Ngữ cảnh state và hàm cập nhật.
 * @returns {void} Không trả về giá trị.
 */
export function render(container, ctx = {}) {
  const { state, setState } = ctx;
  const lessonId = parseLessonHash(window.location.hash);
  const docPath = lessonId ? lessonDocPath(lessonId) : null;
  const lesson = docPath ? state.lessons.find((item) => item.id === lessonId) : null;

  if (!lessonId || !docPath || !lesson) {
    renderNotFound(container);
    return;
  }

  const bodyHost = el('div', { class: 'stack' });
  const wrapper = el('div', { class: 'lesson-view' }, [
    buildLessonTopbar(lesson, state.lessons, setState),
    bodyHost,
  ]);
  container.appendChild(wrapper);

  if (lessonDocCache.has(lessonId)) {
    mountParsedLesson(bodyHost, container, lesson, lessonDocCache.get(lessonId), setState);
    applyPendingRestore();
    return;
  }

  pendingRestore = null;
  bodyHost.appendChild(el('p', { class: 'empty-state', text: 'Đang tải bài học...' }));
  fetchAndRenderLesson(lessonId, docPath, bodyHost, container, lesson, setState);
}
