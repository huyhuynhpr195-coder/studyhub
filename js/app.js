import { clear } from './ui/dom.js';
import { initStore, getState, setState, onChange } from './store.js';
import { showBanner } from './ui/toast.js';
import { render as renderDashboard } from './views/dashboard.js';
import { render as renderRoadmap } from './views/roadmap.js';
import { render as renderLog } from './views/log.js';
import { render as renderCards } from './views/cards.js';
import { render as renderBugs } from './views/bugs.js';
import { render as renderDrills } from './views/drills.js';
import { render as renderQuestions } from './views/questions.js';
import { render as renderSettings } from './views/settings.js';

const DEFAULT_ROUTE = '#/dashboard';
const RECOVERED_MSG = 'Dữ liệu cũ bị lỗi đã được sao lưu riêng; ứng dụng đã khởi tạo lại.';

// Bảng ánh xạ route theo đúng SPEC 4.1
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

// Render lại màn hình theo route hiện tại
function renderCurrentRoute(focusMain = false) {
  const hash = window.location.hash;
  const route = ROUTES[hash];

  if (!route) {
    window.location.replace(DEFAULT_ROUTE);
    return;
  }

  const appEl = document.getElementById('app');
  if (!appEl) {
    return;
  }

  clear(appEl);
  route.render(appEl, { state: getState(), setState });
  updateNavCurrent(hash);
  document.title = `${route.label} · StudyHub`;
  if (focusMain) {
    appEl.focus();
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
