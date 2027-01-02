// Sources: docs/02_REQUIREMENTS.md#FR-007; docs/02_REQUIREMENTS.md#FR-008; docs/02_REQUIREMENTS.md#FR-009; docs/02_REQUIREMENTS.md#FR-010; docs/02_REQUIREMENTS.md#FR-011; docs/02_REQUIREMENTS.md#FR-012; docs/02_REQUIREMENTS.md#FR-014; docs/02_REQUIREMENTS.md#FR-015; docs/02_REQUIREMENTS.md#FR-016; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin
import '../shared/styles/main.css';
import { bindEscapeToClose } from '../shared/utils/dom.js';
import { initAnnouncementManager, loadAnnouncementsAdmin } from './announcement-manager.js';
import { checkAuth, handleLogout, initAuthMfa } from './auth-mfa.js';
import { exportBackupJSON } from './backup.js';
import { initExperienceManager, loadExperiencesAdmin } from './experience-manager.js';
import { initFacilityManager, loadFacilitiesAdmin } from './facility-manager.js';
import { initLeadsManager, loadLeadsAdmin } from './leads-manager.js';
import { initNewsEventsManager, loadPosts } from './news-events-manager.js';
import { closePostPreview, closeTeacherPreview, initPreviewModals } from './preview-modal.js';
import { initReviewManager, loadReviewsAdmin } from './review-manager.js';
import { initSiteSettingsManager, loadSiteSettingsAdmin } from './site-settings-manager.js';
import { loadSystemStats } from './stats.js';
import { initStudentManager, loadStudentsAdmin } from './student-manager.js';
import { initTeacherManager, loadTeachersAdmin } from './teacher-manager.js';

const TAB_ACTIVE_CLASS =
  'flex-1 min-w-[140px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-500 text-white shadow-sm flex items-center justify-center gap-2 transition cursor-pointer';
const TAB_INACTIVE_CLASS =
  'flex-1 min-w-[140px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-50/70 hover:bg-amber-100 text-amber-900 flex items-center justify-center gap-2 transition cursor-pointer';

const SUPER_ADMIN_EMAILS = new Set([
  'hohuuan070626@gmail.com',
  'tuyensinhabc.edu@gmail.com'
]);

const SUB_ADMIN_ALLOWED_TABS = new Set([
  'news',
  'teachers',
  'students',
  'experiences',
  'announcements',
  'leads'
]);

let currentUserIsSuperAdmin = false;

function isTabAllowed(tabName) {
  return currentUserIsSuperAdmin || SUB_ADMIN_ALLOWED_TABS.has(tabName);
}

function applyAdminRoleUI(session) {
  const email = String(session?.user?.email || '').trim().toLowerCase();
  currentUserIsSuperAdmin = SUPER_ADMIN_EMAILS.has(email);

  const badge = document.getElementById('user-badge');
  if (badge) {
    const roleLabel = currentUserIsSuperAdmin ? 'Admin chính (Toàn quyền • OTP)' : 'Admin phụ (Nội dung • OTP)';
    badge.textContent = `${roleLabel}: ${session?.user?.email || 'Admin'}`;
  }

  const superOnlyTabs = ['reviews', 'facilities', 'settings'];
  for (const name of superOnlyTabs) {
    const btn = document.getElementById(`admin-tab-${name}`);
    const panel = document.getElementById(`panel-${name}`);
    if (btn) btn.classList.toggle('hidden', !currentUserIsSuperAdmin);
    if (!currentUserIsSuperAdmin && panel) {
      panel.classList.add('hidden');
      panel.classList.remove('grid');
    }
  }

  const backupBtn = document.getElementById('btn-export-backup');
  if (backupBtn) {
    backupBtn.classList.toggle('hidden', !currentUserIsSuperAdmin);
  }
}

function switchAdminTab(tabName) {
  const requested = isTabAllowed(tabName) ? tabName : 'news';
  const tabs = [
    { name: 'news', btn: document.getElementById('admin-tab-news'), panel: document.getElementById('panel-news'), layout: 'grid', loader: loadPosts },
    { name: 'teachers', btn: document.getElementById('admin-tab-teachers'), panel: document.getElementById('panel-teachers'), layout: 'grid', loader: loadTeachersAdmin },
    { name: 'students', btn: document.getElementById('admin-tab-students'), panel: document.getElementById('panel-students'), layout: 'grid', loader: loadStudentsAdmin },
    { name: 'reviews', btn: document.getElementById('admin-tab-reviews'), panel: document.getElementById('panel-reviews'), layout: 'grid', loader: loadReviewsAdmin },
    { name: 'experiences', btn: document.getElementById('admin-tab-experiences'), panel: document.getElementById('panel-experiences'), layout: 'grid', loader: loadExperiencesAdmin },
    { name: 'facilities', btn: document.getElementById('admin-tab-facilities'), panel: document.getElementById('panel-facilities'), layout: 'grid', loader: loadFacilitiesAdmin },
    { name: 'announcements', btn: document.getElementById('admin-tab-announcements'), panel: document.getElementById('panel-announcements'), layout: 'grid', loader: loadAnnouncementsAdmin },
    { name: 'leads', btn: document.getElementById('admin-tab-leads'), panel: document.getElementById('panel-leads'), layout: 'block', loader: loadLeadsAdmin },
    { name: 'settings', btn: document.getElementById('admin-tab-settings'), panel: document.getElementById('panel-settings'), layout: 'block', loader: loadSiteSettingsAdmin }
  ];

  const activeTab = tabs.find((t) => t.name === requested) || tabs[0];

  for (const tab of tabs) {
    if (!isTabAllowed(tab.name)) {
      if (tab.btn) tab.btn.classList.add('hidden');
      if (tab.panel) {
        tab.panel.classList.add('hidden');
        tab.panel.classList.remove('grid');
      }
      continue;
    }
    const isActive = tab.name === activeTab.name;
    if (tab.btn) tab.btn.className = isActive ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
    if (tab.panel) {
      if (isActive) {
        tab.panel.classList.remove('hidden');
        if (tab.layout === 'grid') tab.panel.classList.add('grid');
      } else {
        tab.panel.classList.add('hidden');
        tab.panel.classList.remove('grid');
      }
    }
  }

  activeTab.loader();
}

function bindGlobalHandlers() {
  document.querySelectorAll('[data-admin-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      switchAdminTab(el.dataset.adminTab || 'news');
    });
  });

  document.querySelectorAll('[data-action="logout"]').forEach((el) => {
    el.addEventListener('click', handleLogout);
  });

  document.querySelectorAll('[data-action="backup"]').forEach((el) => {
    el.addEventListener('click', exportBackupJSON);
  });

  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.fallbackHide === 'true') {
        target.classList.add('hidden');
      }
    },
    true
  );

  bindEscapeToClose(() => [closePostPreview, closeTeacherPreview]);
}

function initAdminApp() {
  initPreviewModals();
  initNewsEventsManager({ onDataChanged: loadSystemStats });
  initTeacherManager({ onDataChanged: loadSystemStats });
  initStudentManager({ onDataChanged: loadSystemStats });
  initReviewManager({ onDataChanged: loadSystemStats });
  initExperienceManager({ onDataChanged: loadSystemStats });
  initFacilityManager({ onDataChanged: loadSystemStats });
  initAnnouncementManager({ onDataChanged: loadSystemStats });
  initLeadsManager({ onLeadsChanged: loadSystemStats });
  initSiteSettingsManager();
  initAuthMfa({
    onAuthenticated: async (session) => {
      applyAdminRoleUI(session);
      switchAdminTab('news');

      const tasks = [
        loadSystemStats(),
        loadPosts(),
        loadTeachersAdmin(),
        loadStudentsAdmin(),
        loadExperiencesAdmin(),
        loadAnnouncementsAdmin(),
        loadLeadsAdmin()
      ];

      if (currentUserIsSuperAdmin) {
        tasks.push(
          loadReviewsAdmin(),
          loadFacilitiesAdmin(),
          loadSiteSettingsAdmin()
        );
      }

      await Promise.all(tasks);
    }
  });

  bindGlobalHandlers();
  checkAuth();
}

initAdminApp();
