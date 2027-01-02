// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-001; docs/02_REQUIREMENTS.md#FR-013
import '../shared/styles/main.css';
import { bindEscapeToClose } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { initAnimations } from './animations.js';
import { closeAnnouncementModal, initAnnouncements } from './announcements.js';
import { initChatbox } from './chatbox.js';
import { closeExperienceModal, initExperiences } from './experiences.js';
import { initFacilities } from './facilities.js';
import { initLeadForm } from './lead-form.js';
import { closeFacilityLightbox, initLightbox } from './lightbox.js';
import { closeAppModal, initNavbar } from './navbar.js';
import { closeNewsDetailModal, initNewsEvents } from './news-events.js';
import { initPrograms } from './programs.js';
import { initParentReviews } from './reviews.js';
import { initSiteSettings } from './site-settings.js';
import { closeStudentDetail, initStudents } from './students.js';
import { closeHonorBook, closeTeacherDetail, initTeachers } from './teachers.js';

function bindGlobalImageFallbacks() {
  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;

      if (target.dataset.fallbackNextSibling === 'true') {
        target.style.display = 'none';
        const next = target.nextElementSibling;
        if (next) next.classList.remove('hidden');
        return;
      }

      const fallbackSrc = target.dataset.fallbackSrc;
      if (fallbackSrc && target.dataset.fallbackApplied !== 'true' && isSafeUrl(fallbackSrc)) {
        target.dataset.fallbackApplied = 'true';
        target.src = fallbackSrc;
      }
    },
    true
  );
}

function bootstrap() {
  bindGlobalImageFallbacks();
  initNavbar();
  initAnnouncements();
  initPrograms();
  initTeachers();
  initStudents();
  initParentReviews();
  initFacilities();
  initExperiences();
  initNewsEvents();
  initChatbox();
  initLeadForm();
  initLightbox();
  initAnimations();
  initSiteSettings();

  bindEscapeToClose(() => [
    closeAnnouncementModal,
    closeNewsDetailModal,
    closeHonorBook,
    closeTeacherDetail,
    closeStudentDetail,
    closeAppModal,
    closeFacilityLightbox,
    closeExperienceModal
  ]);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
