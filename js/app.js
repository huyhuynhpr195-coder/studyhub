import { clear } from './ui/dom.js';
import { initStore, getState, setState, onChange } from './store.js';
import { showBanner } from './ui/toast.js';
import { parseLessonHash, lessonDocPath } from './core/route.js';
import { render as renderDashboard } from './views/dashboard.js';
import { render as renderRoadmap } from './views/roadmap.js';
import { render as renderLesson } from './views/lesson.js';
import { render as renderLog } from './views/log.js';
import { render as renderCards } from './views/cards.js';
import { render as renderBugs } from './views/bugs.js';
import { render as renderDrills } from './views/drills.js';
import { render as renderQuestions } from './views/questions.js';
import { render as renderSettings } from './views/settings.js';

const DEFAULT_ROUTE = '#/dashboard';
const RECOVERED_MSG = 'Dữ liệu cũ bị lỗi đã được sao lưu riêng; ứng dụng đã khởi tạo lại.';

// Bảng ánh xạ route cố định theo đúng SPEC 4.1
const ROUTES = {
  '#/dashboard': { label: 'Tổng quan', render: renderDashboard },
  '#/roadmap': { label: 'Lộ trình', render: renderRoadmap },
  '#/log': { label: 'Nhật ký', render: renderLog },
  '#/cards': { label: 'Flashcard', render: renderCards },
  '#/bugs': { label: 'Sổ lỗi', render: renderBugs },
  '#/drills': { label: 'Drill', render: renderDrills },
  '#/questions': { label: 'Câu hỏi', render: renderQuestions },
  '#/settings': { label: 'Cài đặt', render: renderSettings },
};

// Cập nhật thuộc tính aria-current="page" trên thanh điều hướng chính
function updateNavCurrent(activeHash) {
  const links = document.querySelectorAll('.site-nav a[href^="#/"]');
  for (const link of links) {
    if (link.getAttribute('href') === activeHash) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function resolveRoute(hash) {
  if (ROUTES[hash]) {
    return {
      render: ROUTES[hash].render,
      navHash: hash,
      title: `${ROUTES[hash].label} · StudyHub`,
    };
  }
  if (hash === '#/lesson' || hash.startsWith('#/lesson/')) {
    const lessonId = parseLessonHash(hash);
    const isValid = Boolean(lessonId && lessonDocPath(lessonId));
    return {
      render: renderLesson,
      navHash: '#/roadmap',
      title: isValid ? `Bài ${lessonId} · StudyHub` : 'Không tìm thấy bài · StudyHub',
    };
  }
  return null;
}

// Render lại màn hình theo route hiện tại; chỉ focus #app khi thực sự đổi route
function renderCurrentRoute(focusMain = false) {
  const hash = window.location.hash;
  const resolved = resolveRoute(hash);

  if (!resolved) {
    window.location.replace(DEFAULT_ROUTE);
    return;
  }

  const appEl = document.getElementById('app');
  if (!appEl) {
    return;
  }

  clear(appEl);
  if (focusMain) {
    window.scrollTo(0, 0);
  }
  resolved.render(appEl, { state: getState(), setState });
  updateNavCurrent(resolved.navHash);
  document.title = resolved.title;
  if (focusMain) {
    appEl.focus({ preventScroll: true });
  }
}

// Khởi động ứng dụng khi DOM sẵn sàng
function bootstrap() {
  const { recovered } = initStore();
  if (recovered) {
    showBanner(RECOVERED_MSG);
  }
  onChange(() => renderCurrentRoute(false));
  renderCurrentRoute(true);
}

window.addEventListener('DOMContentLoaded', bootstrap);
window.addEventListener('hashchange', () => renderCurrentRoute(true));
