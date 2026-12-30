// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-014; origin/huuandev:js/modules/students.module.js
import { StudentsAPI } from '../shared/api/students.api.js';
import {
  DEFAULT_STUDENT_FALLBACK_IMG,
  defaultTopStudents,
  normalizeStudentRow,
  topStudentLevelMeta
} from '../shared/data/fallback-students.data.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateModalOpen } from './animations.js';

const ACTIVE_TAB_CLASS =
  'student-level-tab flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all cursor-pointer whitespace-nowrap';
const INACTIVE_TAB_CLASS =
  'student-level-tab flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-500 hover:text-[#451A03] border border-transparent transition-all cursor-pointer whitespace-nowrap';

const TOP_STUDENTS_LIMIT_MOBILE = 3;
const TOP_STUDENTS_LIMIT_PC = 8;

let topStudentsList = [...defaultTopStudents];
let currentStudentLevel = 'tieu-hoc';
let lastSelectedStudentLevel = 'tieu-hoc';
let isTopStudentsExpanded = false;
let topStudentsRibbonObserver = null;
let studentModalEl = null;

function isElementInViewport(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight * 0.92 && rect.bottom > 40;
}

function replayTopStudentsRibbonReveal() {
  const grid = document.getElementById('top-students-grid');
  if (!grid) return;
  grid.classList.remove('ribbons-revealed');
  if (isElementInViewport(grid)) {
    void grid.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        grid.classList.add('ribbons-revealed');
      });
    });
  }
}

function setupTopStudentsRibbonScrollObserver() {
  const grid = document.getElementById('top-students-grid');
  if (!grid) return;

  if (topStudentsRibbonObserver) {
    topStudentsRibbonObserver.disconnect();
  }

  if (typeof IntersectionObserver === 'undefined') {
    grid.classList.add('ribbons-revealed');
    return;
  }

  topStudentsRibbonObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          grid.classList.add('ribbons-revealed');
        } else if (entry.boundingClientRect.top > window.innerHeight) {
          grid.classList.remove('ribbons-revealed');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  topStudentsRibbonObserver.observe(grid);
}

function getStudentRibbonSizing(scoreText, isModal = false) {
  const len = String(scoreText || '').trim().length;
  if (isModal) {
    if (len > 5) {
      return {
        boxClass: 'w-[76px] pt-2.5 pb-4 px-1.5',
        scoreClass: 'text-[10.5px] leading-[1.15] break-words',
        labelClass: 'text-[8.5px]'
      };
    }
    return {
      boxClass: 'w-[68px] pt-2.5 pb-4 px-1.5',
      scoreClass: 'text-lg leading-none',
      labelClass: 'text-[9.5px]'
    };
  }
  if (len > 5) {
    return {
      boxClass: 'w-[64px] pt-2 pb-3.5 px-1',
      scoreClass: 'text-[9.5px] leading-[1.15] break-words',
      labelClass: 'text-[7.5px]'
    };
  }
  return {
    boxClass: 'w-[56px] pt-2 pb-3.5 px-1',
    scoreClass: 'text-[16px] leading-none',
    labelClass: 'text-[8.5px]'
  };
}

function updateTopStudentsMoreButton(filteredCount) {
  const wrap = document.getElementById('top-students-more-wrap');
  const label = document.getElementById('top-students-more-label');
  const icon = document.getElementById('top-students-more-icon');
  if (!wrap || !label || !icon) return;

  const totalAll = topStudentsList.length;
  if (totalAll === 0) {
    wrap.className = 'mt-9 text-center hidden';
    return;
  }

  const hasMoreAcrossAll = currentStudentLevel !== 'all' && totalAll > filteredCount;

  if (isTopStudentsExpanded) {
    wrap.className = 'mt-9 text-center block';
    label.textContent = 'Thu gọn danh sách';
    icon.className = 'fa-solid fa-chevron-up text-[11px] text-slate-400 transition-transform';
    return;
  }

  if (hasMoreAcrossAll || filteredCount > TOP_STUDENTS_LIMIT_PC) {
    wrap.className = 'mt-9 text-center block';
  } else if (filteredCount > TOP_STUDENTS_LIMIT_MOBILE) {
    wrap.className = 'mt-9 text-center block lg:hidden';
  } else {
    wrap.className = 'mt-9 text-center hidden';
    return;
  }

  label.textContent = 'Xem thêm học viên xuất sắc';
  icon.className = 'fa-solid fa-chevron-down text-[11px] text-slate-400 transition-transform';
}

function syncStudentTabStyles(level) {
  document.querySelectorAll('.student-level-tab').forEach((btn) => {
    btn.className = INACTIVE_TAB_CLASS;
  });
  const activeBtn = document.getElementById(`student-tab-${level}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_TAB_CLASS;
    animateActivePill(activeBtn);
  }
}

function renderTopStudentsGrid(level = currentStudentLevel) {
  const grid = document.getElementById('top-students-grid');
  if (!grid) return;

  const filtered = level === 'all'
    ? topStudentsList
    : topStudentsList.filter((student) => student.level === level);

  if (filtered.length === 0) {
    const label = level === 'all'
      ? 'tất cả các khối'
      : (topStudentLevelMeta[level]?.label || 'học sinh');
    grid.innerHTML = `
      <div class="col-span-full text-center py-12 bg-slate-50 rounded-3xl border border-slate-200/80">
        <p class="text-sm font-medium text-[#78350F]">Chưa có dữ liệu học sinh khối ${escapeHtml(label)}.</p>
      </div>
    `;
    updateTopStudentsMoreButton(0);
    return;
  }

  grid.innerHTML = filtered
    .map((student, index) => {
      const safeFallback = isSafeUrl(student.fallbackImg) ? student.fallbackImg : DEFAULT_STUDENT_FALLBACK_IMG;
      const safeImg = isSafeUrl(student.image) ? student.image : safeFallback;
      const ribbonSizing = getStudentRibbonSizing(student.score, false);

      let visibilityClass = 'flex';
      if (!isTopStudentsExpanded) {
        if (index >= TOP_STUDENTS_LIMIT_PC) {
          visibilityClass = 'hidden';
        } else if (index >= TOP_STUDENTS_LIMIT_MOBILE) {
          visibilityClass = 'hidden lg:flex';
        }
      }

      const staggerMs = Math.min(index, 11) * 55;

      return `
        <article
          data-student-id="${escapeAttr(student.id)}"
          role="button"
          tabindex="0"
          style="--stagger: ${staggerMs}ms;"
          class="student-card-reveal ${visibilityClass} flex-col bg-white rounded-3xl p-3.5 pb-5 border border-slate-200/80 shadow-card hover:shadow-soft cursor-pointer group min-w-0 focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
        >
          <div class="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-amber-50">
            <img
              src="${escapeAttr(safeImg)}"
              data-fallback-src="${escapeAttr(safeFallback)}"
              alt="${escapeAttr(student.name)}"
              class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
            <div
              class="student-ribbon absolute top-0 right-3 ${ribbonSizing.boxClass} bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white text-center shadow-md select-none"
              style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%);"
            >
              <span class="block font-display font-extrabold ${ribbonSizing.scoreClass}">${escapeHtml(student.score)}</span>
              <span class="block ${ribbonSizing.labelClass} font-bold uppercase tracking-wide mt-1 leading-tight opacity-95 break-words">${escapeHtml(student.scoreLabel)}</span>
            </div>
          </div>

          <div class="pt-3.5 px-1.5 min-w-0">
            <h4 class="font-display font-extrabold text-base xl:text-lg text-[#451A03] group-hover:text-[#DC2626] transition-colors truncate">
              ${escapeHtml(student.name)}
            </h4>
            <p class="text-[11px] font-semibold uppercase tracking-wide text-[#57534E] mt-1 truncate">
              ${escapeHtml(student.school)}
            </p>
          </div>
        </article>
      `;
    })
    .join('');

  updateTopStudentsMoreButton(filtered.length);
  replayTopStudentsRibbonReveal();
}

export function filterTopStudents(level) {
  const nextLevel = level && (level === 'all' || Object.hasOwn(topStudentLevelMeta, level))
    ? level
    : 'tieu-hoc';
  currentStudentLevel = nextLevel;
  if (nextLevel !== 'all') lastSelectedStudentLevel = nextLevel;
  isTopStudentsExpanded = false;
  syncStudentTabStyles(nextLevel);
  renderTopStudentsGrid(nextLevel);
}

export function toggleMoreTopStudents() {
  if (!isTopStudentsExpanded) {
    if (currentStudentLevel !== 'all') lastSelectedStudentLevel = currentStudentLevel;
    currentStudentLevel = 'all';
    isTopStudentsExpanded = true;
    syncStudentTabStyles('all');
    renderTopStudentsGrid('all');
  } else {
    isTopStudentsExpanded = false;
    currentStudentLevel = lastSelectedStudentLevel || 'tieu-hoc';
    syncStudentTabStyles(currentStudentLevel);
    renderTopStudentsGrid(currentStudentLevel);
    document.getElementById('minh-chung')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function openStudentDetail(studentId) {
  const student = topStudentsList.find((item) => String(item.id) === String(studentId));
  if (!student || !studentModalEl) return;

  const body = document.getElementById('student-detail-body');
  if (!body) return;

  const levelLabel = topStudentLevelMeta[student.level]?.label || student.level;
  const safeFallback = isSafeUrl(student.fallbackImg) ? student.fallbackImg : DEFAULT_STUDENT_FALLBACK_IMG;
  const safeImg = isSafeUrl(student.image) ? student.image : safeFallback;
  const modalRibbonSizing = getStudentRibbonSizing(student.score, true);

  body.innerHTML = `
    <div class="relative w-full overflow-hidden bg-amber-50/70 flex items-center justify-center">
      <img
        src="${escapeAttr(safeImg)}"
        data-fallback-src="${escapeAttr(safeFallback)}"
        alt="${escapeAttr(student.name)}"
        class="w-full max-h-[65vh] object-contain mx-auto"
      />
      <div
        class="student-ribbon absolute top-0 right-5 ${modalRibbonSizing.boxClass} bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white text-center shadow-lg"
        style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%);"
      >
        <span class="block font-display font-extrabold ${modalRibbonSizing.scoreClass}">${escapeHtml(student.score)}</span>
        <span class="block ${modalRibbonSizing.labelClass} font-bold uppercase tracking-wide mt-1 leading-tight break-words">${escapeHtml(student.scoreLabel)}</span>
      </div>
    </div>

    <div class="p-6 sm:p-8 space-y-3">
      <span class="inline-block px-3 py-1 rounded-full bg-amber-100 text-[#78350F] text-xs font-extrabold uppercase tracking-wide">
        Khối ${escapeHtml(levelLabel)}
      </span>
      <h3 class="font-display font-extrabold text-2xl text-[#451A03]">${escapeHtml(student.name)}</h3>
      <p class="text-sm font-semibold text-[#57534E] uppercase tracking-wide">
        <i class="fa-solid fa-school text-[#F97316] mr-1.5"></i>${escapeHtml(student.school)}
      </p>
      ${
        student.achievement
          ? `<p class="text-sm sm:text-base text-slate-700 leading-relaxed pt-2 border-t border-slate-100 whitespace-pre-line">${escapeHtml(student.achievement)}</p>`
          : ''
      }
      <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
        <button type="button" data-action="close-student-modal" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer">
          Đóng
        </button>
      </div>
    </div>
  `;

  openModal(studentModalEl, { lockScroll: true });
  animateModalOpen(studentModalEl);

  const modalRibbon = body.querySelector('.student-ribbon');
  if (modalRibbon) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        modalRibbon.classList.add('is-revealed');
      });
    });
  }
}

export function closeStudentDetail() {
  if (!studentModalEl || studentModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('student-detail-body');
  if (body) body.innerHTML = '';
  closeModal(studentModalEl, { unlockScroll: true });
}

async function fetchTopStudents() {
  try {
    const { data, error } = await StudentsAPI.getAll();
    if (error) {
      console.warn('[students] Falling back to sample top students:', error.message);
      topStudentsList = [...defaultTopStudents];
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      topStudentsList = data.map(normalizeStudentRow);
      renderTopStudentsGrid(currentStudentLevel);
    }
  } catch (err) {
    console.warn('[students] Network error, falling back to sample top students:', err);
    topStudentsList = [...defaultTopStudents];
  }
}

export function initStudents() {
  studentModalEl = document.getElementById('student-detail-modal');

  document.addEventListener('click', (event) => {
    const tabBtn = event.target.closest('[data-student-level]');
    if (tabBtn) {
      filterTopStudents(tabBtn.dataset.studentLevel);
      return;
    }

    const moreBtn = event.target.closest('[data-student-action="toggle-more"]');
    if (moreBtn) {
      toggleMoreTopStudents();
      return;
    }

    const card = event.target.closest('[data-student-id]');
    if (card) {
      openStudentDetail(card.dataset.studentId);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-student-modal"]');
    if (closeBtn) {
      closeStudentDetail();
      return;
    }

    if (studentModalEl && event.target === studentModalEl) {
      closeStudentDetail();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest?.('[data-student-id]');
    if (card && card.getAttribute('role') === 'button') {
      event.preventDefault();
      openStudentDetail(card.dataset.studentId);
    }
  });

  renderTopStudentsGrid(currentStudentLevel);
  setupTopStudentsRibbonScrollObserver();
  fetchTopStudents();
}
