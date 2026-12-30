// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-003; origin/huuandev:js/modules/teachers.module.js
import { TeachersAPI } from '../shared/api/teachers.api.js';
import {
  defaultStaticTeachers,
  mapTeacherTheme,
  parseTeacherHighlights
} from '../shared/data/fallback-teachers.data.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateModalOpen } from './animations.js';

const ACTIVE_FILTER_CLASS =
  'teacher-filter-btn shrink-0 whitespace-nowrap px-2 sm:px-6 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-sm tracking-tight sm:tracking-normal font-extrabold bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all cursor-pointer';
const INACTIVE_FILTER_CLASS =
  'teacher-filter-btn shrink-0 whitespace-nowrap px-2 sm:px-6 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-sm tracking-tight sm:tracking-normal font-bold text-slate-500 hover:text-[#451A03] border border-transparent transition-all cursor-pointer';

const HONOR_BOOK_PER_PAGE = 4;

let teachers = [...defaultStaticTeachers];
let currentTeacherFilter = 'chu-dep';
let lastSelectedTeacherCategory = 'chu-dep';
let isTeachersExpanded = false;
let currentHonorBookPage = 0;
let teacherModalEl = null;
let honorBookModalEl = null;

function normalizeTeacherHighlights(rawHighlights, teacher) {
  const parsed = parseTeacherHighlights(rawHighlights);
  if (parsed.length > 0) return parsed.slice(0, 4);

  const fallback = [];
  if (teacher?.badge) fallback.push(teacher.badge);
  if (teacher?.degree) fallback.push(teacher.degree);
  if (teacher?.subjectLabel) fallback.push(teacher.subjectLabel);
  if (teacher?.summary) fallback.push(teacher.summary);
  return fallback.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 4);
}

function buildTeacherHighlightItemHTML(line, idx) {
  const icons = ['fa-solid fa-award', 'fa-solid fa-graduation-cap', 'fa-solid fa-star', 'fa-solid fa-circle-check'];
  const iconClass = icons[idx % icons.length];
  const raw = String(line || '').trim();
  const parts = raw.split(/\s+[–•-]\s+|:\s+/);
  let contentHtml = escapeHtml(raw);
  if (parts.length >= 2 && parts[0].length <= 36) {
    contentHtml = `<strong class="font-extrabold text-white">${escapeHtml(parts[0])}</strong> <span class="text-white/90">${escapeHtml(raw.slice(parts[0].length))}</span>`;
  } else {
    const words = raw.split(/\s+/);
    if (words.length >= 4) {
      const lead = words.slice(0, 2).join(' ');
      const rest = words.slice(2).join(' ');
      contentHtml = `<strong class="font-extrabold text-white">${escapeHtml(lead)}</strong> <span class="text-white/90">${escapeHtml(rest)}</span>`;
    }
  }
  return `
    <li class="flex items-start gap-2.5 text-xs leading-snug text-white">
      <i class="${iconClass} text-[#FDE68A] mt-0.5 shrink-0 text-[11px]"></i>
      <span class="line-clamp-2">${contentHtml}</span>
    </li>
  `;
}

function updateTeachersMoreButton(filteredCount, totalStaffCount) {
  const wrap = document.getElementById('teachers-more-wrap');
  const label = document.getElementById('teachers-more-label');
  const icon = document.getElementById('teachers-more-icon');
  if (!wrap || !label || !icon) return;

  if (totalStaffCount === 0) {
    wrap.className = 'mt-7 text-center hidden';
    return;
  }

  if (isTeachersExpanded) {
    wrap.className = 'mt-7 text-center block';
    label.textContent = 'Thu gọn';
    icon.className = 'fa-solid fa-chevron-up text-[11px] text-slate-400 transition-transform';
    return;
  }

  if (totalStaffCount > filteredCount) {
    wrap.className = 'mt-7 text-center block';
    label.textContent = 'Xem tất cả';
    icon.className = 'fa-solid fa-chevron-down text-[11px] text-slate-400 transition-transform';
  } else {
    wrap.className = 'mt-7 text-center hidden';
  }
}

function isTouchOrCompactViewport() {
  return window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth < 1024;
}

function syncActiveTeacherCard() {
  const grid = document.getElementById('teachers-grid');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.teacher-card'));
  if (cards.length === 0) return;

  if (!isTouchOrCompactViewport()) {
    cards.forEach((c) => c.classList.remove('is-active'));
    return;
  }

  const gridRect = grid.getBoundingClientRect();
  const centerX = gridRect.left + gridRect.width / 2;
  let closestCard = null;
  let minDist = Infinity;

  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const cardCenterX = rect.left + rect.width / 2;
    const dist = Math.abs(cardCenterX - centerX);
    if (dist < minDist) {
      minDist = dist;
      closestCard = card;
    }
  });

  cards.forEach((card) => {
    card.classList.toggle('is-active', card === closestCard);
  });
}

function renderPinnedTeachers() {
  const wrap = document.getElementById('pinned-teachers-wrap');
  if (!wrap) return;

  const pinned = teachers.filter((t) => t.isPinned);
  if (pinned.length === 0) {
    wrap.innerHTML = '';
    wrap.classList.add('hidden');
    return;
  }

  wrap.classList.remove('hidden');
  wrap.innerHTML = pinned
    .map((teacher) => {
      const safeFallback = isSafeUrl(teacher.fallbackImg) ? teacher.fallbackImg : '';
      const safeImg = isSafeUrl(teacher.image) ? teacher.image : safeFallback;
      const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';
      const highlights = normalizeTeacherHighlights(teacher.highlights, teacher).slice(0, 3);
      const highlightsHtml = highlights.map((line, idx) => buildTeacherHighlightItemHTML(line, idx)).join('');

      return `
        <article
          data-teacher-detail="${escapeAttr(teacher.id)}"
          data-teacher-leader="1"
          role="button"
          tabindex="0"
          class="teacher-card group block relative bg-gradient-to-br from-[#FFFBEB] via-white to-[#FFF7ED]/80 rounded-3xl p-5 sm:p-7 border border-[#FED7AA]/90 shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F97316]"
        >
          <div class="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-amber-200/30 blur-2xl pointer-events-none"></div>
          <div class="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-orange-200/25 blur-2xl pointer-events-none"></div>

          <div class="relative flex flex-col sm:flex-row gap-5 sm:gap-7 items-center">
            <div class="w-44 sm:w-48 shrink-0">
              <div class="teacher-card-frame relative aspect-[3/4] rounded-3xl overflow-hidden border-4 border-white shadow-soft bg-amber-100 transition-all duration-300">
                <img
                  src="${escapeAttr(safeImg)}"${fallbackAttr}
                  alt="${escapeAttr(teacher.name)}"
                  class="teacher-card-img w-full h-full object-cover object-top transition-transform duration-500"
                />

                <div class="teacher-card-badge absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#451A03]/90 via-[#451A03]/45 to-transparent p-3 text-center transition-all duration-300">
                  <span class="inline-flex items-center gap-1.5 max-w-full truncate bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                    <i class="fa-solid fa-crown text-[9px] shrink-0"></i>
                    <span class="truncate">${escapeHtml(teacher.badge)}</span>
                  </span>
                </div>

                <div class="teacher-card-overlay absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/70 to-slate-900/15 opacity-0 transition-opacity duration-300 flex flex-col justify-end p-3.5 text-left pointer-events-none">
                  <ul class="teacher-card-highlights space-y-2 text-[11px] leading-snug text-white translate-y-2 transition-transform duration-300">
                    ${highlightsHtml}
                  </ul>
                </div>
              </div>
            </div>

            <div class="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/80 border border-[#FDE68A] text-[#78350F] text-[11px] font-extrabold uppercase tracking-wider">
                <i class="fa-solid fa-star text-[#F97316]"></i>
                <span>${escapeHtml(teacher.subjectLabel)}</span>
              </div>

              <h3 class="teacher-card-name font-display font-extrabold text-2xl sm:text-3xl text-[#451A03] transition-colors tracking-tight">
                ${escapeHtml(teacher.name)}
              </h3>
              <p class="text-sm font-bold text-[#EA580C]">
                ${escapeHtml(teacher.degree)}
              </p>
              <p class="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                ${escapeHtml(teacher.summary)}
              </p>
              <p class="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] pt-1">
                <span>Xem hồ sơ chi tiết</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </p>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderTeachersGrid() {
  renderPinnedTeachers();

  const grid = document.getElementById('teachers-grid');
  if (!grid) return;

  const staffTeachers = teachers.filter((t) => !t.isPinned);
  const filtered = currentTeacherFilter === 'all'
    ? staffTeachers
    : staffTeachers.filter((t) => t.category === currentTeacherFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="w-full shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200 px-4">
        <p class="text-slate-600 text-sm font-medium">Chưa có giáo viên nào trong bộ môn này.</p>
      </div>
    `;
    grid.scrollLeft = 0;
    updateTeachersMoreButton(0, staffTeachers.length);
    return;
  }

  grid.innerHTML = filtered
    .map((teacher) => {
      const safeFallback = isSafeUrl(teacher.fallbackImg) ? teacher.fallbackImg : '';
      const safeImg = isSafeUrl(teacher.image) ? teacher.image : safeFallback;
      const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';
      const highlights = normalizeTeacherHighlights(teacher.highlights, teacher);
      const highlightsHtml = highlights.map((line, idx) => buildTeacherHighlightItemHTML(line, idx)).join('');

      return `
        <article
          data-teacher-detail="${escapeAttr(teacher.id)}"
          role="button"
          tabindex="0"
          class="teacher-card first:ml-auto last:mr-auto snap-center shrink-0 w-[72vw] max-w-[17rem] sm:w-[15rem] md:w-[15.75rem] lg:w-[16.5rem] cursor-pointer flex flex-col focus:outline-none focus:ring-2 focus:ring-[#DC2626] rounded-3xl"
        >
          <div class="teacher-card-frame relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-amber-50/70 shadow-sm border border-slate-200/70 transition-all duration-300">
            <img
              src="${escapeAttr(safeImg)}"${fallbackAttr}
              alt="${escapeAttr(teacher.name)}"
              draggable="false"
              class="teacher-card-img w-full h-full object-cover object-top transition-transform duration-500 pointer-events-none"
            />

            <div class="teacher-card-badge absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none transition-all duration-300"></div>
            <div class="teacher-card-badge absolute bottom-3.5 left-3.5 right-3.5 transition-all duration-300 pointer-events-none">
              <span class="inline-flex items-center gap-1.5 max-w-full truncate bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow">
                <i class="fa-solid fa-award text-[10px] text-[#FDE68A] shrink-0"></i>
                <span class="truncate">${escapeHtml(teacher.badge)}</span>
              </span>
            </div>

            <div class="teacher-card-overlay absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/70 to-slate-900/15 opacity-0 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5 pointer-events-none">
              <ul class="teacher-card-highlights space-y-2.5 translate-y-2 transition-transform duration-300">
                ${highlightsHtml}
              </ul>
              <div class="mt-3.5 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] font-bold text-[#FDE68A]">
                <span>Xem hồ sơ chi tiết</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </div>
            </div>
          </div>

          <div class="pt-4 px-1 min-w-0">
            <h3 class="teacher-card-name font-display font-extrabold text-lg text-[#451A03] transition-colors truncate">
              ${escapeHtml(teacher.name)}
            </h3>
            <p class="text-xs font-semibold ${escapeAttr(teacher.themeColor || 'text-[#9A3412]')} mt-0.5 truncate">
              ${escapeHtml(teacher.subjectLabel)}
            </p>
            <p class="text-xs text-slate-500 mt-1 line-clamp-2 leading-snug">
              ${escapeHtml(teacher.degree)}
            </p>
          </div>
        </article>
      `;
    })
    .join('');

  grid.scrollLeft = 0;
  updateTeachersMoreButton(filtered.length, staffTeachers.length);
  requestAnimationFrame(syncActiveTeacherCard);
}

function syncTeacherFilterStyles(category) {
  document.querySelectorAll('.teacher-filter-btn').forEach((btn) => {
    btn.className = INACTIVE_FILTER_CLASS;
  });
  const activeBtn = document.getElementById(`teacher-filter-${category}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_FILTER_CLASS;
    animateActivePill(activeBtn);
  }
}

export function filterTeachers(category) {
  const nextCategory = category || 'chu-dep';
  currentTeacherFilter = nextCategory;
  if (nextCategory !== 'all') lastSelectedTeacherCategory = nextCategory;
  isTeachersExpanded = false;
  syncTeacherFilterStyles(nextCategory);
  renderTeachersGrid();
}

export function toggleMoreTeachers() {
  if (!isTeachersExpanded) {
    if (currentTeacherFilter !== 'all') lastSelectedTeacherCategory = currentTeacherFilter;
    currentTeacherFilter = 'all';
    isTeachersExpanded = true;
    syncTeacherFilterStyles('all');
    renderTeachersGrid();
  } else {
    isTeachersExpanded = false;
    currentTeacherFilter = lastSelectedTeacherCategory || 'chu-dep';
    syncTeacherFilterStyles(currentTeacherFilter);
    renderTeachersGrid();
    document.getElementById('giao-vien')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function scrollTeachersCarousel(direction) {
  const grid = document.getElementById('teachers-grid');
  if (!grid) return;
  const dir = Number(direction) < 0 ? -1 : 1;
  grid.scrollBy({ left: dir * Math.max(260, grid.clientWidth * 0.7), behavior: 'smooth' });
}

export function renderHonorBookPage() {
  const grid = document.getElementById('honor-book-grid');
  const dotsEl = document.getElementById('honor-book-dots');
  const prevBtn = document.getElementById('honor-book-prev');
  const nextBtn = document.getElementById('honor-book-next');
  const paginationWrap = document.getElementById('honor-book-pagination');
  if (!grid) return;

  const total = teachers.length;
  if (total === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-8 text-sm text-slate-500">
        Chưa có hồ sơ giáo viên nào trên hệ thống.
      </div>
    `;
    if (paginationWrap) paginationWrap.classList.add('hidden');
    return;
  }

  const totalPages = Math.max(1, Math.ceil(total / HONOR_BOOK_PER_PAGE));
  if (currentHonorBookPage >= totalPages) currentHonorBookPage = totalPages - 1;
  if (currentHonorBookPage < 0) currentHonorBookPage = 0;

  const start = currentHonorBookPage * HONOR_BOOK_PER_PAGE;
  const pageItems = teachers.slice(start, start + HONOR_BOOK_PER_PAGE);

  grid.innerHTML = pageItems
    .map((teacher) => {
      const safeFallback = isSafeUrl(teacher.fallbackImg) ? teacher.fallbackImg : '';
      const safeImg = isSafeUrl(teacher.image) ? teacher.image : safeFallback;
      const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';

      return `
        <button
          type="button"
          data-honor-teacher-detail="${escapeAttr(teacher.id)}"
          class="group bg-white rounded-2xl p-2.5 sm:p-3.5 border border-amber-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col text-left cursor-pointer"
        >
          <div class="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100">
            <img
              src="${escapeAttr(safeImg)}"${fallbackAttr}
              alt="${escapeAttr(teacher.name)}"
              class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
            <div class="absolute top-1.5 right-1.5 flex flex-col items-center pointer-events-none">
              <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#FEF0A6] via-[#F4B92B] to-[#C88412] border-2 border-white shadow-md flex items-center justify-center p-1 text-center">
                <span class="text-[8px] sm:text-[9px] font-extrabold leading-tight text-[#5C2D0C] line-clamp-3">${escapeHtml(teacher.badge)}</span>
              </div>
              <div class="-mt-1.5 flex gap-0.5">
                <span class="w-2.5 h-3.5 bg-[#DC2626] rounded-b-sm -rotate-12"></span>
                <span class="w-2.5 h-3.5 bg-[#B91C1C] rounded-b-sm rotate-12"></span>
              </div>
            </div>
          </div>
          <div class="pt-2.5 sm:pt-3 text-center w-full min-w-0">
            <h4 class="font-display font-extrabold text-xs sm:text-base text-[#451A03] group-hover:text-[#DC2626] transition-colors truncate">
              ${escapeHtml(teacher.name)}
            </h4>
            <p class="text-[10.5px] sm:text-xs text-slate-500 mt-0.5 truncate">
              ${escapeHtml(teacher.subjectLabel)}
            </p>
          </div>
        </button>
      `;
    })
    .join('');

  if (paginationWrap) paginationWrap.classList.toggle('hidden', totalPages <= 1);
  if (prevBtn) prevBtn.disabled = currentHonorBookPage <= 0;
  if (nextBtn) nextBtn.disabled = currentHonorBookPage >= totalPages - 1;
  if (dotsEl) {
    dotsEl.innerHTML = Array.from({ length: totalPages }, (_, idx) => `
      <button
        type="button"
        data-honor-book-page="${idx}"
        aria-label="Trang ${idx + 1}"
        class="h-2.5 rounded-full transition-all cursor-pointer ${idx === currentHonorBookPage ? 'w-6 bg-[#D99B26]' : 'w-2.5 bg-amber-200 hover:bg-amber-300'}"
      ></button>
    `).join('');
  }
}

export function openHonorBook() {
  if (!honorBookModalEl) return;
  const pageFrame = document.getElementById('honor-book-page-frame');
  currentHonorBookPage = 0;
  renderHonorBookPage();
  openModal(honorBookModalEl, { lockScroll: true });

  if (pageFrame) {
    pageFrame.classList.remove('book-page-flip');
    void pageFrame.offsetWidth;
    pageFrame.classList.add('book-page-flip');
  }
}

export function closeHonorBook() {
  if (!honorBookModalEl || honorBookModalEl.classList.contains('hidden')) return;
  closeModal(honorBookModalEl, { unlockScroll: true });
}

export function goHonorBookPage(pageIdx) {
  currentHonorBookPage = Number(pageIdx) || 0;
  renderHonorBookPage();
  const pageFrame = document.getElementById('honor-book-page-frame');
  if (pageFrame) {
    pageFrame.classList.remove('book-page-flip');
    void pageFrame.offsetWidth;
    pageFrame.classList.add('book-page-flip');
  }
}

export function turnHonorBookPage(delta) {
  const totalPages = Math.max(1, Math.ceil(teachers.length / HONOR_BOOK_PER_PAGE));
  const next = currentHonorBookPage + Number(delta || 0);
  if (next < 0 || next >= totalPages) return;
  goHonorBookPage(next);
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

  const quoteHtml = teacher.quote
    ? `<blockquote class="italic text-sm sm:text-[15px] text-[#451A03] bg-[#FFFBEB] border-l-4 border-[#F59E0B] rounded-r-xl px-4 py-3 leading-relaxed">&ldquo;${escapeHtml(teacher.quote)}&rdquo;</blockquote>`
    : '';

  const highlightsHtml = Array.isArray(teacher.highlights) && teacher.highlights.length > 0
    ? `<ul class="space-y-1.5 pt-2">
        ${teacher.highlights
          .map(
            (item) => `
          <li class="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
            <i class="fa-solid fa-check text-[#EA580C] mt-1 shrink-0 text-[11px]"></i>
            <span>${escapeHtml(item)}</span>
          </li>
        `
          )
          .join('')}
      </ul>`
    : '';

  body.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6 sm:p-8 pt-2">
      <div class="sm:col-span-2">
        <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-amber-50 border border-amber-200/80">
          <img
            src="${escapeAttr(safeImg)}"${fallbackAttr}
            alt="${escapeAttr(teacher.name)}"
            class="w-full h-full object-cover object-top"
          />
        </div>
        <div class="mt-3 text-center">
          <span class="inline-block bg-[#78350F] text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
            ${escapeHtml(teacher.badge)}
          </span>
        </div>
      </div>

      <div class="sm:col-span-3 flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <p class="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C]">${escapeHtml(teacher.subjectLabel)}</p>
          <h3 class="font-display font-extrabold text-2xl sm:text-3xl text-[#451A03]">${escapeHtml(teacher.name)}</h3>

          <div class="flex items-start gap-2.5 text-xs sm:text-sm font-medium p-3.5 rounded-xl border border-[#F3E8D2] bg-[#FFFDF7] text-[#451A03]">
            <i class="fa-solid fa-graduation-cap text-[#EA580C] mt-0.5 shrink-0"></i>
            <span>${escapeHtml(teacher.degree)}</span>
          </div>

          ${quoteHtml}
          ${highlightsHtml}

          <div class="pt-2 border-t border-slate-100 space-y-2.5">
            ${bioParagraphs}
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
          <a href="#dang-ky-form" data-action="close-teacher-modal" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm transition-colors">
            <span>Đăng ký học với Thầy/Cô</span>
            <i class="fa-solid fa-arrow-right text-xs"></i>
          </a>
          <button type="button" data-action="close-teacher-modal" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  `;

  openModal(teacherModalEl, { lockScroll: true });
  animateModalOpen(teacherModalEl);
}

export function closeTeacherDetail() {
  if (!teacherModalEl || teacherModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('teacher-detail-body');
  if (body) body.innerHTML = '';
  closeModal(teacherModalEl, { unlockScroll: true });
}

function setupTeachersDragAndTouch() {
  const grid = document.getElementById('teachers-grid');
  if (!grid || grid.dataset.interactionBound === '1') return;
  grid.dataset.interactionBound = '1';

  let scrollRaf = null;
  grid.addEventListener(
    'scroll',
    () => {
      if (!isTouchOrCompactViewport() || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        syncActiveTeacherCard();
      });
    },
    { passive: true }
  );

  const setCardFromPoint = (clientX, clientY) => {
    if (!isTouchOrCompactViewport()) return;
    const target = document.elementFromPoint(clientX, clientY);
    const card = target ? target.closest('#teachers-grid .teacher-card') : null;
    if (!card) return;
    grid.querySelectorAll('.teacher-card').forEach((c) => {
      c.classList.toggle('is-active', c === card);
    });
  };

  grid.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches?.[0]) setCardFromPoint(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  grid.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches?.[0]) setCardFromPoint(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  let isDown = false;
  let startX = 0;
  let startScrollLeft = 0;
  let didDrag = false;

  grid.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    isDown = true;
    didDrag = false;
    startX = e.pageX - grid.offsetLeft;
    startScrollLeft = grid.scrollLeft;
    grid.classList.remove('scroll-smooth', 'snap-x', 'snap-mandatory');
  });

  const stopDragging = () => {
    if (!isDown) return;
    isDown = false;
    grid.classList.add('scroll-smooth', 'snap-x', 'snap-mandatory');
  };

  window.addEventListener('mouseup', stopDragging);
  grid.addEventListener('mouseleave', stopDragging);
  grid.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const x = e.pageX - grid.offsetLeft;
    const walk = x - startX;
    if (Math.abs(walk) > 6) {
      didDrag = true;
      e.preventDefault();
      grid.scrollLeft = startScrollLeft - walk * 1.25;
    }
  });
  grid.addEventListener(
    'click',
    (e) => {
      if (didDrag) {
        e.stopPropagation();
        e.preventDefault();
        didDrag = false;
      }
    },
    true
  );

  window.addEventListener('resize', () => syncActiveTeacherCard(), { passive: true });
}

async function fetchTeachers() {
  try {
    const { data, error } = await TeachersAPI.getAll();
    if (error) {
      console.warn('[teachers] Falling back to static teachers:', error.message);
      teachers = [...defaultStaticTeachers];
      renderTeachersGrid();
      renderHonorBookPage();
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
          quote: String(row.quote || '').trim(),
          highlights: parseTeacherHighlights(row.highlights),
          isPinned: Boolean(row.is_pinned),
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
  renderHonorBookPage();
}

export function initTeachers() {
  teacherModalEl = document.getElementById('teacher-detail-modal');
  honorBookModalEl = document.getElementById('honor-book-modal');

  document.addEventListener('click', (event) => {
    const filterBtn = event.target.closest('[data-teacher-filter]');
    if (filterBtn) {
      filterTeachers(filterBtn.dataset.teacherFilter);
      return;
    }

    const moreBtn = event.target.closest('[data-teacher-action="toggle-more"]');
    if (moreBtn) {
      toggleMoreTeachers();
      return;
    }

    const scrollBtn = event.target.closest('[data-teacher-scroll]');
    if (scrollBtn) {
      scrollTeachersCarousel(scrollBtn.dataset.teacherScroll);
      return;
    }

    const honorAction = event.target.closest('[data-honor-book]');
    if (honorAction) {
      if (honorAction.dataset.honorBook === 'open') openHonorBook();
      else closeHonorBook();
      return;
    }

    const honorTurn = event.target.closest('[data-honor-book-turn]');
    if (honorTurn) {
      turnHonorBookPage(honorTurn.dataset.honorBookTurn);
      return;
    }

    const honorPage = event.target.closest('[data-honor-book-page]');
    if (honorPage) {
      goHonorBookPage(honorPage.dataset.honorBookPage);
      return;
    }

    const honorTeacher = event.target.closest('[data-honor-teacher-detail]');
    if (honorTeacher) {
      closeHonorBook();
      openTeacherDetail(honorTeacher.dataset.honorTeacherDetail);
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
      return;
    }

    if (honorBookModalEl && event.target === honorBookModalEl) {
      closeHonorBook();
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

  renderTeachersGrid();
  renderHonorBookPage();
  setupTeachersDragAndTouch();
  fetchTeachers();
}
