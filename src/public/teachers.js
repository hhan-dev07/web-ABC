// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-003
import { TeachersAPI } from '../shared/api/teachers.api.js';
import { defaultStaticTeachers, mapTeacherTheme } from '../shared/data/fallback-teachers.data.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateCardsEntrance, animateModalOpen } from './animations.js';

const ACTIVE_FILTER_CLASS =
  'teacher-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#F97316] text-white shadow-sm transition-all cursor-pointer';
const INACTIVE_FILTER_CLASS =
  'teacher-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#FFFBEB] text-[#78350F] border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer';

let teachers = [...defaultStaticTeachers];
let currentTeacherFilter = 'all';
let teacherModalEl = null;

function renderTeacherSkeleton(count = 4) {
  const grid = document.getElementById('teachers-grid');
  if (!grid) return;

  grid.innerHTML = Array.from({ length: count })
    .map(() => `
      <div class="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] bg-white rounded-3xl overflow-hidden border border-amber-100 shadow-card" aria-hidden="true">
        <div class="h-64 skeleton-shimmer"></div>
        <div class="p-5 space-y-3">
          <div class="h-3 w-24 rounded-full skeleton-shimmer"></div>
          <div class="h-5 w-3/4 rounded-lg skeleton-shimmer"></div>
          <div class="h-12 w-full rounded-xl skeleton-shimmer"></div>
          <div class="h-3 w-full rounded-full skeleton-shimmer"></div>
          <div class="h-3 w-5/6 rounded-full skeleton-shimmer"></div>
        </div>
      </div>
    `)
    .join('');

  const indicator = document.getElementById('teachers-count-indicator');
  if (indicator) {
    indicator.textContent = 'Đang tải danh sách đội ngũ giáo viên...';
  }
}

export function renderTeachersGrid() {
  const grid = document.getElementById('teachers-grid');
  if (!grid) return;

  const staffTeachers = teachers.filter((t) => t.id !== 'gv-leader');
  const filtered = currentTeacherFilter === 'all'
    ? staffTeachers
    : staffTeachers.filter((t) => t.category === currentTeacherFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="w-full shrink-0 text-center py-10 bg-[#FFFBEB] rounded-3xl border border-amber-200 px-6">
        <p class="text-slate-600 font-medium text-sm">Hiện chưa có hồ sơ giáo viên trong nhóm này.</p>
      </div>
    `;
  } else {
    grid.innerHTML = filtered
      .map((teacher) => {
        const safeFallback = isSafeUrl(teacher.fallbackImg) ? teacher.fallbackImg : '';
        const safeImg = isSafeUrl(teacher.image) ? teacher.image : safeFallback;
        const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';

        return `
          <div class="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] bg-white rounded-3xl overflow-hidden shadow-lg shadow-amber-900/5 border border-amber-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between">
            <div>
              <div data-teacher-detail="${escapeAttr(teacher.id)}" role="button" tabindex="0" class="relative h-64 overflow-hidden bg-[#FFFBEB] cursor-pointer">
                <img
                  src="${escapeAttr(safeImg)}"${fallbackAttr}
                  alt="${escapeAttr(teacher.name)}"
                  class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 text-[#78350F] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" title="Phóng to hồ sơ">
                  <i class="fa-solid fa-expand text-xs"></i>
                </div>
                <div class="absolute bottom-3 left-3 right-3">
                  <span class="inline-block max-w-full truncate ${escapeAttr(teacher.badgeClass)} text-[11px] font-bold px-3 py-1 rounded-full shadow">
                    ${escapeHtml(teacher.badge)}
                  </span>
                </div>
              </div>

              <div class="p-5 pb-3">
                <p class="text-[11px] font-bold uppercase tracking-wider ${escapeAttr(teacher.themeColor)} mb-1">${escapeHtml(teacher.subjectLabel)}</p>
                <h3 data-teacher-detail="${escapeAttr(teacher.id)}" class="font-display font-extrabold text-lg text-[#78350F] group-hover:text-[#EA580C] transition-colors mb-2 cursor-pointer">
                  ${escapeHtml(teacher.name)}
                </h3>
                <div class="flex items-start gap-2 text-xs font-medium mb-3 p-2.5 rounded-xl border ${escapeAttr(teacher.boxBg)}">
                  <i class="${escapeAttr(teacher.icon)} mt-0.5 shrink-0"></i>
                  <span class="line-clamp-2">${escapeHtml(teacher.degree)}</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  ${escapeHtml(teacher.summary)}
                </p>
              </div>
            </div>

            <div class="px-5 pb-5 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
              <button type="button" data-teacher-detail="${escapeAttr(teacher.id)}" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#78350F] transition-colors cursor-pointer">
                <span>Xem chi tiết</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </button>
              <a href="#dang-ky-form" class="text-xs font-semibold text-slate-500 hover:text-[#F97316] transition-colors">
                Đăng ký học
              </a>
            </div>
          </div>
        `;
      })
      .join('');
  }

  grid.scrollLeft = 0;

  const indicator = document.getElementById('teachers-count-indicator');
  if (indicator) {
    indicator.textContent = `Tổng cộng ${filtered.length} Thầy/Cô • Bấm mũi tên trái/phải để xem thêm`;
  }
  if (filtered.length > 0) {
    animateCardsEntrance(grid);
  }
}

export function filterTeachers(category) {
  currentTeacherFilter = category || 'all';
  document.querySelectorAll('.teacher-filter-btn').forEach((btn) => {
    btn.className = INACTIVE_FILTER_CLASS;
  });
  const activeBtn = document.getElementById(`teacher-filter-${currentTeacherFilter}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_FILTER_CLASS;
    animateActivePill(activeBtn);
  }
  renderTeachersGrid();
}

export function scrollTeachersCarousel(direction) {
  const grid = document.getElementById('teachers-grid');
  if (!grid) return;
  const dir = Number(direction) < 0 ? -1 : 1;
  grid.scrollBy({ left: dir * grid.clientWidth * 0.85, behavior: 'smooth' });
}

export function openTeacherDetail(teacherId) {
  const teacher = teachers.find((t) => t.id === teacherId);
  if (!teacher || !teacherModalEl) return;

  const body = document.getElementById('teacher-detail-body');
  if (!body) return;

  const safeFallback = isSafeUrl(teacher.fallbackImg) ? teacher.fallbackImg : '';
  const safeImg = isSafeUrl(teacher.image) ? teacher.image : safeFallback;
  const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';

  const bioParagraphs = String(teacher.bio || '')
    .split('\n')
    .filter((p) => p.trim() !== '')
    .map((p) => `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${escapeHtml(p.trim())}</p>`)
    .join('');

  body.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6 sm:p-8 pt-2">
      <div class="sm:col-span-2">
        <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-[#FFFBEB] border border-amber-200 shadow-md">
          <img
            src="${escapeAttr(safeImg)}"${fallbackAttr}
            alt="${escapeAttr(teacher.name)}"
            class="w-full h-full object-cover object-top"
          />
        </div>
        <div class="mt-3 text-center">
          <span class="inline-block ${escapeAttr(teacher.badgeClass)} text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm">
            ${escapeHtml(teacher.badge)}
          </span>
        </div>
      </div>

      <div class="sm:col-span-3 flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <p class="text-xs font-bold uppercase tracking-wider ${escapeAttr(teacher.themeColor)}">${escapeHtml(teacher.subjectLabel)}</p>
          <h3 class="font-display font-extrabold text-2xl text-[#78350F]">${escapeHtml(teacher.name)}</h3>

          <div class="flex items-start gap-2.5 text-xs sm:text-sm font-semibold p-3 rounded-xl border ${escapeAttr(teacher.boxBg)}">
            <i class="${escapeAttr(teacher.icon)} mt-0.5 shrink-0"></i>
            <span>${escapeHtml(teacher.degree)}</span>
          </div>

          <div class="pt-2 border-t border-slate-100 space-y-2.5">
            ${bioParagraphs}
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
          <a href="#dang-ky-form" data-action="close-teacher-modal" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all">
            <span>Đăng ký học với Thầy/Cô</span>
            <i class="fa-solid fa-arrow-right text-xs"></i>
          </a>
          <button type="button" data-action="close-teacher-modal" class="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  `;

  openModal(teacherModalEl);
  document.body.style.overflow = 'hidden';
  animateModalOpen(teacherModalEl);
}

export function closeTeacherDetail() {
  if (!teacherModalEl || teacherModalEl.classList.contains('hidden')) return;
  closeModal(teacherModalEl);
  document.body.style.overflow = '';
}

async function fetchTeachers() {
  renderTeacherSkeleton(4);
  try {
    const { data, error } = await TeachersAPI.getAll();
    if (error) {
      console.warn('[teachers] Falling back to static teachers:', error.message);
      teachers = [...defaultStaticTeachers];
      renderTeachersGrid();
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      const dbTeachers = data.map((row) => {
        const theme = mapTeacherTheme(row.category);
        return {
          id: `gv-db-${row.id}`,
          category: row.category || 'chu-dep',
          subjectLabel: row.subject_label || '',
          badge: row.badge || '',
          badgeClass: theme.badgeClass,
          themeColor: theme.themeColor,
          boxBg: theme.boxBg,
          icon: theme.icon,
          name: row.name || '',
          degree: row.degree || '',
          summary: row.summary || '',
          bio: row.bio || '',
          image: row.image_url || theme.fallbackImg,
          fallbackImg: theme.fallbackImg
        };
      });
      teachers = [...dbTeachers, ...defaultStaticTeachers];
    } else {
      teachers = [...defaultStaticTeachers];
    }
  } catch (err) {
    console.warn('[teachers] Network error, falling back to static teachers:', err);
    teachers = [...defaultStaticTeachers];
  }
  renderTeachersGrid();
}

export function initTeachers() {
  teacherModalEl = document.getElementById('teacher-detail-modal');

  document.addEventListener('click', (event) => {
    const filterBtn = event.target.closest('[data-teacher-filter]');
    if (filterBtn) {
      filterTeachers(filterBtn.dataset.teacherFilter);
      return;
    }

    const scrollBtn = event.target.closest('[data-teacher-scroll]');
    if (scrollBtn) {
      scrollTeachersCarousel(scrollBtn.dataset.teacherScroll);
      return;
    }

    const detailBtn = event.target.closest('[data-teacher-detail]');
    if (detailBtn) {
      openTeacherDetail(detailBtn.dataset.teacherDetail);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-teacher-modal"]');
    if (closeBtn) {
      closeTeacherDetail();
      return;
    }

    if (teacherModalEl && event.target === teacherModalEl) {
      closeTeacherDetail();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const detailTrigger = event.target.closest?.('[data-teacher-detail]');
    if (detailTrigger && detailTrigger.getAttribute('role') === 'button') {
      event.preventDefault();
      openTeacherDetail(detailTrigger.dataset.teacherDetail);
    }
  });

  fetchTeachers();
}
